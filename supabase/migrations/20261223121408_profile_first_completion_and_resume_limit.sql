alter table public.profiles add column first_completed_at timestamptz;

update public.profiles set first_completed_at = updated_at where is_complete;

create or replace function private.touch_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  if new.is_complete and old.first_completed_at is null then
    new.first_completed_at := new.updated_at;
  end if;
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

update storage.buckets set file_size_limit = 5242880 where id = 'resumes';
