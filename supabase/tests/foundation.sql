-- Run as postgres. Synthetic accounts and object metadata never commit.
begin;
do $test$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  r uuid := gen_random_uuid();
  j uuid := gen_random_uuid();
  other_run uuid := gen_random_uuid();
  other_job uuid := gen_random_uuid();
  t timestamptz;
  first_completion timestamptz;
  tab text;
  n int;
begin
  insert into auth.users(id,raw_user_meta_data) values (a,'{"name":"Test"}'),(b,null);
  assert exists(select from public.profiles where id=a and full_name='Test' and not is_complete);
  assert exists(select from public.profiles where id=b);
  perform set_config('request.jwt.claim.sub',a::text,true);
  set local role authenticated;
  select matching_updated_at into strict t from public.profiles where id=a;
  update public.profiles set phone='test' where id=a;
  assert (select matching_updated_at=t from public.profiles where id=a);
  assert (select first_completed_at is null from public.profiles where id=a);
  update public.profiles set is_complete=true, cover_letter_tone='formal'
    where id=a returning first_completed_at into strict first_completion;
  assert (select first_completion=updated_at and matching_updated_at=t from public.profiles where id=a);
  update public.profiles set is_complete=false where id=a;
  update public.profiles set is_complete=true, skills=array['React'] where id=a;
  assert (select first_completed_at=first_completion and updated_at>first_completion
    and matching_updated_at>t from public.profiles where id=a);
  update public.profiles set resume_pdf_path=a::text||'/resume.pdf' where id=a;
  assert found;
  begin
    update public.profiles set resume_pdf_path=b::text||'/resume.pdf' where id=a;
    raise exception 'foreign resume linked';
  exception when check_violation then null; end;
  begin
    update public.profiles set first_completed_at=null where id=a;
    raise exception 'completion marker changed';
  exception when insufficient_privilege then null; end;
  insert into public.agent_runs(id,user_id,job_title_searched) values(r,a,'Test');
  insert into public.jobs(id,user_id,external_job_id,title,company,source_url,match_score,scored_at,company_research)
    values(j,a,'1','Role','Test','https://example.org',65,clock_timestamp(),'{}');
  insert into public.agent_run_jobs(run_id,job_id,user_id,match_score_at_discovery) values(r,j,a,65);
  insert into public.agent_logs(user_id,run_id,job_id,message,level) values(a,r,j,'test','info');
  update public.profiles set skills=array['SQL'] where id=a;
  assert (select matching_updated_at>scored_at from public.profiles p join public.jobs x on p.id=x.user_id where x.id=j);
  insert into public.jobs(user_id,external_job_id,title,company,source_url,match_score,scored_at)
    values(a,'1','Updated','Test','https://example.org',92,clock_timestamp())
    on conflict(user_id,provider,external_job_id) do update set title=excluded.title,
      match_score=excluded.match_score,scored_at=excluded.scored_at;
  assert exists(select from public.jobs where id=j and match_score=92 and company_research='{}');
  assert exists(select from public.agent_run_jobs where job_id=j and match_score_at_discovery=65);
  insert into storage.objects(bucket_id,name) values('resumes',a::text||'/resume.pdf');
  update storage.objects set metadata='{}' where bucket_id='resumes' and name=a::text||'/resume.pdf';
  assert found;
  assert exists(select from storage.objects where name=a::text||'/resume.pdf');
  begin
    update public.jobs set user_id=b where id=j;
    raise exception 'owner changed';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',b::text,true);
  assert (select count(*)=1 from public.profiles);
  foreach tab in array array['agent_runs','jobs','agent_run_jobs','agent_logs'] loop
    execute format('select count(*) from public.%I where user_id=$1',tab) into n using a;
    assert n=0;
  end loop;
  update public.profiles set phone='forbidden' where id=a;
  assert not found;
  update public.jobs set title='forbidden' where id=j;
  assert not found;
  assert not exists(select from storage.objects where name=a::text||'/resume.pdf');
  update storage.objects set metadata='{}' where name=a::text||'/resume.pdf';
  assert not found;
  begin
    insert into storage.objects(bucket_id,name) values('resumes',a::text||'/resume.pdf');
    raise exception 'foreign upload allowed';
  exception when insufficient_privilege then null; end;
  insert into public.agent_runs(id,user_id,job_title_searched) values(other_run,b,'Test');
  insert into public.jobs(id,user_id,external_job_id,title,company,source_url)
    values(other_job,b,'1','Role','Test','https://example.org');
  begin
    insert into public.agent_run_jobs(run_id,job_id,user_id,match_score_at_discovery) values(other_run,j,b,65);
    raise exception 'foreign job allowed';
  exception when foreign_key_violation then null; end;
  begin
    insert into public.agent_logs(user_id,run_id,job_id,message,level) values(b,r,other_job,'test','info');
    raise exception 'foreign run allowed';
  exception when foreign_key_violation then null; end;
  begin
    insert into public.agent_runs(user_id,job_title_searched) values(a,'forbidden');
    raise exception 'foreign write allowed';
  exception when insufficient_privilege then null; end;
  reset role;
  perform set_config('request.jwt.claim.sub','',true);
  set local role anon;
  foreach tab in array array['profiles','agent_runs','jobs','agent_run_jobs','agent_logs'] loop
    begin
      execute format('select * from public.%I limit 1',tab);
      raise exception 'anonymous access to %',tab;
    exception when insufficient_privilege then null; end;
  end loop;
  assert not exists(select from storage.objects where name=a::text||'/resume.pdf');
  reset role;
end;
$test$;
rollback;
