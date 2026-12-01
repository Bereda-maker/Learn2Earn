-- Harden helper RPC entry points and keep trigger-only code non-callable via PostgREST.
revoke all on function public.current_app_role() from public, anon;
revoke all on function public.current_app_active() from public, anon;
revoke all on function public.is_teacher_of(uuid) from public, anon;
revoke all on function public.is_parent_of(uuid) from public, anon;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.current_app_active() to authenticated;
grant execute on function public.is_teacher_of(uuid) to authenticated;
grant execute on function public.is_parent_of(uuid) to authenticated;
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

create index if not exists user_invites_invited_by_idx on public.user_invites (invited_by);
create index if not exists user_invites_teacher_id_idx on public.user_invites (teacher_id);
create index if not exists user_invites_linked_student_id_idx on public.user_invites (linked_student_id);
create index if not exists user_invites_accepted_user_id_idx on public.user_invites (accepted_user_id);
