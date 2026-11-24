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

// Build the events list, filter buttons, and favorites (saved in localStorage)
let allEvents = [];

function showEvents(type) {
  const box = document.querySelector("#event-list");
  const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
  const shown = type === "All" ? allEvents : allEvents.filter(e => e.type === type);
  box.innerHTML = shown.map(e =>
    `<li class="list-group-item d-flex justify-content-between align-items-center">
      <span><strong>${e.title}</strong> - ${e.date} (${e.type})</span>
      <button class="btn btn-sm btn-outline-primary fav-btn" data-id="${e.id}">
        ${favs.includes(e.id) ? "Saved" : "Save"}</button></li>`
  ).join("");
}

async function loadEvents() {
  if (!document.querySelector("#event-list")) return;
  const res = await fetch("data/events.json");
  allEvents = await res.json();
  showEvents("All");

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => showEvents(btn.dataset.type));
  });

  document.querySelector("#event-list").addEventListener("click", e => {
    if (!e.target.classList.contains("fav-btn")) return;
    const id = Number(e.target.dataset.id);
    let favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    favs = favs.includes(id) ? favs.filter(f => f !== id) : favs.concat(id);
    localStorage.setItem("favorites", JSON.stringify(favs));
    e.target.textContent = favs.includes(id) ? "Saved" : "Save";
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