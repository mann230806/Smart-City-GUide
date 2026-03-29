import fetch from 'node-fetch'; // Wait, Node 18+ has native fetch
const lat = 15.2993, lon = 74.124;
const combinedQuery = `[out:json][timeout:25];
(
  node["tourism"~"hotel|resort|hostel|guest_house"](around:10000,${lat},${lon});
  node["amenity"~"cafe|restaurant"](around:10000,${lat},${lon});
  node["tourism"~"museum|gallery|artwork"](around:20000,${lat},${lon});
  node["natural"~"beach|peak|water"](around:25000,${lat},${lon});
);
out body 120;`;

async function test() {
  const overpassUrl = `https://overpass-api.de/api/interpreter`;
  try {
    const res = await fetch(overpassUrl, { method: 'POST', body: combinedQuery });
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Response starts with:", text.substring(0, 150));
    const data = JSON.parse(text);
    console.log("Parsed elements:", data.elements?.length);
  } catch (e) {
    console.error("Error:", e.message);
  }
}

test();
