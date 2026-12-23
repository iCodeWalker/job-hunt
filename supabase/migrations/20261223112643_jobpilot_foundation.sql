create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, email text, phone text, location text, current_title text,
  experience_level text check (experience_level in ('junior','mid','senior','lead')),
  years_experience integer check (years_experience >= 0),
  skills text[] not null default '{}',
  industries text[] not null default '{}',
  work_experience jsonb not null default '[]'
    check (jsonb_typeof(work_experience) = 'array' and jsonb_array_length(work_experience) <= 3),
  education jsonb check (jsonb_typeof(education) = 'object'),
  job_titles_seeking text[] not null default '{}',
  remote_preference text check (remote_preference in ('remote','onsite','hybrid','any')),
  preferred_locations text[] not null default '{}',
  salary_expectation text,
  cover_letter_tone text check (cover_letter_tone in ('formal','casual','enthusiastic')),
  linkedin_url text, portfolio_url text,
  work_authorization text check (work_authorization in ('citizen','permanent_resident','visa_required')),
  resume_pdf_path text check (resume_pdf_path = id::text || '/resume.pdf'),
  is_complete boolean not null default false,
  matching_updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,email,full_name)
  values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'));
  return new;
end;
$$;
revoke execute on function private.create_profile() from public, anon, authenticated;
create trigger create_jobpilot_profile after insert on auth.users
for each row execute function private.create_profile();

insert into public.profiles(id,email,full_name)
select id,email,coalesce(raw_user_meta_data->>'full_name',raw_user_meta_data->>'name')
from auth.users on conflict (id) do nothing;

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  status text not null default 'running' check (status in ('running','completed','failed')),
  job_title_searched text not null, location_searched text,
  jobs_found integer not null default 0 check (jobs_found >= 0),
  started_at timestamptz not null default now(),
  completed_at timestamptz check (completed_at >= started_at),
  unique (user_id,id)
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  source text not null default 'search' check (source = 'search'),
  provider text not null default 'adzuna' check (btrim(provider) <> ''),
  external_job_id text not null check (btrim(external_job_id) <> ''),
  source_url text not null, external_apply_url text,
  title text not null, company text not null, location text, salary text,
  job_type text check (job_type in ('fulltime','parttime','contract')),
  about_role text, responsibilities text[], requirements text[], nice_to_have text[],
  benefits text[], about_company text,
  match_score integer check (match_score between 0 and 100),
  match_reason text, matched_skills text[], missing_skills text[],
  company_research jsonb check (jsonb_typeof(company_research) = 'object'),
  found_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  scored_at timestamptz,
  check ((match_score is null) = (scored_at is null)),
  unique (user_id,provider,external_job_id),
  unique (user_id,id)
);

create table public.agent_run_jobs (
  run_id uuid not null, job_id uuid not null,
  user_id uuid not null references public.profiles on delete cascade,
  match_score_at_discovery integer not null check (match_score_at_discovery between 0 and 100),
  discovered_at timestamptz not null default now(),
  primary key (run_id,job_id),
  foreign key (user_id,run_id) references public.agent_runs(user_id,id) on delete cascade,
  foreign key (user_id,job_id) references public.jobs(user_id,id) on delete cascade
);

create table public.agent_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  run_id uuid, job_id uuid,
  message text not null,
  level text not null check (level in ('info','success','warning','error')),
  created_at timestamptz not null default now(),
  check (run_id is not null or job_id is not null),
  foreign key (user_id,run_id) references public.agent_runs(user_id,id) on delete cascade,
  foreign key (user_id,job_id) references public.jobs(user_id,id) on delete cascade
);

create index jobs_recent on public.jobs(user_id,found_at desc);
create index jobs_best on public.jobs(user_id,match_score desc nulls last);
create index runs_recent on public.agent_runs(user_id,started_at desc);
create index history_run on public.agent_run_jobs(user_id,run_id);
create index history_job on public.agent_run_jobs(user_id,job_id);
create index logs_run on public.agent_logs(user_id,run_id,created_at);
create index logs_job on public.agent_logs(user_id,job_id);

create function private.touch_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  if row(new.location,new.current_title,new.experience_level,new.years_experience,
         new.skills,new.industries,new.work_experience,new.education,new.job_titles_seeking,
         new.remote_preference,new.preferred_locations,new.salary_expectation,new.work_authorization)
     is distinct from
     row(old.location,old.current_title,old.experience_level,old.years_experience,
         old.skills,old.industries,old.work_experience,old.education,old.job_titles_seeking,
         old.remote_preference,old.preferred_locations,old.salary_expectation,old.work_authorization)
  then new.matching_updated_at := new.updated_at;
  end if;
  return new;
end;
$$;
create trigger touch_profile before update on public.profiles
for each row execute function private.touch_profile();

create function private.touch_job() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
create trigger touch_job before update on public.jobs
for each row execute function private.touch_job();

revoke all on public.profiles, public.agent_runs, public.jobs, public.agent_run_jobs, public.agent_logs
from public, anon, authenticated;
grant select on public.profiles, public.agent_runs, public.jobs, public.agent_run_jobs, public.agent_logs to authenticated;
grant update (full_name,phone,location,current_title,experience_level,years_experience,skills,
  industries,work_experience,education,job_titles_seeking,remote_preference,preferred_locations,
  salary_expectation,cover_letter_tone,linkedin_url,portfolio_url,work_authorization,resume_pdf_path,is_complete)
  on public.profiles to authenticated;
grant insert on public.agent_runs, public.jobs, public.agent_run_jobs, public.agent_logs to authenticated;
grant update(status,jobs_found,completed_at) on public.agent_runs to authenticated;
grant update(user_id,provider,external_job_id,source,source_url,external_apply_url,title,company,
  location,salary,job_type,about_role,responsibilities,requirements,nice_to_have,benefits,
  about_company,match_score,match_reason,matched_skills,missing_skills,company_research,scored_at)
  on public.jobs to authenticated;

alter table public.profiles enable row level security;
create policy read_profile on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy edit_profile on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

do $policies$
declare t text;
begin
  foreach t in array array['agent_runs','jobs','agent_run_jobs','agent_logs'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy read_own on public.%I for select to authenticated
      using (user_id = (select auth.uid()))',t);
    execute format('create policy insert_own on public.%I for insert to authenticated
      with check (user_id = (select auth.uid()))',t);
    if t in ('agent_runs','jobs') then
      execute format('create policy edit_own on public.%I for update to authenticated
        using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',t);
    end if;
  end loop;
end;
$policies$;

insert into storage.buckets(id,name,public,allowed_mime_types)
values ('resumes','resumes',false,array['application/pdf']);
create policy resume_read on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and name = (select auth.uid())::text || '/resume.pdf');
create policy resume_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'resumes' and name = (select auth.uid())::text || '/resume.pdf');
create policy resume_replace on storage.objects for update to authenticated
  using (bucket_id = 'resumes' and name = (select auth.uid())::text || '/resume.pdf')
  with check (bucket_id = 'resumes' and name = (select auth.uid())::text || '/resume.pdf');
