const pages = [...document.querySelectorAll(".section-page")];
const navButtons = [...document.querySelectorAll("[data-page]")];
const crumb = document.getElementById("crumbText");
const sidebar = document.getElementById("sidebar");
const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function goTo(page) {
  pages.forEach((p) => p.classList.toggle("active", p.id === "page-" + page));
  document
    .querySelectorAll(".nav button[data-page]")
    .forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  const active = document.querySelector(
    '.nav button[data-page="' + page + '"]',
  );
  crumb.textContent = active
    ? active.textContent.trim()
    : {
        overview: "Overview",
        courses: "My courses",
        schedule: "Schedule",
        assignments: "Assignments",
        progress: "Progress & reports",
        students: "Students",
        messages: "Messages",
        settings: "Settings",
      }[page] || page;
  sidebar.classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
navButtons.forEach((b) =>
  b.addEventListener("click", (e) => {
    e.preventDefault();
    goTo(b.dataset.page);
  }),
);
document
  .getElementById("menuBtn")
  .addEventListener("click", () => sidebar.classList.toggle("open"));
document
  .getElementById("notificationBtn")
  .addEventListener("click", () =>
    notify("You have 2 unread student messages and 3 submissions to review."),
  );
document
  .getElementById("accountBtn")
  .addEventListener("click", () => goTo("settings"));
document.getElementById("addCourseBtn").addEventListener("click", () =>
  showForm(
    "Add a course",
    "Course name",
    "e.g. JavaScript for beginners",
    (value) => {
      const card = document.createElement("article");
      card.className = "feature-card";
      card.innerHTML =
        '<div class="course-icon">✳</div><div class="eyebrow">NEW COURSE</div><h3></h3><p>New course draft. Add modules, lessons, and learning outcomes in your course manager.</p><div class="course-meta"><strong>Draft</strong><span>0 modules</span></div>';
      card.querySelector("h3").textContent = value;
      document.getElementById("courseCards").prepend(card);
      notify("Course draft added: " + value);
    },
  ),
);
document.getElementById("addSessionBtn").addEventListener("click", () =>
  showForm(
    "Schedule a session",
    "Session title",
    "e.g. JavaScript practice",
    (value) => {
      const item = document.createElement("div");
      item.className = "lesson";
      item.innerHTML =
        '<div class="lesson-time">New</div><div class="lesson-bar"></div><div class="lesson-body"><strong></strong><span>New session · Time to be confirmed</span><br><span class="lesson-pill">Draft</span></div>';
      item.querySelector("strong").textContent = value;
      document.getElementById("scheduleList").append(item);
      notify("Session draft created: " + value);
    },
  ),
);
document.getElementById("newAssignmentBtn").addEventListener("click", () =>
  showForm(
    "Create an assignment",
    "Assignment title",
    "e.g. Build a calculator",
    (value) => {
      const tr = document.createElement("tr");
      tr.innerHTML =
        '<td></td><td>Not assigned</td><td>Choose course</td><td>Draft</td><td><span class="status pending">Draft</span></td><td><button class="text-btn">Edit ↗</button></td>';
      tr.firstElementChild.textContent = value;
      document.getElementById("assignmentRows").prepend(tr);
      document.getElementById("pendingCount").textContent = String(
        Number(document.getElementById("pendingCount").textContent) + 1,
      ).padStart(2, "0");
      notify("Assignment draft created: " + value);
    },
  ),
);
document.getElementById("addStudentBtn").addEventListener("click", () =>
  showForm("Add a student", "Student full name", "e.g. Aanya Rao", (value) => {
    const tr = document.createElement("tr");
    tr.dataset.course = "Python";
    tr.innerHTML =
      '<td><strong></strong><br><span style="font-size:10px;color:#858a9d">New student</span></td><td>Python</td><td>0%</td><td>Just added</td><td><span class="status pending">Onboarding</span></td>';
    tr.querySelector("strong").textContent = value;
    document.getElementById("studentRows").prepend(tr);
    document.getElementById("statStudents").textContent = String(
      Number(document.getElementById("statStudents").textContent) + 1,
    );
    notify(value + " added to your student list.");
  }),
);
function showForm(title, label, placeholder, callback) {
  const modal = document.createElement("div");
  modal.style.cssText =
    "position:fixed;inset:0;background:#10131f88;display:grid;place-items:center;padding:20px;z-index:30";
  modal.innerHTML =
    '<form style="background:white;padding:25px;border-radius:20px;width:min(420px,100%);box-shadow:0 25px 80px #0003"><h3 style="margin:0 0 6px;font-size:18px"></h3><p style="margin:0 0 18px;color:#74798d;font-size:12px">This prototype saves changes in the current page session.</p><label style="font-size:11px;font-weight:800;display:block;margin-bottom:7px"></label><input required style="width:100%;padding:12px;border:1px solid #e8eaf2;border-radius:10px;margin-bottom:18px;font-size:13px"><div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="secondary cancel">Cancel</button><button class="primary" type="submit">Create draft</button></div></form>';
  modal.querySelector("h3").textContent = title;
  modal.querySelector("label").textContent = label;
  modal.querySelector("input").placeholder = placeholder;
  modal.querySelector(".cancel").onclick = () => modal.remove();
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.remove();
  });
  modal.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const value = modal.querySelector("input").value.trim();
    if (value) {
      callback(value);
      modal.remove();
    }
  });
  document.body.append(modal);
  modal.querySelector("input").focus();
}
document.querySelectorAll(".reviewBtn").forEach((btn) =>
  btn.addEventListener("click", () => {
    const row = btn.closest("tr");
    const status = row.querySelector(".status");
    if (status.classList.contains("pending")) {
      status.classList.remove("pending");
      status.textContent = "Reviewed";
      btn.textContent = "View ↗";
      notify("Submission marked as reviewed.");
    } else
      notify(
        "Submission details are ready to connect to your review workflow.",
      );
  }),
);
document
  .getElementById("studentSearch")
  .addEventListener("input", filterStudents);
