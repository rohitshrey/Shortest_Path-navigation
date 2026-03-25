const cityIndex = new Map();
const indexToCity = [];
const graph = [];

let markers = [];
let polylines = [];
let map;

// coordinates
const cityCoords = {
  "punjab": [30.7333, 76.7794],
  "delhi": [28.6139, 77.2090],
  "goa": [15.4909, 73.8278],
  "maharashtra": [19.0760, 72.8777],
  "karnataka": [12.9716, 77.5946]
};

// init map
function initMap() {
  map = L.map('map').setView([22.5, 78.9], 5);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);
}
initMap();

function cap(s) {
  return s.replace(/\b\w/g, c => c.toUpperCase());
}

function output(msg) {
  document.getElementById("output").innerHTML = msg;
}

function toggleTheme() {
  document.body.classList.toggle("light");
}

function getCityIndex(name) {
  name = name.toLowerCase();

  if (!cityIndex.has(name)) {
    cityIndex.set(name, indexToCity.length);
    indexToCity.push(name);
    graph.push([]);

    const [lat, lng] = cityCoords[name] || [22.5, 78.9];

    const marker = L.marker([lat, lng])
      .addTo(map)
      .bindPopup(cap(name));

    markers.push(marker);
  }

  return cityIndex.get(name);
}

function addRoad() {
  const c1 = document.getElementById("c1").value.trim();
  const c2 = document.getElementById("c2").value.trim();
  const w = parseInt(document.getElementById("dist").value);

  if (!c1 || !c2 || isNaN(w)) {
    return output("Enter valid input");
  }

  const u = getCityIndex(c1);
  const v = getCityIndex(c2);

  graph[u].push([v, w]);
  graph[v].push([u, w]);

  output(`Road added: ${cap(c1)} ↔ ${cap(c2)} (${w})`);
}

function findPath() {
  const srcCity = document.getElementById("src").value.toLowerCase();
  const destCity = document.getElementById("dest").value.toLowerCase();

  if (!cityIndex.has(srcCity) || !cityIndex.has(destCity)) {
    // return output("City not found");
  }

  const src = cityIndex.get(srcCity);
  const dest = cityIndex.get(destCity);

  const { dist, parent } = dijkstra(graph, src);

  if (!isFinite(dist[dest])) {
    return output("No path found");
  }

  let path = [];
  for (let v = dest; v !== -1; v = parent[v]) {
    path.push(v);
  }
  path.reverse();

  polylines.forEach(p => map.removeLayer(p));
  polylines = [];

  for (let i = 0; i < path.length - 1; i++) {
    const p1 = markers[path[i]].getLatLng();
    const p2 = markers[path[i + 1]].getLatLng();

    polylines.push(
      L.polyline([p1, p2], { weight: 4 }).addTo(map)
    );
  }

  output(`Distance: ${dist[dest]} <br> Path: ${path.map(i => cap(indexToCity[i])).join(" → ")}`);
}

function showCities() {
  document.getElementById("citiesBox").innerHTML =
    indexToCity.map(cap).join(", ");
}

function clearAll() {
  cityIndex.clear();
  indexToCity.length = 0;
  graph.length = 0;

  markers.forEach(m => map.removeLayer(m));
  polylines.forEach(p => map.removeLayer(p));

  markers = [];
  polylines = [];

  output("Cleared all data");
}