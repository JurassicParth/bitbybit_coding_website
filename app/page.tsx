import Link from "next/link";
const learningPaths = [
  {
    number: "01",
    title: "Programming Fundamentals",
    description:
      "Build a strong foundation in logic, problem-solving, and writing your first programs.",
    tags: ["Beginner friendly", "Core concepts"],
  },
  {
    number: "02",
    title: "Web Development",
    description:
      "Learn how websites work and progress from HTML and CSS to interactive applications.",
    tags: ["HTML & CSS", "JavaScript"],
  },
  {
    number: "03",
    title: "Projects & Challenges",
    description:
      "Turn concepts into practical projects, solve coding challenges, and grow your confidence.",
    tags: ["Hands-on practice", "Build a portfolio"],
  },
];

const steps = [
  {
    number: "01",
    title: "Learn",
    description: "Understand concepts through structured, bite-sized lessons.",
  },
  {
    number: "02",
    title: "Practise",
    description: "Apply what you learn with exercises and coding challenges.",
  },
  {
    number: "03",
    title: "Build",
    description: "Create projects that turn knowledge into real skills.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="BitByBit Coding home">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-lg font-black text-white">
              B
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-slate-900">
                BitByBit
              </span>
              <span className="block text-xs font-medium tracking-widest text-slate-500">
                CODING
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#paths" className="transition hover:text-indigo-600">Learning paths</a>
            <a href="#approach" className="transition hover:text-indigo-600">Our approach</a>
            <a href="#about" className="transition hover:text-indigo-600">About</a>
          </div>

          <a
            href="#paths"
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Explore learning
          </a>
        </nav>
      </header>

      <section className="relative">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-50 via-white to-sky-50" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:py-28 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Your coding journey starts here
            </div>

            <h1 className="max-w-2xl text-5xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Learn to code,
              <span className="block text-indigo-600">one bit at a time.</span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
              Turn curiosity into capability. Learn programming step by step,
              practise with purpose, and build projects you can be proud of.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#paths"
                className="rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                Start exploring <span aria-hidden="true">→</span>
              </a>
              <a
                href="#approach"
                className="rounded-xl border border-slate-300 bg-white px-6 py-4 font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                How it works
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-600">
              <span>✓ Learn at your pace</span>
              <span>✓ Practise by doing</span>
              <span>✓ Grow bit by bit</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-indigo-200/40 blur-2xl" />
            <div className="relative rounded-[2rem] border border-white bg-white p-5 shadow-2xl shadow-indigo-100 sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                    Your workspace
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">
                    Hello, future developer.
                  </h2>
                </div>
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-300">
                <p><span className="text-fuchsia-400">const</span> <span className="text-sky-300">future</span> = {"{"}</p>
                <p className="pl-5">curiosity: <span className="text-emerald-300">true</span>,</p>
                <p className="pl-5">practice: <span className="text-emerald-300">&quot;every day&quot;</span>,</p>
                <p className="pl-5">growth: <span className="text-amber-300">&quot;bit by bit&quot;</span></p>
                <p>{"}"}</p>
                <p className="mt-3 text-slate-500">{/* Small steps. Real progress. */}</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-indigo-50 p-4">
                  <p className="text-sm text-indigo-700">Keep learning</p>
                  <p className="mt-1 text-xl font-bold text-indigo-950">Every day</p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="text-sm text-emerald-700">Keep building</p>
                  <p className="mt-1 text-xl font-bold text-emerald-950">Project by project</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="paths" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
              Find your starting point
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              A path for every next step.
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              Develop your skills in a clear progression, from understanding the
              fundamentals to putting your knowledge into practice.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {learningPaths.map((path) => (
              <article
                key={path.number}
                className="group rounded-3xl border border-slate-200 bg-white p-7 transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/60"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 font-mono font-bold text-indigo-700 transition group-hover:bg-indigo-600 group-hover:text-white">
                  {path.number}
                </div>
                <h3 className="mt-6 text-xl font-bold text-slate-950">{path.title}</h3>
                <p className="mt-3 min-h-20 leading-7 text-slate-600">{path.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {path.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="approach" className="bg-slate-950 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
              The BitByBit approach
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Progress is built, not rushed.
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-300">
              Programming becomes easier when you break big ideas into smaller,
              manageable steps and keep putting them into practice.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="border-t border-slate-700 pt-6">
                <p className="font-mono text-sm font-bold text-indigo-300">{step.number}</p>
                <h3 className="mt-4 text-2xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-7 text-slate-300">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="bg-indigo-50 py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-950">
              Ready to take your next step?
            </h2>
            <p className="mt-2 text-slate-600">
              Start with the basics. Keep practising. Build something meaningful.
            </p>
          </div>
          <a
            href="#paths"
            className="inline-flex shrink-0 items-center rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white transition hover:bg-indigo-700"
          >
            Explore learning paths <span className="ml-2" aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} BitByBit Coding. Learn, practise, build.</p>
          <p>Made for curious minds and future developers.</p>
        </div>
      </footer>
    </main>
  );
}
