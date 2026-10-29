-- Allow administrators to view profiles for tutor assignment
-- and student enrolment management.
CREATE POLICY "profiles_select_admin"
ON public.profiles
FOR SELECT
TO authenticated
USING (public.is_admin());
