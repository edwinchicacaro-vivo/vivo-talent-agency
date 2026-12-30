-- PENDING AT MERGE.
-- offer_interests_select_own already lets an admin read every row and lets an
-- artist read their own. The extra admin SELECT policy is redundant.

drop policy if exists offer_interests_admin_select on public.offer_interests;
