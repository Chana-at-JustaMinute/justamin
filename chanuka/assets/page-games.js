(function () {
  const GAMES = Array.isArray(window.CHANUKA_GAMES) ? window.CHANUKA_GAMES : [];
  const TOTAL = GAMES.length;

  const state = {
    ages: "any", size: "any", prep: "any", day: "any", vibe: "any", printablesOnly: false,
    picks: [], listMode: "all", search: ""
  };

  const AGES = { kids: "Kids", teens: "Tweens & teens", adults: "Adults", all: "All ages" };
  const PREP = { zero: "No prep", quick: "5-min prep", planned: "Plan ahead" };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const ICON_DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>';
  const ICON_CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  const range = (g) => g.players || [2, 30];
  const players = (g) => { const [a, b] = range(g); return b >= 30 ? `${a}+ players` : `${a}–${b} players`; };
  const meta = (g) =>
    [AGES[g.ages], players(g), PREP[g.prep]].filter(Boolean).join(" · ");

  // Light markup in the data: [text](url) becomes a link, _text_ becomes italics
  const rich = (s) => esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => /^#/.test(u)
      ? `<a class="jump" href="${u}">${t}</a>`
      : `<a href="${u}" target="_blank" rel="noopener sponsored">${t}</a>`)
    .replace(/(^|[\s(])_([^_]+)_/g, "$1<i>$2</i>");
  const plain = (s) => String(s || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/_/g, "");

  const how = (g, withSummary) => `
    <div class="how">
      ${withSummary ? `<p class="sum">${esc(g.summary)}</p>` : ""}
      <p><b>How to play</b>${rich(g.howToPlay)}</p>
      <p><b>You need</b>${rich(g.materials)}</p>
      ${g.printable ? `<a class="dl" href="${esc(g.printable.href)}" target="_blank" rel="noopener">${ICON_DL}Free printable: ${esc(g.printable.label)}</a>` : ""}
    </div>`;

  // A game fits a group size if its player range overlaps the chosen range
  function fitsSize(g) {
    const [a, b] = range(g);
    if (state.size === "small") return a <= 6;
    if (state.size === "medium") return a <= 15 && b >= 7;
    if (state.size === "large") return b >= 16;
    return true;
  }

  function filtered() {
    return GAMES.filter((g) => {
      if (state.day === "shabbos" && !g.shabbos) return false;
      if (state.vibe !== "any" && g.vibe !== state.vibe) return false;
      if (state.printablesOnly && !g.printable) return false;
      if (state.ages !== "any") {
        if (state.ages === "all" ? g.ages !== "all" : g.ages !== state.ages && g.ages !== "all") return false;
      }
      if (!fitsSize(g)) return false;
      if (state.prep !== "any" && g.prep !== state.prep) return false;
      return true;
    });
  }

  // Pick 5 at random, avoiding the current 5 where possible so Shuffle always feels new
  function draw() {
    const pool = filtered();
    const prev = new Set(state.picks.map((g) => g.id));
    const fresh = pool.filter((g) => !prev.has(g.id));
    const src = fresh.length >= 5 ? fresh : pool;
    const mix = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Favor the top 20: up to 3 of the 5 come from them, the rest from everything else
    const top = mix(src.filter((g) => g.top)).slice(0, 3);
    const others = mix(src.filter((g) => !top.includes(g)));
    state.picks = top.concat(others).slice(0, 5).sort((x, y) => x.id - y.id);
    const n = state.picks.length;
    $("picksTitle").textContent = n >= 5 ? "5 best fits" : n === 1 ? "Your best fit" : `Your ${n} best fits`;
    $("shuffleBtn").hidden = pool.length <= 5;
    syncReset();
    renderPicks();
    renderList();
  }

  function renderPicks() {
    $("picks").innerHTML = state.picks.length
      ? state.picks.map((g) => `
        <article class="card">
          <div class="card-top">
            <span class="num">${g.id}<small>of ${TOTAL}</small></span>
            ${g.printable ? '<span class="tag">Free printable</span>' : ""}
          </div>
          <h3>${esc(g.title)}</h3>
          <p class="sum">${esc(g.summary)}</p>
          <p class="meta">${meta(g)}</p>
          ${how(g, false)}
        </article>`).join("")
      : `<div class="empty"><strong>No games fit all of that.</strong>Try loosening one choice, like prep or group size.</div>`;
  }

  function renderList() {
    const q = state.search.trim().toLowerCase();
    const on = new Set(state.picks.map((g) => g.id));
    let rows = GAMES;
    if (state.listMode === "dreidel") rows = rows.filter((g) => g.dreidel);
    if (state.listMode === "print") rows = rows.filter((g) => g.printable);
    if (state.listMode === "carnival") rows = rows.filter((g) => g.carnival);
    if (q) rows = rows.filter((g) => plain(`${g.title} ${g.summary} ${g.howToPlay} ${g.materials}`).toLowerCase().includes(q));

    const note = $("listNote");
    const one = rows.length === 1;
    const label = state.listMode === "dreidel" ? (one ? "dreidel game" : "dreidel games")
      : state.listMode === "carnival" ? (one ? "booth, relay & Minute to Win It game" : "booth, relay & Minute to Win It games")
      : state.listMode === "print" ? (one ? "game with a free printable" : "games with free printables")
      : (one ? "game" : "games");
    note.hidden = !(q || state.listMode !== "all");
    note.innerHTML = `Showing ${rows.length} ${label}${q ? ` matching “${esc(state.search.trim())}”` : ""}. <button type="button" class="linkish" id="resetList">Show all ${TOTAL}</button>`;
    $("carnIntro").hidden = state.listMode !== "carnival";
    const reset = $("resetList");
    if (reset) reset.onclick = () => { state.listMode = "all"; state.search = ""; $("search").value = ""; syncChips(); renderList(); };

    $("list").innerHTML = rows.length
      ? rows.map((g) => `
        <details class="row" id="game-${g.id}">
          <summary>
            <span class="n">${g.id}</span>
            <h3>${esc(g.title)}</h3>
            <span class="chev" aria-hidden="true">${ICON_CHEV}</span>
            <p class="rmeta">${meta(g)}${g.printable ? ' <span class="tag">Free printable</span>' : ""}${on.has(g.id) ? ' <span class="tag gold">In your 5</span>' : ""}</p>
          </summary>
          ${how(g, true)}
        </details>`).join("")
      : `<div class="empty"><strong>Nothing matches that yet.</strong>Try dreidel, donut or gelt.</div>`;
  }

  function syncChips() {
    const nD = GAMES.filter((g) => g.dreidel).length;
    const nP = GAMES.filter((g) => g.printable).length;
    const nC = GAMES.filter((g) => g.carnival).length;
    const d = $("dreidelBtn"), p = $("printBtn"), c = $("carnBtn");
    c.setAttribute("aria-pressed", state.listMode === "carnival");
    c.textContent = `See ${nC} games for booths, relays & Minute to Win It`;
    c.title = "Booths, team relays and Minute to Win It";
    d.setAttribute("aria-pressed", state.listMode === "dreidel");
    p.setAttribute("aria-pressed", state.listMode === "print");
    d.textContent = `See ${nD} ways to play dreidel`;
    p.textContent = `See ${nP} games with free printables`;
  }

  document.querySelectorAll(".pills").forEach((row) => {
    row.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      row.querySelectorAll(".pill").forEach((b) => b.classList.toggle("on", b === btn));
      state[row.dataset.filter] = btn.dataset.value;
      state.picks = [];
      draw();
    });
  });
  // Start over: put every filter back to its first choice
  function syncReset() {
    $("resetFilters").hidden = ["day", "ages", "size", "vibe", "prep"].every((k) => state[k] === "any");
  }
  $("resetFilters").addEventListener("click", () => {
    document.querySelectorAll(".pills").forEach((row) => {
      row.querySelectorAll(".pill").forEach((b, i) => b.classList.toggle("on", i === 0));
      state[row.dataset.filter] = "any";
    });
    state.picks = [];
    draw();
  });
  $("shuffleBtn").addEventListener("click", draw);
  $("dreidelBtn").addEventListener("click", () => { state.listMode = state.listMode === "dreidel" ? "all" : "dreidel"; syncChips(); renderList(); });
  $("carnBtn").addEventListener("click", () => { state.listMode = state.listMode === "carnival" ? "all" : "carnival"; syncChips(); renderList(); });
  $("printBtn").addEventListener("click", () => { state.listMode = state.listMode === "print" ? "all" : "print"; syncChips(); renderList(); });
  // In-page links inside game text: #game-N opens that game, #carnival shows the booth & relay list
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a.jump");
    if (!a) return;
    e.preventDefault();
    const h = a.getAttribute("href");
    state.search = ""; $("search").value = "";
    state.listMode = h === "#carnival" ? "carnival" : "all";
    syncChips(); renderList();
    const target = h === "#carnival" ? $("all") : document.querySelector(h);
    if (target && target.tagName === "DETAILS") target.open = true;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("search").addEventListener("input", (e) => { state.search = e.target.value; renderList(); });

  $("heroPlus").textContent = `+${GAMES.filter((g) => g.printable).length} free printables`;

  // Live beehiiv form (only on your own site, not in the preview): beehiiv's published embed code
  if (window.BEEHIIV_FORM_ID && !/claude|localhost|file:/.test(location.href)) {
    const slot = $("signupSlot");
    slot.innerHTML = "";
    const sc = document.createElement("script");
    sc.async = true;
    sc.src = "https://subscribe-forms.beehiiv.com/v3/loader.js";
    sc.setAttribute("data-beehiiv-form", window.BEEHIIV_FORM_ID);
    slot.appendChild(sc);
  }

  syncChips();
  draw();
})();
