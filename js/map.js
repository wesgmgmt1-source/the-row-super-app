// Service page map (Leaflet + OpenStreetMap tiles). Only runs if the page has a #map element.
async function loadServiceMap() {
  const mapBox = document.getElementById("map");
  if (!mapBox || typeof L === "undefined") return;

  const map = L.map("map").setView([32.3214, -90.1785], 15);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  try {
    const res = await fetch("data/locations.json");
    const spots = await res.json();
    const markers = spots.map(s => L.marker([s.lat, s.lng], { alt: s.name }).addTo(map).bindPopup(`<strong>${s.name}</strong><br>${s.note}`));
    map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2));

    // Text list under the map so the same info works for keyboard and screen reader users
    document.getElementById("location-list").innerHTML = spots.map(s =>
      `<li class="list-group-item"><strong>${s.name}</strong> - ${s.note}</li>`).join("");
  } catch (err) {
    mapBox.textContent = "Map locations could not be loaded.";
  }
}

loadServiceMap();