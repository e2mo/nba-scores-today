const $ = (sel) => document.querySelector(sel);

const gamesEl = $("#games");
const emptyEl = $("#empty");
const errorEl = $("#error");
const subheadEl = $("#subhead");
const statusEl = $("#status");
const refreshBtn = $("#refresh");

refreshBtn.addEventListener("click", () => loadScores());

function formatGameStatus(game) {
  const s = game.gameStatus;
  if (s === 1) {
    const time = game.gameTimeUTC ? new Date(game.gameTimeUTC) : null;
    return time ? `Scheduled — ${time.toLocaleString()}` : "Scheduled";
  }
  if (s === 2) {
    const period = game.period ?? {};
    const p = period.current ?? "";
    const clock = game.gameClock ? ` — ${game.gameClock}` : "";
    return `Live — Q${p}${clock}`;
  }
  if (s === 3) return "Final";
  return game.gameStatusText || "Status unknown";
}

function teamLabel(t) {
  const city = t.teamCity ?? "";
  const name = t.teamName ?? "";
  const tricode = t.teamTricode ? ` (${t.teamTricode})` : "";
  const label = `${city} ${name}`.trim();
  return label ? label + tricode : (t.teamTricode ?? "Team");
}

function renderGames(games, gameDate) {
  gamesEl.innerHTML = "";

  if (!games?.length) {
    emptyEl.classList.remove("hidden");
    return;
  }
  emptyEl.classList.add("hidden");

  for (const g of games) {
    const away = g.awayTeam ?? {};
    const home = g.homeTeam ?? {};

    const card = document.createElement("div");
    card.className = "card";

    const title = document.createElement("h2");
    title.textContent = gameDate ? `Games — ${gameDate}` : "Games";
    card.appendChild(title);

    const awayRow = document.createElement("div");
    awayRow.className = "teamRow";
    awayRow.innerHTML = `
      <div class="team">${escapeHtml(teamLabel(away))}</div>
      <div class="score">${escapeHtml(String(away.score ?? ""))}</div>
    `;
    card.appendChild(awayRow);

    const homeRow = document.createElement("div");
    homeRow.className = "teamRow";
    homeRow.innerHTML = `
      <div class="team">${escapeHtml(teamLabel(home))}</div>
      <div class="score">${escapeHtml(String(home.score ?? ""))}</div>
    `;
    card.appendChild(homeRow);

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `
      <div>${escapeHtml(formatGameStatus(g))}</div>
      <div class="muted">${escapeHtml(g.arenaName ?? "")}</div>
    `;
    card.appendChild(meta);

    gamesEl.appendChild(card);
  }
}

function setError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.remove("hidden");
}

function clearError() {
  errorEl.textContent = "";
  errorEl.classList.add("hidden");
}

async function loadScores() {
  clearError();
  statusEl.textContent = "Fetching…";

  try {
    const resp = await fetch("/api/scores", { cache: "no-store" });
    if (!resp.ok) throw new Error(`Request failed: ${resp.status}`);

    const data = await resp.json();
    const scoreboard = data.scoreboard ?? {};
    const games = scoreboard.games ?? [];
    const gameDate = scoreboard.gameDate ?? "";

    subheadEl.textContent = gameDate ? `Scoreboard date: ${gameDate}` : "Today";
    renderGames(games, gameDate);

    statusEl.textContent = `Updated: ${new Date().toLocaleTimeString()}`;
  } catch (e) {
    setError(e?.message ?? String(e));
    statusEl.textContent = "";
  }
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

loadScores();
