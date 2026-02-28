import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

app.get("/api/scores", async (_req, res) => {
  try {
    const url =
      "https://cdn.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json";

    const resp = await fetch(url, {
      headers: {
        "User-Agent": "nba-scores-today/1.0 (+local dev)",
        "Accept": "application/json"
      }
    });

    if (!resp.ok) {
      return res.status(resp.status).json({
        error: "Upstream request failed",
        status: resp.status
      });
    }

    const data = await resp.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({
      error: "Server error",
      message: err?.message ?? String(err)
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Running on http://localhost:${PORT}`);
});