document
  .getElementById("courseFilter")
  .addEventListener("change", filterStudents);
function filterStudents() {
  const q = document.getElementById("studentSearch").value.toLowerCase();
  const course = document.getElementById("courseFilter").value;
  document.querySelectorAll("#studentRows tr").forEach((row) => {
    row.style.display =
      row.textContent.toLowerCase().includes(q) &&
      (!course || row.dataset.course === course)
        ? ""
        : "none";
  });
}
document.getElementById("settingsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  notify("Settings saved in this prototype session.");
});
document
  .getElementById("settingsForm")
  .addEventListener("reset", () =>
    setTimeout(() => notify("Settings reset to the demo defaults."), 0),
  );
document.getElementById("exportBtn").addEventListener("click", () => {
  const csv =
    "Metric,Value\nActive students,24\nCourses running,6\nAverage score,84%\nAttendance,96%\nProjects finished,32\n";
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "bitbybit-progress-report.csv";
  a.click();
  URL.revokeObjectURL(url);
  notify("Progress report exported.");
});
document
  .getElementById("weekBtn")
  .addEventListener("click", () =>
    notify("Week view is ready to connect to your calendar data."),
  );
document
  .getElementById("composeBtn")
  .addEventListener("click", () =>
    showForm(
      "Compose a message",
      "Message subject",
      "e.g. Weekly progress update",
      (value) => notify("Message draft created: " + value),
    ),
  );
document
  .querySelectorAll(".replyBtn")
  .forEach((btn) =>
    btn.addEventListener("click", () =>
      showForm(
        "Reply to student",
        "Your reply",
        "Write a helpful reply...",
        (value) =>
          notify("Reply draft saved. Connect a messaging backend to send it."),
      ),
    ),
  );
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    goTo("students");
    document.getElementById("studentSearch").focus();
  }
  if (e.key === "Escape") sidebar.classList.remove("open");
});
