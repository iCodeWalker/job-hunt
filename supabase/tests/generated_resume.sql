-- Synthetic users and storage metadata only.
begin;
do $test$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  generated text := a::text || '/generated-resume.pdf';
  original text := a::text || '/resume.pdf';
begin
  insert into auth.users(id) values (a),(b);
  perform set_config('request.jwt.claim.sub',a::text,true);
  set local role authenticated;
  insert into storage.objects(bucket_id,name) values ('resumes',original),('resumes',generated);
  update storage.objects set metadata='{}' where bucket_id='resumes' and name=generated;
  assert found;
  update public.profiles set resume_pdf_path=original, generated_resume_pdf_path=generated where id=a;
  assert exists(select from public.profiles where id=a and resume_pdf_path=original and generated_resume_pdf_path=generated);
  perform set_config('request.jwt.claim.sub',b::text,true);
  assert not exists(select from storage.objects where name in (generated,original));
  update storage.objects set metadata='{}' where name=generated;
  assert not found;
  begin
    insert into storage.objects(bucket_id,name) values('resumes',generated);
    raise exception 'foreign upload allowed';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set generated_resume_pdf_path=generated where id=b;
    raise exception 'foreign generated resume linked';
  exception when check_violation then null; end;
  reset role;
  perform set_config('request.jwt.claim.sub','',true);
  set local role anon;
  assert not exists(select from storage.objects where name=generated);
  reset role;
end;
$test$;
rollback;
