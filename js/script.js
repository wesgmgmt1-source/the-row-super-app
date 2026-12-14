// Shared code for every page. Each function checks for its element first, so it only runs on the page that needs it.

// Weather for Jackson, MS (Open-Meteo, no API key needed)
async function loadWeather() {
  const box = document.querySelector("#weather");
  if (!box) return;
  try {
    const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=32.30&longitude=-90.18&current_weather=true&temperature_unit=fahrenheit");
    const data = await res.json();
    box.textContent = Math.round(data.current_weather.temperature) + "°F right now";
  } catch (err) {
    box.textContent = "Weather unavailable.";
  }
}

// Upcoming US holidays (Nager.Date API) for planning events
async function loadHolidays() {
  const list = document.querySelector("#holidays");
  if (!list) return;
  try {
    const res = await fetch("https://date.nager.at/api/v3/PublicHolidays/2026/US");
    const data = await res.json();
    const today = new Date().toISOString().slice(0, 10);
    data.filter(h => h.date >= today).slice(0, 3).forEach(h => {
      const li = document.createElement("li");
      li.className = "list-group-item";
      li.textContent = h.date + " - " + h.name;
      list.appendChild(li);
    });
  } catch (err) {
    list.innerHTML = "<li class='list-group-item'>Holidays unavailable.</li>";
  }
}

// Build chapter cards from data/chapters.json
async function loadChapters() {
  const box = document.querySelector("#chapter-list");
  if (!box) return;
  const res = await fetch("data/chapters.json");
  const chapters = await res.json();
  box.innerHTML = chapters.map(c =>
    `<div class="col-md-4"><div class="card h-100"><div class="card-body">
      <h5 class="card-title">${c.name}</h5>
      <p class="card-text">${c.description}</p></div></div></div>`
  ).join("");
}

// ---------- Events page ----------
let allEvents = [];

function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}

// Render every event card one time. Filtering later just hides/shows these cards.
function renderEvents() {
  const box = document.querySelector("#event-list");
  const favs = getFavorites();
  box.innerHTML = allEvents.map(e => {
    const saved = favs.includes(e.id);
    return `<div class="col-md-6 col-lg-4 event-card" data-type="${e.type}" data-id="${e.id}">
      <article class="card h-100">
        <div class="card-body">
          <span class="badge badge-${e.type.toLowerCase()} mb-2">${e.type}</span>
          <h2 class="h5 card-title">${e.title}</h2>
          <p class="card-text small text-body-secondary mb-2">${formatDate(e.date)} · ${e.time} · ${e.location}</p>
          <p class="card-text">${e.description}</p>
        </div>
        <div class="card-footer bg-transparent border-0 pb-3">
          <button class="btn btn-sm ${saved ? "btn-primary" : "btn-outline-primary"} fav-btn" data-id="${e.id}" aria-pressed="${saved}">
            ${saved ? "Saved" : "Save"}</button>
        </div>
      </article></div>`;
  }).join("");
}

// Toggle d-none instead of rebuilding the list, so button states stay put
function filterEvents(type) {
  const favs = getFavorites();
  let count = 0;
  document.querySelectorAll(".event-card").forEach(card => {
    const id = Number(card.dataset.id);
    const match = type === "All" || card.dataset.type === type || (type === "Saved" && favs.includes(id));
    card.classList.toggle("d-none", !match);
    if (match) count++;
  });

  document.querySelectorAll(".filter-btn").forEach(btn => {
    const on = btn.dataset.type === type;
    btn.classList.toggle("btn-dark", on);
    btn.classList.toggle("btn-outline-dark", !on);
    btn.setAttribute("aria-pressed", on);
  });

  const msg = document.querySelector("#event-count");
  msg.textContent = count === 0 ? "No events match this filter yet." : `Showing ${count} event${count === 1 ? "" : "s"}.`;
}

function formatDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

async function loadEvents() {
  const box = document.querySelector("#event-list");
  if (!box) return;
  try {
    const res = await fetch("data/events.json");
    allEvents = await res.json();
  } catch (err) {
    box.innerHTML = "<p>Events could not be loaded.</p>";
    return;
  }
  renderEvents();
  filterEvents("All");

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => filterEvents(btn.dataset.type));
  });

  // One listener on the list handles every Save button (event delegation)
  box.addEventListener("click", e => {
    const btn = e.target.closest(".fav-btn");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    let favs = getFavorites();
    favs = favs.includes(id) ? favs.filter(f => f !== id) : favs.concat(id);
    localStorage.setItem("favorites", JSON.stringify(favs));
    const saved = favs.includes(id);
    btn.textContent = saved ? "Saved" : "Save";
    btn.classList.toggle("btn-primary", saved);
    btn.classList.toggle("btn-outline-primary", !saved);
    btn.setAttribute("aria-pressed", saved);
  });
}

// Service page sign-up button
const signup = document.querySelector("#signup-btn");
if (signup) {
  signup.addEventListener("click", () => {
    document.querySelector("#signup-msg").textContent = "Thanks! Sign-ups are coming soon.";
  });
}

loadWeather();
loadHolidays();
loadChapters();
loadEvents();