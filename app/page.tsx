
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/auth/sign-out-button";

interface Enrolment {
  id: string;
  course_id: string;
  status: "active" | "completed" | "withdrawn";
  enrolled_at: string;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  level: "beginner" | "intermediate" | "advanced";
  status: "draft" | "published" | "archived";
  tutor_id: string | null;
}

interface ClassSession {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  meeting_url: string | null;
  status: "scheduled" | "cancelled" | "completed";
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

function formatLevel(level: Course["level"]) {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

export default async function StudentDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/sign-in");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <section className="max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            We couldn&apos;t load your profile
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            Your account may have been created without a profile. Please
            contact support before continuing.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Return home
          </Link>
        </section>
      </main>
    );
  }

  if (profile.role !== "student") {
    redirect("/sign-in");
  }

  const { data: enrolmentData, error: enrolmentError } = await supabase
    .from("enrolments")
    .select("id, course_id, status, enrolled_at")
    .eq("student_id", user.id)
    .eq("status", "active")
    .order("enrolled_at", { ascending: false });

  const enrolments = (enrolmentData ?? []) as Enrolment[];
  let courses: Course[] = [];
  let sessions: ClassSession[] = [];
  let courseLoadError = false;
  let sessionLoadError = false;

  if (enrolmentError) {
    courseLoadError = true;
  } else if (enrolments.length > 0) {
    const courseIds = [...new Set(enrolments.map((item) => item.course_id))];

    const { data: courseData, error: coursesError } = await supabase
      .from("courses")
      .select("id, title, slug, description, level, status, tutor_id")
      .in("id", courseIds);

    if (coursesError) {
      courseLoadError = true;
    } else {
      courses = (courseData ?? []) as Course[];
    }

    const { data: sessionData, error: sessionsError } = await supabase
      .from("class_sessions")
      .select(
        "id, course_id, title, description, starts_at, ends_at, meeting_url, status",
      )
      .in("course_id", courseIds)
      .eq("status", "scheduled")
      .gte("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .limit(10);

    if (sessionsError) {
      sessionLoadError = true;
    } else {
      sessions = (sessionData ?? []) as ClassSession[];
    }
  }

  const displayName = profile.full_name?.trim() || user.email || "Student";
  const coursesById = new Map(courses.map((course) => [course.id, course]));

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="text-lg font-bold text-indigo-700">
            BitByBit Coding
          </Link>
          <SignOutButton />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 sm:py-12">
        <section className="rounded-2xl bg-indigo-700 px-7 py-10 text-white sm:px-10">
          <p className="text-sm font-medium text-indigo-100">
            STUDENT DASHBOARD
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome, {displayName}!
          </h1>
          <p className="mt-3 max-w-2xl text-indigo-100">
            Keep learning, prepare for your next live class, and build your
            coding skills one step at a time.
          </p>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">My courses</h2>
              <p className="mt-1 text-sm text-slate-600">
                Courses you are currently enrolled in.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-500">
              {courseLoadError ? "Unable to load courses" : `${courses.length} ${courses.length === 1 ? "course" : "courses"}`}
            </p>
          </div>

          {courseLoadError ? (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              We couldn&apos;t load your courses. Please refresh the page or try
              again later.
            </div>
          ) : courses.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-8 text-center">
              <h3 className="text-lg font-semibold text-slate-900">
                No enrolled courses yet
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
                Once an administrator or authorised tutor enrols you in a
                course, it will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {formatLevel(course.level)}
                    </span>
                    <span className="text-xs font-medium text-emerald-700">
                      Enrolled
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                    {course.description || "Your learning journey starts here."}
                  </p>
                  <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    Course ID: {course.slug}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Upcoming live classes
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Your next scheduled sessions, shown in Indian Standard Time.
            </p>
          </div>

          {sessionLoadError ? (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              We couldn&apos;t load your upcoming classes. Please try again
              later.
            </div>
          ) : sessions.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-8">
              <h3 className="font-semibold text-slate-900">
                No upcoming classes
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Scheduled live classes for your enrolled courses will appear
                here.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {sessions.map((session) => {
                const course = coursesById.get(session.course_id);

                return (
                  <article
                    key={session.id}
                    className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-indigo-700">
                        {course?.title || "Your course"}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        {session.title}
                      </h3>
                      {session.description && (
                        <p className="mt-1 text-sm text-slate-600">
                          {session.description}
                        </p>
                      )}
                      <p className="mt-2 text-sm text-slate-600">
                        Starts: {formatDate(session.starts_at)}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Ends: {formatDate(session.ends_at)}
                      </p>
                    </div>

                    {session.meeting_url ? (
                      <a
                        href={session.meeting_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
                      >
                        Join class
                      </a>
                    ) : (
                      <span className="shrink-0 text-sm text-slate-500">
                        Meeting link to be announced
                      </span>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Learning progress
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Lesson completion and progress tracking will be added when the
              lesson system is implemented.
            </p>
            <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Coming soon
            </span>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Practice and projects
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Coding exercises and projects will be available in a future
              update.
            </p>
            <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Coming soon
            </span>
          </article>
        </section>
      </div>
    </main>
  );
}
