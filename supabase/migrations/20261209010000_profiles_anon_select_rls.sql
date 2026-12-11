-- Allow anonymous SELECT at the privilege layer.
-- RLS has no SELECT policy for anon, so no profile rows are exposed.
grant select on public.profiles to anon;
