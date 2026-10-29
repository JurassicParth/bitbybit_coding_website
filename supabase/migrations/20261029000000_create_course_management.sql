
-- BitByBit Coding: Course management foundation
-- Creates courses, live class sessions, and student enrolments.
-- Existing profiles and seed.sql are left unchanged.

begin;

-- ---------------------------------------------------------
-- 1. COURSES
-- ---------------------------------------------------------

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  slug text not null unique check (length(trim(slug)) > 0),
  description text,
  level text not null default 'beginner'
    check (level in ('beginner', 'intermediate', 'advanced')),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  tutor_id uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index courses_tutor_id_idx
  on public.courses(tutor_id);

create index courses_status_idx
  on public.courses(status);


-- ---------------------------------------------------------
-- 2. LIVE CLASS SESSIONS
-- ---------------------------------------------------------

create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null
    references public.courses(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  meeting_url text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'cancelled', 'completed')),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint class_sessions_valid_time
    check (ends_at > starts_at)
);

create index class_sessions_course_id_idx
  on public.class_sessions(course_id);

create index class_sessions_starts_at_idx
  on public.class_sessions(starts_at);


-- ---------------------------------------------------------
-- 3. STUDENT ENROLMENTS
-- ---------------------------------------------------------

create table public.enrolments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null
    references public.courses(id) on delete cascade,
  student_id uuid not null
    references public.profiles(id) on delete cascade,
  status text not null default 'active'
    check (status in ('active', 'completed', 'withdrawn')),
  enrolled_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enrolments_one_record_per_student_course
    unique (course_id, student_id)
);

create index enrolments_student_id_idx
  on public.enrolments(student_id);

create index enrolments_course_id_idx
  on public.enrolments(course_id);


-- ---------------------------------------------------------
-- 4. SECURITY HELPER FUNCTIONS
-- These functions avoid recursive RLS policy checks.
-- ---------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

create or replace function public.can_manage_course(
  target_course_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    public.is_admin()
    or exists (
      select 1
      from public.courses c
      join public.profiles p on p.id = (select auth.uid())
      where c.id = target_course_id
        and c.tutor_id = p.id
        and p.role = 'tutor'
    );
$$;

create or replace function public.is_enrolled_in_course(
  target_course_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrolments e
    where e.course_id = target_course_id
      and e.student_id = (select auth.uid())
      and e.status = 'active'
  );
$$;


-- ---------------------------------------------------------
-- 5. UPDATED_AT TRIGGER
-- ---------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger courses_set_updated_at
before update on public.courses
for each row execute function public.set_updated_at();

create trigger class_sessions_set_updated_at
before update on public.class_sessions
for each row execute function public.set_updated_at();

create trigger enrolments_set_updated_at
before update on public.enrolments
for each row execute function public.set_updated_at();


-- ---------------------------------------------------------
-- 6. ENABLE ROW LEVEL SECURITY
-- ---------------------------------------------------------

alter table public.courses enable row level security;
alter table public.class_sessions enable row level security;
alter table public.enrolments enable row level security;


-- ---------------------------------------------------------
-- 7. COURSES POLICIES
-- Published courses are discoverable.
-- Students can also see courses they actively attend.
-- Tutors manage their assigned courses; admins manage all.
-- ---------------------------------------------------------

create policy "courses_select_accessible"
on public.courses
for select
to authenticated
using (
  status = 'published'
  or public.is_enrolled_in_course(id)
  or public.can_manage_course(id)
);

create policy "courses_insert_authorised"
on public.courses
for insert
to authenticated
with check (
  public.is_admin()
  or (
    tutor_id = (select auth.uid())
    and created_by = (select auth.uid())
    and exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and p.role = 'tutor'
    )
  )
);

create policy "courses_update_authorised"
on public.courses
for update
to authenticated
using (public.can_manage_course(id))
with check (
  public.is_admin()
  or (
    tutor_id = (select auth.uid())
    and public.can_manage_course(id)
  )
);

create policy "courses_delete_admin"
on public.courses
for delete
to authenticated
using (public.is_admin());


-- ---------------------------------------------------------
-- 8. CLASS SESSION POLICIES
-- Meeting details are visible only to active students
-- enrolled in the course, its assigned tutor, or admins.
-- ---------------------------------------------------------

create policy "sessions_select_authorised"
on public.class_sessions
for select
to authenticated
using (
  public.is_admin()
  or public.can_manage_course(course_id)
  or public.is_enrolled_in_course(course_id)
);

create policy "sessions_insert_authorised"
on public.class_sessions
for insert
to authenticated
with check (
  public.can_manage_course(course_id)
  and created_by = (select auth.uid())
);

create policy "sessions_update_authorised"
on public.class_sessions
for update
to authenticated
using (public.can_manage_course(course_id))
with check (public.can_manage_course(course_id));

create policy "sessions_delete_authorised"
on public.class_sessions
for delete
to authenticated
using (public.can_manage_course(course_id));


-- ---------------------------------------------------------
-- 9. ENROLMENT POLICIES
-- Students can read their own enrolments.
-- Assigned tutors and admins can manage enrolments.
-- Students cannot enrol themselves through direct API calls.
-- ---------------------------------------------------------

create policy "enrolments_select_authorised"
on public.enrolments
for select
to authenticated
using (
  student_id = (select auth.uid())
  or public.can_manage_course(course_id)
);

create policy "enrolments_insert_authorised"
on public.enrolments
for insert
to authenticated
with check (
  public.can_manage_course(course_id)
  and exists (
    select 1
    from public.profiles p
    where p.id = student_id
      and p.role = 'student'
  )
  and (
    public.is_admin()
    or created_by = (select auth.uid())
  )
);

create policy "enrolments_update_authorised"
on public.enrolments
for update
to authenticated
using (public.can_manage_course(course_id))
with check (
  public.can_manage_course(course_id)
  and exists (
    select 1
    from public.profiles p
    where p.id = student_id
      and p.role = 'student'
  )
);

create policy "enrolments_delete_authorised"
on public.enrolments
for delete
to authenticated
using (public.can_manage_course(course_id));


-- ---------------------------------------------------------
-- 10. TABLE PRIVILEGES
-- RLS remains responsible for row-level access.
-- ---------------------------------------------------------

grant select, insert, update, delete
on public.courses to authenticated;

grant select, insert, update, delete
on public.class_sessions to authenticated;

grant select, insert, update, delete
on public.enrolments to authenticated;

-- Do not expose helper functions for anonymous access.
revoke all on function public.is_admin() from public, anon;
revoke all on function public.can_manage_course(uuid) from public, anon;
revoke all on function public.is_enrolled_in_course(uuid) from public, anon;
revoke all on function public.set_updated_at() from public, anon;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.can_manage_course(uuid) to authenticated;
grant execute on function public.is_enrolled_in_course(uuid) to authenticated;

commit;
