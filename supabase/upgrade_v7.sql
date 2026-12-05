-- v7 upgrade (also appended to schema.sql). Safe to run repeatedly over any earlier version.
alter table public.blogs add column if not exists views integer not null default 0;

-- public view counter (no write access to blogs needed)
create or replace function public.increment_blog_views(p_slug text) returns void
language sql security definer set search_path=public as $$
  update public.blogs set views=coalesce(views,0)+1 where slug=p_slug and is_published=true $$;
revoke all on function public.increment_blog_views(text) from public;
grant execute on function public.increment_blog_views(text) to anon, authenticated;

-- performance indexes for the lists the dashboards load most
create index if not exists idx_enrollments_student on public.enrollments(student_id);
create index if not exists idx_enrollments_subject on public.enrollments(subject_id);
create index if not exists idx_subjects_class on public.subjects(class_id);
create index if not exists idx_resources_subject on public.resources(subject_id, created_at desc);
create index if not exists idx_assignments_subject on public.assignments(subject_id, due_date);
create index if not exists idx_submissions_assignment on public.submissions(assignment_id);
create index if not exists idx_submissions_student on public.submissions(student_id);
create index if not exists idx_quizzes_subject on public.quizzes(subject_id);
create index if not exists idx_quiz_questions_quiz on public.quiz_questions(quiz_id);
create index if not exists idx_quiz_attempts_student on public.quiz_attempts(student_id);
create index if not exists idx_blogs_pub on public.blogs(is_published, created_at desc);
create index if not exists idx_contact_created on public.contact_messages(created_at desc);

notify pgrst, 'reload schema';
select 'ModernEduMedia schema v7 is ready' as status;
