import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/auth/sign-out-button";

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
            Your account may have been created without a profile. Please contact
            support before continuing.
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

  const displayName = profile.full_name?.trim() || user.email || "Student";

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

      <div className="mx-auto max-w-6xl px-5 py-12">
        <section className="rounded-2xl bg-indigo-700 px-7 py-10 text-white sm:px-10">
          <p className="text-sm font-medium text-indigo-100">
            STUDENT DASHBOARD
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome, {displayName}!
          </h1>
          <p className="mt-3 max-w-2xl text-indigo-100">
            Your coding journey starts one step at a time. Your learning
            dashboard will grow as we add courses, lessons, and projects.
          </p>
        </section>

        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "My courses",
              description: "Your enrolled courses will appear here.",
            },
            {
              title: "Learning progress",
              description: "Track completed lessons and milestones.",
            },
            {
              title: "Practice and projects",
              description: "Build your skills with coding challenges.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {item.description}
              </p>
              <p className="mt-5 text-xs font-medium uppercase tracking-wide text-slate-400">
                Coming soon
              </p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
