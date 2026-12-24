alter table public.profiles add column generated_resume_pdf_path text
  check (generated_resume_pdf_path = id::text || '/generated-resume.pdf');
grant update (generated_resume_pdf_path) on public.profiles to authenticated;

create policy generated_resume_read on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and name = (select auth.uid())::text || '/generated-resume.pdf');
create policy generated_resume_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'resumes' and name = (select auth.uid())::text || '/generated-resume.pdf');
create policy generated_resume_replace on storage.objects for update to authenticated
  using (bucket_id = 'resumes' and name = (select auth.uid())::text || '/generated-resume.pdf')
  with check (bucket_id = 'resumes' and name = (select auth.uid())::text || '/generated-resume.pdf');
