// Service hours tracker + Chart.js bar chart. Only runs if the page has a #hours-chart canvas.
const HOURS_KEY = "serviceHours";
let hoursChart = null;

function getHours() {
  return JSON.parse(localStorage.getItem(HOURS_KEY) || "[]");
}

function saveHours(entries) {
  localStorage.setItem(HOURS_KEY, JSON.stringify(entries));
}

// Add up hours by month so the chart shows progress over the semester
function hoursByMonth(entries) {
  const totals = {};
  entries.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(e => {
    const label = new Date(e.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", year: "numeric" });
    totals[label] = (totals[label] || 0) + e.hours;
  });
  return totals;
}

function drawHours() {
  const entries = getHours();
  const total = entries.reduce((sum, e) => sum + e.hours, 0);
  document.getElementById("hours-total").textContent = total;

  const list = document.getElementById("hours-list");
  list.innerHTML = entries.length
    ? entries.map((e, i) => `<li class="list-group-item d-flex justify-content-between align-items-center">
        <span>${e.date} - ${e.activity} (${e.hours} hr)</span>
        <button class="btn btn-sm btn-outline-danger delete-hours" data-index="${i}" aria-label="Delete ${e.activity}">Delete</button></li>`).join("")
    : `<li class="list-group-item">No hours logged yet.</li>`;

  const totals = hoursByMonth(entries);
  if (typeof Chart === "undefined") return;
  if (hoursChart) hoursChart.destroy();
  hoursChart = new Chart(document.getElementById("hours-chart"), {
    type: "bar",
    data: {
      labels: Object.keys(totals),
      datasets: [{ label: "Service hours", data: Object.values(totals), backgroundColor: "#1f3a5f", borderRadius: 4, maxBarThickness: 60 }
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  });
}

function setupHoursTracker() {
  if (!document.getElementById("hours-chart")) return;

  document.getElementById("hours-form").addEventListener("submit", e => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    const entries = getHours();
    entries.push({
      activity: form.activity.value.trim(),
      date: form.date.value,
      hours: Number(form.hours.value)
    });
    saveHours(entries);
    form.reset();
    form.classList.remove("was-validated");
    drawHours();
  });

  document.getElementById("hours-list").addEventListener("click", e => {
    const btn = e.target.closest(".delete-hours");
    if (!btn) return;
    const entries = getHours();
    entries.splice(Number(btn.dataset.index), 1);
    saveHours(entries);
    drawHours();
  });

  drawHours();
}

setupHoursTracker();