// simple events app with dark/light theme toggle & sample events if none stored

const LS_KEY = "events_v1";
const THEME_KEY = "sed_theme"; // "dark" or "light"

const form = document.getElementById("form");
const cardsContainer = document.getElementById("eventCards");
const filterSelect = document.getElementById("filterCategory");
const sortSelect = document.getElementById("sortBy");
const clearAllBtn = document.getElementById("clearAllBtn");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

// sample events used on first run
const sampleEvents = [
  { id: Date.now() + 1, title: "Tech Meetup", date: "2026-01-22", category: "Meetup", description: "Networking session" },
  { id: Date.now() + 2, title: "Social Night", date: "2026-02-10", category: "Social", description: "Fun evening event" },
  { id: Date.now() + 3, title: "Webinar: JS Deep Dive", date: "2026-03-01", category: "Webinar", description: "Async + promises" }
];

let events = JSON.parse(localStorage.getItem(LS_KEY) || "null");
if (!Array.isArray(events) || events.length === 0) {
  events = sampleEvents.slice();
  localStorage.setItem(LS_KEY, JSON.stringify(events));
}

// ---------- theme handling ----------
function applyTheme(theme) {
  if (theme === "light") {
    document.body.classList.add("light");
    themeIcon.textContent = "🔆";
  } else {
    document.body.classList.remove("light");
    themeIcon.textContent = "🌙";
  }
  localStorage.setItem(THEME_KEY, theme);
}

(function initTheme(){
  const saved = localStorage.getItem(THEME_KEY) || "dark";
  applyTheme(saved);
})();

themeToggle && themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.contains("light");
  applyTheme(isLight ? "dark" : "light");
});

// ---------- helpers ----------
function save() {
  localStorage.setItem(LS_KEY, JSON.stringify(events));
}

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, s => ({ "&":"&amp;","<":"&lt;",">":"&gt;", '"':"&quot;", "'":"&#39;" }[s]));
}

function niceDate(d) {
  if (!d) return "";
  const dt = new Date(d + (d.length===10 ? "T00:00:00" : ""));
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" });
}

// ---------- render ----------
function render() {
  let list = [...events];

  const filter = filterSelect ? filterSelect.value : "All";
  if (filter && filter !== "All") list = list.filter(e => e.category === filter);

  const sortVal = sortSelect ? sortSelect.value : "dateAsc";
  if (sortVal === "dateAsc") list.sort((a,b) => (a.date || "").localeCompare(b.date || ""));
  else list.sort((a,b) => (b.date || "").localeCompare(a.date || ""));

  cardsContainer.innerHTML = "";
  if (list.length === 0) {
    cardsContainer.innerHTML = `<div style="padding:24px;color:var(--muted-on-dark)">No events — add one using the form.</div>`;
    return;
  }

  list.forEach(ev => {
    const card = document.createElement("article");
    card.className = "event-card";
    card.dataset.id = ev.id;

    const dateHtml = ev.date ? `<div class="event-date">📅 ${niceDate(ev.date)}</div>` : "";
    const badgeHtml = `<div class="badge">${escapeHtml(ev.category)}</div>`;

    card.innerHTML = `
      <button class="delete-btn" title="Delete">×</button>
      <h3>${escapeHtml(ev.title)}</h3>
      ${dateHtml}
      ${badgeHtml}
      <div class="event-desc">${escapeHtml(ev.description || "")}</div>
    `;

    // delete handler
    card.querySelector(".delete-btn").addEventListener("click", () => {
      if (!confirm("Delete this event?")) return;
      events = events.filter(e => e.id !== ev.id);
      save();
      render();
    });

    cardsContainer.appendChild(card);
  });
}

// ---------- form handling ----------
form.addEventListener("submit", e => {
  e.preventDefault();
  const titleEl = document.getElementById("EventTitle");
  const title = titleEl && titleEl.value.trim();
  if (!title) { alert("Please enter a title."); return; }

  const newEvent = {
    id: Date.now(),
    title,
    date: document.getElementById("EventDate").value || "",
    category: document.getElementById("Category").value || "Meetup",
    description: document.getElementById("Description").value.trim() || ""
  };

  events.push(newEvent);
  save();
  form.reset();
  titleEl.focus();
  render();
});

// filters & clear all
filterSelect && filterSelect.addEventListener("change", render);
sortSelect && sortSelect.addEventListener("change", render);

clearAllBtn && clearAllBtn.addEventListener("click", () => {
  if (!events.length) { alert("No events to remove."); return; }
  if (!confirm("Remove all events?")) return;
  events = [];
  save();
  render();
});

// initial render
render();