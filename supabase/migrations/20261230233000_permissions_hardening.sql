-- PENDING AT MERGE.
-- Removes EXECUTE from anon/authenticated where the current production client
-- still calls is_authorized_team_email, and tightens artist profile deletes.
-- Apply only after the new app (server invite route) is deployed.

revoke all on function public.is_authorized_team_email(text) from public, anon, authenticated;
grant execute on function public.is_authorized_team_email(text) to service_role;

revoke all on function public.rls_auto_enable() from public, anon, authenticated;

-- Internal helpers used by other SECURITY DEFINER functions. RLS policies call
-- artist_can_see_group(), which stays executable by authenticated.
revoke all on function public.current_artist_id() from public, anon, authenticated;
revoke all on function public.current_artist_email() from public, anon, authenticated;

drop policy if exists artist_profiles_admin_all on public.artist_profiles;
create policy artist_profiles_admin_all
  on public.artist_profiles
  for delete
  to authenticated
  using ((select public.is_superadmin()));
