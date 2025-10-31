const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// --- Load Buses from file ---
const DATA_FILE = "./buses.json";

// Utility function to read and write JSON file
function readBuses() {
  const data = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(data);
}

function saveBuses(buses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(buses, null, 2));
}

// --- ROUTES ---

// 1️⃣ Home route
app.get("/", (req, res) => {
  res.send("🚍 Campus Bus Tracking Server Running (No DB Version)");
});

// 2️⃣ Get all buses
app.get("/api/buses", (req, res) => {
  const buses = readBuses();
  res.json(buses);
});

// 3️⃣ Add a new bus
app.post("/api/buses", (req, res) => {
  const buses = readBuses();
  const { busNumber, route, latitude, longitude } = req.body;

  if (!busNumber || !route) {
    return res.status(400).json({ error: "Bus number and route required" });
  }

  const newBus = {
    id: Date.now(),
    busNumber,
    route,
    latitude: latitude || 0,
    longitude: longitude || 0,
    lastUpdated: new Date()
  };

  buses.push(newBus);
  saveBuses(buses);

  res.json({ message: "Bus added successfully!", bus: newBus });
});

// 4️⃣ Update bus location
app.put("/api/buses/:id", (req, res) => {
  const buses = readBuses();
  const id = parseInt(req.params.id);
  const bus = buses.find((b) => b.id === id);

  if (!bus) return res.status(404).json({ error: "Bus not found" });

  bus.latitude = req.body.latitude || bus.latitude;
  bus.longitude = req.body.longitude || bus.longitude;
  bus.lastUpdated = new Date();

  saveBuses(buses);
  res.json({ message: "Bus updated", bus });
});

// 5️⃣ Delete bus
app.delete("/api/buses/:id", (req, res) => {
  let buses = readBuses();
  const id = parseInt(req.params.id);
  buses = buses.filter((b) => b.id !== id);
  saveBuses(buses);
  res.json({ message: "Bus deleted successfully" });
});

// --- Start Server ---
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
