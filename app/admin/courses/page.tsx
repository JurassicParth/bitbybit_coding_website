
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { assignTutor, createCourse } from "./actions";

interface Course {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    level: "beginner" | "intermediate" | "advanced";
    status: "draft" | "published" | "archived";
    tutor_id: string | null;
    created_at: string;
}

interface Tutor {
    id: string;
    full_name: string | null;
}

type PageProps = {
    searchParams: Promise<{
        error?: string;
        success?: string;
    }>;
};

export default async function AdminCoursesPage({
    searchParams,
}: PageProps) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/sign-in");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (profile?.role !== "admin") {
        redirect("/");
    }


    const { data, error: coursesError } = await supabase
        .from("courses")
        .select("id, title, slug, description, level, status, tutor_id, created_at")
        .order("created_at", { ascending: false });

    const { data: tutorData } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("role", "tutor")
        .order("full_name", { ascending: true });

    const tutors = (tutorData ?? []) as Tutor[];

    const courses = (data ?? []) as Course[];

    const params = await searchParams;

    const messages: Record<string, string> = {
        invalid: "Please check the course details and try again.",
        "duplicate-slug":
            "That course slug is already in use. Choose a unique slug.",
        "create-failed":
            "The course could not be created. Check your database setup and try again.",
    };

    return (
        <main className="min-h-screen bg-slate-50">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
                    <Link href="/" className="text-lg font-bold text-indigo-700">
                        BitByBit Coding
                    </Link>
                    <Link
                        href="/student"
                        className="text-sm font-semibold text-slate-600 hover:text-indigo-700"
                    >
                        Student dashboard
                    </Link>
                </div>
            </header>

            <div className="mx-auto max-w-6xl px-5 py-10">
                <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">
                    Administrator
                </p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    Course management
                </h1>
                <p className="mt-2 text-slate-600">
                    Create courses and control whether they are published or kept as drafts.
                </p>

                {params.success === "created" && (
                    <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                        Course created successfully.
                    </div>
                )}

                {params.error && (
                    <div
                        role="alert"
                        className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                    >
                        {messages[params.error] ?? "Something went wrong. Please try again."}
                    </div>
                )}

                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="text-xl font-bold text-slate-900">
                        Create a course
                    </h2>

                    <form action={createCourse} className="mt-6 space-y-5">
                        <div>
                            <label
                                htmlFor="title"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Course title
                            </label>
                            <input
                                id="title"
                                name="title"
                                required
                                minLength={3}
                                maxLength={120}
                                placeholder="e.g. Python Programming Fundamentals"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="slug"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Course slug
                            </label>
                            <input
                                id="slug"
                                name="slug"
                                required
                                minLength={3}
                                maxLength={120}
                                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                                placeholder="e.g. python-programming-fundamentals"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                Use lowercase letters, numbers, and hyphens. Each slug must be unique.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="description"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Description
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                maxLength={3000}
                                rows={4}
                                placeholder="What will students learn?"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="level"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Difficulty level
                                </label>
                                <select
                                    id="level"
                                    name="level"
                                    defaultValue="beginner"
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900"
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="status"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Initial status
                                </label>
                                <select
                                    id="status"
                                    name="status"
                                    defaultValue="draft"
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="rounded-lg bg-indigo-700 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Create course
                        </button>
                    </form>
                </section>

                <section className="mt-10">
                    <h2 className="text-xl font-bold text-slate-900">
                        Existing courses
                    </h2>

                    {coursesError ? (
                        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                            Could not load courses. Please check your database permissions.
                        </p>
                    ) : courses.length === 0 ? (
                        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                            No courses yet. Use the form above to create your first course.
                        </div>
                    ) : (
                        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-100 text-slate-600">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Course</th>
                                        <th className="px-5 py-3 font-semibold">Level</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 font-semibold">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {courses.map((course) => (
                                        <tr key={course.id}>
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-900">
                                                    {course.title}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {course.slug}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 capitalize text-slate-600">
                                                {course.level}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700">
                                                    {course.status}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                                                {new Intl.DateTimeFormat("en-IN", {
                                                    dateStyle: "medium",
                                                    timeZone: "Asia/Kolkata",
                                                }).format(new Date(course.created_at))}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
