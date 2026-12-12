"use strict";
const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "";
const FILE = path.join(__dirname, "data.json");

/* ---- Storage: MongoDB if MONGODB_URI is set (persistent), otherwise a local JSON file (dev only) ---- */
let store;
if (MONGODB_URI) {
  const { MongoClient } = require("mongodb");
  const client = new MongoClient(MONGODB_URI);
  let col;
  const getCol = async () => {
    if (!col) { await client.connect(); col = client.db(process.env.MONGODB_DB || "cinego").collection("state"); }
    return col;
  };
  store = {
    async get() { const d = await (await getCol()).findOne({ _id: "main" }); return d ? { version: d.version, data: d.data } : { version: 0, data: null }; },
    async set(data) {
      const r = await (await getCol()).findOneAndUpdate({ _id: "main" }, { $set: { data }, $inc: { version: 1 } }, { upsert: true, returnDocument: "after" });
      return r.version;
    }
  };
  console.log("Storage: MongoDB");
} else {
  let mem = { version: 0, data: null };
  try { mem = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch {}
  store = {
    async get() { return mem; },
    async set(data) { mem = { version: mem.version + 1, data }; try { fs.writeFileSync(FILE, JSON.stringify(mem)); } catch {} return mem.version; }
  };
  console.log("Storage: local file (data resets on Render restarts - set MONGODB_URI for persistence)");
}

const app = express();
app.use(express.json({ limit: "15mb" }));   /* posters are stored as data URIs */

app.get("/api/db", async (req, res) => {
  try {
    const cur = await store.get();
    if (req.query.version !== undefined) return res.json({ version: cur.version });   /* cheap poll */
    res.set("Cache-Control", "no-store").json(cur);
  } catch (e) { console.error(e); res.status(500).json({ error: "read failed" }); }
});

app.put("/api/db", async (req, res) => {
  const d = req.body;
  if (!d || typeof d !== "object" || !Array.isArray(d.users) || !Array.isArray(d.movies) || !Array.isArray(d.bookings) || !Array.isArray(d.waitlist))
    return res.status(400).json({ error: "invalid data" });
  try { res.json({ version: await store.set(d) }); }
  catch (e) { console.error(e); res.status(500).json({ error: "write failed" }); }
});

app.get("/healthz", (_, res) => res.send("ok"));
app.use(express.static(path.join(__dirname, "public")));
app.listen(PORT, () => console.log("CineGo running on port " + PORT));
