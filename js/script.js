// Shared code for every page. Each function checks for its element first, so it only runs on the page that needs it.

// Weather for Jackson, MS (Open-Meteo, no API key needed)
const WEATHER_WORDS = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Foggy", 48: "Foggy",
  51: "Drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain",
  71: "Snow", 73: "Snow", 75: "Heavy snow", 80: "Showers", 81: "Showers", 82: "Heavy showers", 95: "Thunderstorms" };

async function loadWeather() {
  const box = document.querySelector("#weather");
  if (!box) return;
  try {
    const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=32.30&longitude=-90.18&current_weather=true&temperature_unit=fahrenheit");
    const data = await res.json();
    const w = data.current_weather;
    box.textContent = `${Math.round(w.temperature)}°F and ${(WEATHER_WORDS[w.weathercode] || "mixed").toLowerCase()} right now`;
  } catch (err) {
    box.textContent = "Weather unavailable.";
  }
}

// Home page "Coming Up" list: next 3 events from data/events.json
async function loadUpcoming() {
  const list = document.querySelector("#upcoming-events");
  if (!list) return;
  try {
    const res = await fetch("data/events.json");
    const events = await res.json();
    const today = new Date().toISOString().slice(0, 10);
    const next = events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
    list.innerHTML = next.length
      ? next.map(e => `<li class="list-group-item"><strong>${e.title}</strong><br><span class="small text-body-secondary">${formatDate(e.date)} · ${e.location}</span></li>`).join("")
      : "<li class='list-group-item'>No upcoming events.</li>";
  } catch (err) {
    list.innerHTML = "<li class='list-group-item'>Events unavailable.</li>";
  }
}

// Upcoming US holidays (Nager.Date API) for planning events.
// Pulls this year and next year so the list still works in December.
async function loadHolidays() {
  const list = document.querySelector("#holidays");
  if (!list) return;
  const year = new Date().getFullYear();
  try {
    const responses = await Promise.all([year, year + 1].map(y => fetch(`https://date.nager.at/api/v3/PublicHolidays/${y}/US`)));
    const data = (await Promise.all(responses.map(r => r.json()))).flat();
    const today = new Date().toISOString().slice(0, 10);
    const seen = new Set();
    data.filter(h => h.date >= today && !seen.has(h.date + h.name) && seen.add(h.date + h.name))
      .slice(0, 4)
      .forEach(h => {
        const li = document.createElement("li");
        li.className = "list-group-item d-flex justify-content-between";
        li.innerHTML = `<span>${h.localName}</span><span class="text-body-secondary">${formatDate(h.date)}</span>`;
        list.appendChild(li);
      });
  } catch (err) {
    list.innerHTML = "<li class='list-group-item'>Holidays unavailable.</li>";
  }
}

// ---------- Chapters page ----------
// Build chapter cards from data/chapters.json, then search + council filter hide/show them
async function loadChapters() {
  const box = document.querySelector("#chapter-list");
  if (!box) return;
  let chapters = [];
  try {
    const res = await fetch("data/chapters.json");
    chapters = await res.json();
  } catch (err) {
    box.innerHTML = "<p>Chapters could not be loaded.</p>";
    return;
  }
  box.innerHTML = chapters.map(c =>
    `<div class="col-sm-6 col-lg-4 chapter-card" data-name="${c.name.toLowerCase()}" data-council="${c.council}">
      <article class="card h-100 text-center"><div class="card-body">
        <img src="${c.image}" alt="${c.name} crest with the letters ${c.letters}" class="chapter-crest mb-3" width="96" height="96">
        <h2 class="h5 card-title">${c.name}</h2>
        <p class="card-text">${c.description}</p>
      </div></article></div>`
  ).join("");

  const search = document.querySelector("#chapter-search");
  const council = document.querySelector("#council-filter");
  function applyFilters() {
    const term = search.value.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll(".chapter-card").forEach(card => {
      const match = card.dataset.name.includes(term) && (council.value === "All" || card.dataset.council === council.value);
      card.classList.toggle("d-none", !match);
      if (match) count++;
    });
    document.querySelector("#chapter-count").textContent = count ? `Showing ${count} of ${chapters.length} chapters.` : "No chapters match that search.";
  }
  search.addEventListener("input", applyFilters);
  council.addEventListener("change", applyFilters);
  applyFilters();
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

// Service page sign-up button (remembers the sign-up in localStorage)
const signup = document.querySelector("#signup-btn");
if (signup) {
  const msg = document.querySelector("#signup-msg");
  const showSignup = on => {
    signup.textContent = on ? "Cancel sign-up" : "Sign up";
    signup.classList.toggle("btn-outline-primary", on);
    signup.classList.toggle("btn-primary", !on);
    signup.setAttribute("aria-pressed", on);
    msg.textContent = on ? "You're signed up for Campus Cleanup. See you there!" : "";
  };
  showSignup(localStorage.getItem("cleanupSignup") === "yes");
  signup.addEventListener("click", () => {
    const on = localStorage.getItem("cleanupSignup") !== "yes";
    localStorage.setItem("cleanupSignup", on ? "yes" : "no");
    showSignup(on);
  });
}

loadWeather();
loadUpcoming();
loadHolidays();
loadChapters();
loadEvents();