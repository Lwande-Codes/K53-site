(() => {
  // ───────── State ─────────
  const LS = "k53prep_v1";
  const DEFAULT_TEST = "2026-12-17";
  const fresh = () => ({ testDate: DEFAULT_TEST, done: {}, known: {}, wrong: {}, history: [] });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(LS) || "{}")); } catch { S = fresh(); }
  const save = () => localStorage.setItem(LS, JSON.stringify(S));

  const $ = (s, r = document) => r.querySelector(s);
  const CAT = { rules: "Rules of the Road", signs: "Signs, Signals & Markings", controls: "Vehicle Controls" };
  // Official learner's test format: section → [number of questions, pass mark]
  const FORMAT = { controls: [8, 6], signs: [28, 23], rules: [28, 22] };
  const MOCK_MINUTES = 60;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const L = "ABCD";
  const byId = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));

  // ───────── Dates ─────────
  const parseDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const diffDays = (a, b) => Math.round((b - a) / 86400000);
  const fmt = (d) => d.toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" });

  // ───────── Study plan ─────────
  const MODULES = [
    { title: "Diagnostic + Vehicle Controls", tasks: [
      { t: "Session 1 (40 min): Take a full mock test cold – just to see where you stand. Don't worry about the score.", act: "mock" },
      { t: "Session 2 (30 min): Study ALL Vehicle Controls questions in the Q&A (open each dropdown).", act: "bank:controls" },
      { t: "Session 3 (20 min): Practice Vehicle Controls until you score 100%.", act: "practice:controls" },
      { t: "Evening (10 min): Read the Key Facts page once." , act: "facts" },
    ]},
    { title: "Road Signs I – Regulatory (stop, yield, prohibition, command)", tasks: [
      { t: "Session 1 (40 min): Q&A → Signs. Learn the shape & colour rules: red octagon, inverted triangle, red circle, blue circle.", act: "bank:signs" },
      { t: "Session 2 (30 min): Practice 20 Signs questions.", act: "practice:signs" },
      { t: "Session 3 (20 min): Redo your 'My Mistakes' list.", act: "bank:wrong" },
      { t: "Quick recap (10 min): Practice 10 Vehicle Controls questions (keep them fresh).", act: "practice:controls" },
    ]},
    { title: "Road Signs II – Warning, Guidance & Road Markings", tasks: [
      { t: "Session 1 (40 min): Q&A → Signs: warning triangles, information signs, yellow temporary signs and all road markings.", act: "bank:signs" },
      { t: "Session 2 (30 min): Practice ALL Signs questions – target 85%+ (23/28 is the pass mark).", act: "practice:signs" },
      { t: "Session 3 (20 min): Redo 'My Mistakes'.", act: "bank:wrong" },
    ]},
    { title: "Rules of the Road I – Speed, distance, lights, right of way", tasks: [
      { t: "Session 1 (45 min): Q&A → Rules. Focus on speed limits, following distance, lights, robots, four-way stops & circles.", act: "bank:rules" },
      { t: "Session 2 (30 min): Practice 20 Rules questions.", act: "practice:rules" },
      { t: "Session 3 (20 min): Memorise the numbers on Key Facts (cover the answers and test yourself).", act: "facts" },
      { t: "Quick recap (10 min): Practice 10 Signs questions.", act: "practice:signs" },
    ]},
    { title: "Rules of the Road II – Overtaking, parking, towing, alcohol, licences", tasks: [
      { t: "Session 1 (45 min): Q&A → Rules: overtaking, parking/stopping, towing, alcohol limits, accidents, learner's licence rules.", act: "bank:rules" },
      { t: "Session 2 (30 min): Practice ALL Rules questions – target 80%+ (22/28 is the pass mark).", act: "practice:rules" },
      { t: "Session 3 (60 min): Full timed mock test #2.", act: "mock" },
      { t: "Evening (15 min): Review every mistake from the mock test.", act: "bank:wrong" },
    ]},
    { title: "Final Revision & Exam Rehearsal", tasks: [
      { t: "Session 1 (60 min): Full timed mock test #3 – aim to pass every section comfortably.", act: "mock" },
      { t: "Session 2 (30 min): Clear your 'My Mistakes' list completely.", act: "bank:wrong" },
      { t: "Session 3 (60 min): Full timed mock test #4.", act: "mock" },
      { t: "Prepare documents: ID book/card, booking confirmation/receipt, ID photos if required, glasses/contacts if you need them for the eye test.", act: null },
      { t: "Early night – sleep is worth more than cramming.", act: null },
    ]},
  ];
  const REVIEW = { title: "Spaced Revision", tasks: [
    { t: "Session 1 (45 min): Full timed mock test.", act: "mock" },
    { t: "Session 2 (30 min): Redo 'My Mistakes'.", act: "bank:wrong" },
    { t: "Session 3 (15 min): Key Facts self-test.", act: "facts" },
  ]};
  const TESTDAY = { title: "🎯 TEST DAY", tasks: [
    { t: "Light breakfast. 15 min glance over Key Facts and the signs – no new material.", act: "facts" },
    { t: "Take your ID, booking confirmation and glasses (if needed). Arrive at the testing centre early.", act: null },
    { t: "In the test: read every question twice; watch for words like NOT, ONLY, MAY and MUST. Answer every question – there's no penalty for guessing.", act: null },
  ]};

  function buildPlan() {
    const t0 = today(), test = parseDate(S.testDate);
    const n = diffDays(t0, test);
    if (n < 0) return [];
    let mods;
    if (n === 0) mods = [];
    else if (n >= MODULES.length) mods = [...MODULES.slice(0, 5), ...Array(n - MODULES.length).fill(REVIEW), MODULES[5]];
    else {
      mods = [];
      for (let i = 0; i < n; i++) {
        const g = MODULES.slice(Math.floor((i * MODULES.length) / n), Math.floor(((i + 1) * MODULES.length) / n));
        mods.push({ title: g.map((m) => m.title).join("  +  "), tasks: g.flatMap((m) => m.tasks) });
      }
    }
    const days = mods.map((m, i) => ({ date: addDays(t0, i), ...m }));
    days.push({ date: test, ...TESTDAY, test: true });
    return days;
  }

  // ───────── Navigation ─────────
  function go(tab, opt) {
    document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".tab").forEach((s) => s.classList.toggle("active", s.id === tab));
    if (tab === "bank" && opt) bankState.filter = opt;
    if (tab === "practice" && opt) { practice = null; practiceCat = opt; }
    render(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function doAction(act) {
    if (!act) return;
    const [tab, opt] = act.split(":");
    go(tab, opt);
  }
  $("#nav").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.tab); });
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-act]"); if (a) { e.preventDefault(); doAction(a.dataset.act); } });

  function render(tab) {
    ({ home: renderHome, schedule: renderSchedule, bank: renderBank, practice: renderPractice, mock: renderMock, facts: renderFacts })[tab]();
  }

  // ───────── Home ─────────
  function renderHome() {
    const n = diffDays(today(), parseDate(S.testDate));
    const plan = buildPlan();
    const todayPlan = plan.find((d) => iso(d.date) === iso(today()));
    const totalTasks = plan.reduce((s, d) => s + d.tasks.length, 0);
    const doneTasks = plan.reduce((s, d) => s + d.tasks.filter((_, i) => S.done[`${iso(d.date)}|${i}`]).length, 0);
    const known = QUESTIONS.filter((q) => S.known[q.id]).length;
    const wrongN = Object.keys(S.wrong).filter((k) => byId[k]).length;
    const best = S.history.length ? Math.max(...S.history.map((h) => h.pct)) : null;
    const passes = S.history.filter((h) => h.passed).length;
    const countdown = n > 1 ? `${n} days` : n === 1 ? "Tomorrow!" : n === 0 ? "Today! 🍀" : "Test date passed";

    $("#home").innerHTML = `
      <h1>Sawubona! Let's get you that learner's 🚦</h1>
      <p class="sub">Everything you need to be ready by ${fmt(parseDate(S.testDate))}.</p>
      <div class="grid">
        <div class="card stat hero"><div class="lbl" style="color:#dff">Time until your test</div><div class="num">${countdown}</div>
          <div class="row" style="margin-top:12px"><label style="font-size:14px">Test date:</label><input type="date" id="testDate" value="${S.testDate}"></div></div>
        <div class="card stat"><div class="num">${doneTasks}/${totalTasks}</div><div class="lbl">Schedule tasks done</div>
          <div class="progress" style="margin-top:10px"><div style="width:${totalTasks ? (doneTasks / totalTasks) * 100 : 0}%"></div></div></div>
        <div class="card stat"><div class="num">${known}/${QUESTIONS.length}</div><div class="lbl">Q&amp;A questions marked "I know this"</div>
          <div class="progress" style="margin-top:10px"><div style="width:${(known / QUESTIONS.length) * 100}%"></div></div></div>
        <div class="card stat"><div class="num">${best === null ? "–" : best + "%"}</div><div class="lbl">Best mock score · ${passes} pass${passes === 1 ? "" : "es"} of ${S.history.length}</div></div>
      </div>

      <h2>📌 Today's plan</h2>
      ${todayPlan ? `<div class="card"><h3>${todayPlan.title}</h3>${todayPlan.tasks.map((t, i) => taskHtml(todayPlan, t, i)).join("")}</div>`
        : `<div class="card empty">No plan for today. Check the <a href="#" data-act="schedule" style="color:var(--green)">schedule</a>.</div>`}

      <h2>🚀 Quick start</h2>
      <div class="grid">
        <div class="card"><h3>⏱️ Full mock test</h3><p class="note">64 questions · ${MOCK_MINUTES} min · same sections and pass marks as the real test.</p><button class="btn" data-act="mock">Start mock test</button></div>
        <div class="card"><h3>❌ My mistakes (${wrongN})</h3><p class="note">Every question you get wrong is saved here until you get it right.</p><button class="btn ghost" data-act="bank:wrong">Review mistakes</button></div>
        <div class="card"><h3>⭐ Key facts</h3><p class="note">All the numbers you must memorise on one page.</p><button class="btn ghost" data-act="facts">Open cheat sheet</button></div>
      </div>

      <h2>📝 How the real learner's test works</h2>
      <div class="card"><table>
        <tr><td>Vehicle Controls</td><td>6 / 8 to pass</td></tr>
        <tr><td>Road Signs, Signals &amp; Markings</td><td>23 / 28 to pass</td></tr>
        <tr><td>Rules of the Road</td><td>22 / 28 to pass</td></tr>
      </table><p class="note">You must pass <b>every</b> section separately. Many centres now use a computerised test – confirm the exact format at your DLTC.</p></div>
      ${S.history.length ? `<h2>📈 Mock test history</h2><div class="card">${S.history.slice().reverse().slice(0, 8).map((h) =>
        `<div class="section-result"><span>${new Date(h.at).toLocaleString("en-ZA", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
         <span>${h.pct}% &nbsp;<span class="tag ${h.passed ? "pass" : "fail"}">${h.passed ? "PASS" : "FAIL"}</span></span></div>`).join("")}</div>` : ""}
      <p class="note" style="margin-top:20px"><button class="btn ghost small" id="resetAll">Reset all progress</button></p>`;

    $("#testDate").addEventListener("change", (e) => { if (e.target.value) { S.testDate = e.target.value; save(); renderHome(); } });
    $("#resetAll").addEventListener("click", () => { if (confirm("Reset ALL progress, mistakes and mock history?")) { const d = S.testDate; S = fresh(); S.testDate = d; save(); renderHome(); } });
    bindTasks($("#home"), renderHome);
  }

  function taskHtml(day, t, i) {
    const key = `${iso(day.date)}|${i}`;
    return `<label class="task ${S.done[key] ? "done" : ""}"><input type="checkbox" data-key="${key}" ${S.done[key] ? "checked" : ""}>
      <span>${t.t}</span>${t.act ? `<button class="btn ghost small go" data-act="${t.act}">Go →</button>` : ""}</label>`;
  }
  function bindTasks(root, rerender) {
    root.querySelectorAll(".task input").forEach((cb) => cb.addEventListener("change", () => {
      if (cb.checked) S.done[cb.dataset.key] = 1; else delete S.done[cb.dataset.key];
      save(); rerender();
    }));
  }

  // ───────── Schedule ─────────
  function renderSchedule() {
    const plan = buildPlan();
    const t = iso(today());
    $("#schedule").innerHTML = `
      <h1>📅 Your study schedule</h1>
      <p class="sub">About 1.5–2.5 hours a day, split into short sessions (short sessions + self-testing beat long cramming). Tick tasks off as you go.</p>
      ${plan.length ? plan.map((d) => {
        const k = iso(d.date), cls = d.test ? "testday" : k === t ? "today" : k < t ? "past" : "";
        const done = d.tasks.filter((_, i) => S.done[`${k}|${i}`]).length;
        return `<div class="card day ${cls}"><div class="day-head"><h3>${k === t ? "🟡 TODAY · " : ""}${d.title}</h3>
          <span class="date">${fmt(d.date)} · ${done}/${d.tasks.length}</span></div>${d.tasks.map((x, i) => taskHtml(d, x, i)).join("")}</div>`;
      }).join("") : `<div class="card empty">Your test date has passed. Change it on the Home tab.</div>`}
      <div class="card"><h3>💡 Study tips that actually work</h3>
        <ul class="note" style="font-size:14px;margin:0;padding-left:18px">
          <li><b>Test yourself before peeking</b> – in the Q&amp;A, decide your answer first, then open the dropdown.</li>
          <li><b>Signs are worth the most</b> (28 questions, 23 to pass – only 5 mistakes allowed). Know shape + colour meanings cold.</li>
          <li><b>Vehicle controls are easy marks</b> – 8 questions, learn them on day one.</li>
          <li><b>Read every word</b> – many questions hinge on "may", "must", "not", "only".</li>
        </ul></div>`;
    bindTasks($("#schedule"), renderSchedule);
  }

  // ───────── Q&A bank ─────────
  const bankState = { filter: "all", search: "" };
  // Shuffle option order once per visit so the correct letter isn't predictable
  const orderCache = {};
  const bankOrder = (q) => orderCache[q.id] || (orderCache[q.id] = shuffle(q.o.map((_, i) => i)));
  function renderBank() {
    const f = bankState.filter;
    const s = bankState.search.toLowerCase();
    const list = QUESTIONS.filter((q) =>
      (f === "all" || q.cat === f || (f === "wrong" && S.wrong[q.id]) || (f === "unknown" && !S.known[q.id])) &&
      (!s || (q.q + " " + q.o.join(" ") + " " + q.e).toLowerCase().includes(s)));
    const chips = [["all", "All"], ["rules", "Rules"], ["signs", "Signs"], ["controls", "Controls"], ["unknown", "Not known yet"], ["wrong", `My mistakes (${Object.keys(S.wrong).filter((k) => byId[k]).length})`]];

    $("#bank").innerHTML = `
      <h1>📚 Questions &amp; Answers</h1>
      <p class="sub">Try to answer in your head first, then tap a question to reveal the answer.</p>
      <div class="row" style="margin-bottom:10px">${chips.map(([k, v]) => `<button class="chip ${f === k ? "active" : ""}" data-filter="${k}">${v}</button>`).join("")}</div>
      <div class="row" style="margin-bottom:16px">
        <input type="text" id="bankSearch" placeholder="Search e.g. 'speed', 'towing', 'alcohol'…" value="${bankState.search.replace(/"/g, "&quot;")}">
        <button class="btn ghost small" id="openAll">Show all answers</button><button class="btn ghost small" id="closeAll">Hide all</button>
      </div>
      <p class="note">${list.length} question${list.length === 1 ? "" : "s"}</p>
      <div id="bankList">${list.length ? list.map((q, n) => `
        <details class="qa ${S.known[q.id] ? "known" : ""}">
          <summary>${q.sign ? SIGNS[q.sign] : ""}<div style="flex:1"><div class="qnum">${n + 1}. <span class="tag ${q.cat}">${CAT[q.cat]}</span> ${S.known[q.id] ? '<span class="tag pass">✓ known</span>' : ""}</div>
            <div style="font-weight:600;margin-top:4px">${q.q}</div>
            <ul class="opts-list">${bankOrder(q).map((oi, i) => `<li>${L[i]}. ${q.o[oi]}</li>`).join("")}</ul></div><span class="chev">▼</span></summary>
          <div class="qa-body">
            <div class="ans">✅ ${L[bankOrder(q).indexOf(q.a)]}. ${q.o[q.a]}</div>
            <div class="exp">💡 ${q.e}</div>
            <label class="row" style="font-size:14px;cursor:pointer"><input type="checkbox" data-known="${q.id}" ${S.known[q.id] ? "checked" : ""}> I know this one</label>
          </div></details>`).join("") : `<div class="card empty">${f === "wrong" ? "🎉 No mistakes saved. Do some practice or a mock test!" : "No questions match."}</div>`}</div>`;

    $("#bank").querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => { bankState.filter = b.dataset.filter; renderBank(); }));
    const si = $("#bankSearch");
    si.addEventListener("input", () => { bankState.search = si.value; const pos = si.selectionStart; renderBank(); const n = $("#bankSearch"); n.focus(); n.setSelectionRange(pos, pos); });
    $("#openAll").addEventListener("click", () => $("#bank").querySelectorAll("details").forEach((d) => (d.open = true)));
    $("#closeAll").addEventListener("click", () => $("#bank").querySelectorAll("details").forEach((d) => (d.open = false)));
    $("#bank").querySelectorAll("[data-known]").forEach((cb) => cb.addEventListener("change", () => {
      if (cb.checked) S.known[cb.dataset.known] = 1; else delete S.known[cb.dataset.known];
      save();
      const det = cb.closest("details"); det.classList.toggle("known", cb.checked);
    }));
  }

  // ───────── Shared question rendering ─────────
  const prep = (q) => ({ q, opts: shuffle(q.o.map((t, i) => ({ t, ok: i === q.a }))) });
  function questionHtml(item, opts = {}) {
    const { q } = item;
    return `${q.sign ? `<div class="sign-wrap">${SIGNS[q.sign]}</div>` : ""}
      <div class="quiz-q">${q.q}</div>
      ${item.opts.map((o, i) => {
        let cls = "";
        if (opts.reveal) { if (o.ok) cls = "correct"; else if (i === opts.chosen) cls = "wrong"; }
        else if (i === opts.chosen) cls = "selected";
        return `<button class="opt ${cls}" data-opt="${i}" ${opts.reveal ? "disabled" : ""}><span class="letter">${L[i]}</span>${o.t}</button>`;
      }).join("")}`;
  }
  const markResult = (q, ok) => { if (ok) delete S.wrong[q.id]; else S.wrong[q.id] = 1; };

  // ───────── Practice ─────────
  let practice = null, practiceCat = "all";
  function renderPractice() {
    const el = $("#practice");
    if (!practice) {
      const counts = { all: QUESTIONS.length, rules: 0, signs: 0, controls: 0, wrong: Object.keys(S.wrong).filter((k) => byId[k]).length };
      QUESTIONS.forEach((q) => counts[q.cat]++);
      el.innerHTML = `
        <h1>✏️ Practice mode</h1>
        <p class="sub">Instant feedback after every question, with an explanation.</p>
        <div class="card"><h3>1. Choose a topic</h3><div class="row">
          ${[["all", "Everything"], ["rules", "Rules of the Road"], ["signs", "Signs & Markings"], ["controls", "Vehicle Controls"], ["wrong", "My mistakes"]]
            .map(([k, v]) => `<button class="chip ${practiceCat === k ? "active" : ""}" data-pcat="${k}">${v} (${counts[k]})</button>`).join("")}</div>
          <h3 style="margin-top:18px">2. How many questions?</h3><div class="row">
          ${[10, 20, 30].map((n) => `<button class="btn ghost" data-pn="${n}">${n}</button>`).join("")}<button class="btn" data-pn="999">All</button></div></div>`;
      el.querySelectorAll("[data-pcat]").forEach((b) => b.addEventListener("click", () => { practiceCat = b.dataset.pcat; renderPractice(); }));
      el.querySelectorAll("[data-pn]").forEach((b) => b.addEventListener("click", () => {
        const pool = QUESTIONS.filter((q) => practiceCat === "all" || q.cat === practiceCat || (practiceCat === "wrong" && S.wrong[q.id]));
        if (!pool.length) { alert("No questions in this topic yet – great job!"); return; }
        practice = { items: shuffle(pool).slice(0, +b.dataset.pn).map(prep), i: 0, score: 0, chosen: null, missed: [] };
        renderPractice();
      }));
      return;
    }
    const p = practice;
    if (p.i >= p.items.length) {
      const pct = Math.round((p.score / p.items.length) * 100);
      el.innerHTML = `<h1>${pct >= 85 ? "🎉 Excellent!" : pct >= 70 ? "👍 Getting there" : "💪 Keep going"}</h1>
        <div class="card stat"><div class="num">${p.score}/${p.items.length} · ${pct}%</div><div class="lbl">${pct >= 85 ? "You're at test-ready level for this topic." : "Aim for 85%+ – review the ones you missed below."}</div></div>
        ${p.missed.length ? `<h2>Questions you missed</h2>${p.missed.map((q) => `<div class="card"><div style="font-weight:600">${q.q}</div><div class="ans" style="color:var(--green);margin-top:6px">✅ ${q.o[q.a]}</div><div class="note">💡 ${q.e}</div></div>`).join("")}` : ""}
        <div class="row"><button class="btn" id="again">Practice again</button><button class="btn ghost" data-act="bank:wrong">Review all mistakes</button></div>`;
      $("#again").addEventListener("click", () => { practice = null; renderPractice(); });
      return;
    }
    const item = p.items[p.i];
    const answered = p.chosen !== null;
    const ok = answered && item.opts[p.chosen].ok;
    el.innerHTML = `
      <div class="row" style="margin-bottom:10px"><span class="tag ${item.q.cat}">${CAT[item.q.cat]}</span><span class="spacer"></span>
        <span class="note">Question ${p.i + 1} of ${p.items.length} · Score ${p.score}</span><button class="btn ghost small" id="quitP">Quit</button></div>
      <div class="progress" style="margin-bottom:16px"><div style="width:${(p.i / p.items.length) * 100}%"></div></div>
      <div class="card">${questionHtml(item, { chosen: p.chosen, reveal: answered })}
        ${answered ? `<div class="feedback ${ok ? "ok" : "bad"}"><b>${ok ? "✅ Correct!" : "❌ Not quite."}</b> ${item.q.e}</div>
        <button class="btn" id="nextP">${p.i + 1 < p.items.length ? "Next question →" : "See results"}</button>` : ""}</div>`;
    el.querySelectorAll("[data-opt]").forEach((b) => b.addEventListener("click", () => {
      if (p.chosen !== null) return;
      p.chosen = +b.dataset.opt;
      const good = item.opts[p.chosen].ok;
      if (good) p.score++; else p.missed.push(item.q);
      markResult(item.q, good); save(); renderPractice();
    }));
    if (answered) $("#nextP").addEventListener("click", () => { p.i++; p.chosen = null; renderPractice(); });
    $("#quitP").addEventListener("click", () => { practice = null; renderPractice(); });
  }

  // ───────── Mock test ─────────
  let mock = null, timer = null;
  function startMock() {
    const pick = (cat, n) => shuffle(QUESTIONS.filter((q) => q.cat === cat)).slice(0, n);
    const items = [...pick("controls", FORMAT.controls[0]), ...pick("signs", FORMAT.signs[0]), ...pick("rules", FORMAT.rules[0])].map(prep);
    mock = { items, answers: Array(items.length).fill(null), i: 0, end: Date.now() + MOCK_MINUTES * 60000, done: false };
    clearInterval(timer);
    timer = setInterval(tick, 1000);
    renderMock();
  }
  function tick() {
    if (!mock || mock.done) { clearInterval(timer); return; }
    const left = Math.max(0, mock.end - Date.now());
    const t = $("#mockTimer");
    if (t) { t.textContent = `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}`; t.classList.toggle("low", left < 5 * 60000); }
    if (left <= 0) { alert("Time's up! Your test will now be marked."); finishMock(); }
  }
  function finishMock() {
    clearInterval(timer);
    mock.done = true;
    const res = {};
    Object.keys(FORMAT).forEach((c) => (res[c] = { got: 0, total: 0 }));
    mock.items.forEach((it, i) => {
      const ok = mock.answers[i] !== null && it.opts[mock.answers[i]].ok;
      res[it.q.cat].total++; if (ok) res[it.q.cat].got++;
      markResult(it.q, ok);
    });
    let passed = true;
    Object.keys(res).forEach((c) => { const need = Math.ceil((FORMAT[c][1] / FORMAT[c][0]) * res[c].total); res[c].need = need; res[c].pass = res[c].got >= need; if (!res[c].pass) passed = false; });
    const got = Object.values(res).reduce((s, r) => s + r.got, 0);
    mock.result = { res, passed, pct: Math.round((got / mock.items.length) * 100), got };
    S.history.push({ at: Date.now(), pct: mock.result.pct, passed });
    save();
    renderMock();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function renderMock() {
    const el = $("#mock");
    if (!mock) {
      el.innerHTML = `<h1>⏱️ Mock learner's test</h1>
        <p class="sub">Simulates the real test: ${FORMAT.controls[0] + FORMAT.signs[0] + FORMAT.rules[0]} questions in three sections, ${MOCK_MINUTES} minutes. No answers are shown until you submit.</p>
        <div class="card"><table>
          <tr><td>Section A – Vehicle Controls</td><td>${FORMAT.controls[1]} / ${FORMAT.controls[0]}</td></tr>
          <tr><td>Section B – Road Signs, Signals &amp; Markings</td><td>${FORMAT.signs[1]} / ${FORMAT.signs[0]}</td></tr>
          <tr><td>Section C – Rules of the Road</td><td>${FORMAT.rules[1]} / ${FORMAT.rules[0]}</td></tr>
        </table><p class="note">You must pass all three sections. Questions are drawn randomly, so every attempt is different.</p>
        <button class="btn" id="startMock">Start the test</button></div>`;
      $("#startMock").addEventListener("click", startMock);
      return;
    }
    if (mock.done) {
      const r = mock.result;
      el.innerHTML = `<h1>${r.passed ? "🎉 PASSED!" : "❌ Not yet – keep practising"}</h1>
        <div class="card stat ${r.passed ? "hero" : ""}"><div class="num">${r.got}/${mock.items.length} · ${r.pct}%</div>
          <div class="lbl" ${r.passed ? 'style="color:#dff"' : ""}>${r.passed ? "You'd pass the learner's test with this score. Keep it consistent!" : "You must pass every section. See where you lost marks below."}</div></div>
        <div class="card">${Object.entries(r.res).map(([c, x]) => `<div class="section-result"><span><b>${CAT[c]}</b><br><span class="note">Need ${x.need} of ${x.total}</span></span>
          <span>${x.got}/${x.total} &nbsp;<span class="tag ${x.pass ? "pass" : "fail"}">${x.pass ? "PASS" : "FAIL"}</span></span></div>`).join("")}</div>
        <h2>Review your wrong answers</h2>
        ${mock.items.map((it, i) => ({ it, i })).filter(({ it, i }) => mock.answers[i] === null || !it.opts[mock.answers[i]].ok).map(({ it, i }) =>
          `<div class="card"><div class="qnum">Q${i + 1} · <span class="tag ${it.q.cat}">${CAT[it.q.cat]}</span></div>
            ${questionHtml(it, { chosen: mock.answers[i], reveal: true })}<div class="note">💡 ${it.q.e}</div></div>`).join("") || `<div class="card empty">Perfect score – nothing to review! 🏆</div>`}
        <div class="row"><button class="btn" id="newMock">Take another mock test</button><button class="btn ghost" data-act="home">Back home</button></div>`;
      $("#newMock").addEventListener("click", startMock);
      return;
    }
    const m = mock, item = m.items[m.i];
    const answeredN = m.answers.filter((a) => a !== null).length;
    let grid = "", lastCat = "";
    m.items.forEach((it, i) => {
      if (it.q.cat !== lastCat) { grid += `<div class="sep">${CAT[it.q.cat]}</div>`; lastCat = it.q.cat; }
      grid += `<button class="${m.answers[i] !== null ? "answered" : ""} ${i === m.i ? "current" : ""}" data-jump="${i}">${i + 1}</button>`;
    });
    el.innerHTML = `
      <div class="row" style="margin-bottom:12px"><span class="tag ${item.q.cat}">${CAT[item.q.cat]}</span><span class="spacer"></span>
        <span class="note">${answeredN}/${m.items.length} answered</span><span class="timer" id="mockTimer">--:--</span></div>
      <div class="card"><div class="qnum">Question ${m.i + 1} of ${m.items.length}</div>${questionHtml(item, { chosen: m.answers[m.i] })}
        <div class="row" style="margin-top:6px"><button class="btn ghost" id="prevQ" ${m.i === 0 ? "disabled" : ""}>← Previous</button><span class="spacer"></span>
        ${m.i < m.items.length - 1 ? `<button class="btn" id="nextQ">Next →</button>` : ""}<button class="btn ${m.i === m.items.length - 1 ? "" : "ghost"}" id="submitMock">Submit test</button></div></div>
      <div class="card"><div class="qgrid">${grid}</div></div>
      <button class="btn ghost small" id="abandon">Abandon test</button>`;
    tick();
    el.querySelectorAll("[data-opt]").forEach((b) => b.addEventListener("click", () => {
      m.answers[m.i] = +b.dataset.opt;
      const cur = m.i;
      if (cur < m.items.length - 1) setTimeout(() => { if (mock === m && !m.done && m.i === cur) { m.i++; renderMock(); } }, 220);
      renderMock();
    }));
    el.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => { m.i = +b.dataset.jump; renderMock(); }));
    $("#prevQ").addEventListener("click", () => { m.i--; renderMock(); });
    if ($("#nextQ")) $("#nextQ").addEventListener("click", () => { m.i++; renderMock(); });
    $("#submitMock").addEventListener("click", () => {
      const left = m.items.length - m.answers.filter((a) => a !== null).length;
      if (confirm(left ? `You still have ${left} unanswered question(s). Submit anyway?` : "Submit your test for marking?")) finishMock();
    });
    $("#abandon").addEventListener("click", () => { if (confirm("Abandon this test? It won't be scored.")) { clearInterval(timer); mock = null; renderMock(); } });
  }

  // ───────── Key facts ─────────
  function renderFacts() {
    const sec = (title, rows) => `<div class="card"><h3>${title}</h3><table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table></div>`;
    $("#facts").innerHTML = `
      <h1>⭐ Key facts to memorise</h1>
      <p class="sub">The numbers and rules examiners love. Cover the right column and test yourself.</p>
      ${sec("🚗 Speed limits", [["Urban area (general)", "60 km/h"], ["Outside urban area (not freeway)", "100 km/h"], ["Freeway", "120 km/h"], ["Goods vehicle, GVM over 9 000 kg", "80 km/h"], ["Towing with a rope / chain", "30 km/h"], ["Two limits apply?", "Obey the LOWER"]])}
      ${sec("📏 Distances", [["Minimum following distance", "2 seconds"], ["Following distance – bad weather / night", "4+ seconds"], ["Headlights on when visibility is below", "150 m"], ["May use shoulder only if visibility is at least", "150 m"], ["Max gap between towing & towed vehicle", "3.5 m"], ["Park within … of the left edge", "450 mm"], ["Don't stop in front of a pedestrian crossing within", "9 m"], ["Minimum tyre tread depth", "1 mm"]])}
      ${sec("🍺 Alcohol", [["Ordinary driver – blood", "< 0.05 g / 100 ml"], ["Ordinary driver – breath", "< 0.24 mg / 1 000 ml"], ["Professional driver (PrDP) – blood", "< 0.02 g / 100 ml"], ["Professional driver – breath", "< 0.10 mg / 1 000 ml"]])}
      ${sec("🪪 Licences", [["Learner's licence valid for", "24 months"], ["Minimum age – learner's Code 3 (heavy / Code 10)", "18 years"], ["Learner must be accompanied by", "Licensed driver of that class, seated next to you"], ["Report an injury accident to police (if not at scene)", "Within 24 hours"]])}
      ${sec("🚦 Shapes & colours", [["Red octagon", "STOP"], ["Inverted triangle (red border)", "YIELD"], ["Red circle", "Prohibition / limit"], ["Blue circle", "Command (must do)"], ["Triangle, red border, point up", "Warning"], ["Yellow background", "Temporary (road works)"], ["Blue / green rectangle", "Information / guidance"]])}
      ${sec("🛣️ Road markings", [["Solid line on your side", "Do NOT cross"], ["Broken line", "May cross when safe"], ["Solid line across lane", "Stop line"], ["Broken line across lane", "Yield line"], ["Yellow edge line", "Edge of road; shoulder beyond"], ["Painted island / chevrons", "Do not drive on"]])}
      ${sec("🔁 Right of way", [["Four-way stop", "First to stop, first to go"], ["Traffic circle", "Yield to the right"], ["Robot not working", "Treat as 4-way stop"], ["Flashing red", "Treat as STOP sign"], ["Flashing amber", "Proceed with caution"], ["Steady amber", "Stop if you safely can"], ["Traffic officer vs robot", "Officer wins"]])}
      <p class="note">Laws can change – double-check anything you're unsure about against the official K53 manual or your licensing centre.</p>`;
  }

  // ───────── Boot ─────────
  renderHome();
})();
