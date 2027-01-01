/* 토익 데일리 · RC 문법과 Part 5 (서버 없음, 기록은 이 기기의 브라우저에만 저장) */
(function () {
  "use strict";

  /* ---------- 데이터 ---------- */
  const G = window.TG;
  const UNITS = G.units;
  const U = Object.fromEntries(UNITS.map(u => [u.id, u]));
  const RULE = Object.fromEntries(G.rules.map(r => [r.id, r]));
  const RULES_BY_U = {};
  G.rules.forEach(r => (RULES_BY_U[r.u] = RULES_BY_U[r.u] || []).push(r));
  const QS = (window.TP5 || []).filter(q => RULE[q[1]]).map(([id, rule, q, o, a, why]) => ({ type: "p5", id, rule, unit: RULE[rule].u, q, o, a, why, hard: id[0] === "h" }));
  const ES = (window.TERR || []).filter(e => RULE[e[1]]).map(([id, rule, s, fix, why]) => {
    const segs = []; let m; const re = /\{([^}]+)\}|\[([^\]]+)\]|([^{[]+)/g;
    while ((m = re.exec(s))) segs.push(m[1] ? { t: m[1], opt: true } : m[2] ? { t: m[2], opt: true, wrong: true } : { t: m[3] });
    return { type: "err", id, rule, unit: RULE[rule].u, segs, fix, why };
  });
  const P6 = Object.fromEntries((window.TP6 || []).map(p => [p.id, p]));
  const P6SETS = (window.TP6 || []).map(p => ({ id: p.id, items: p.qs.map(([o, a, why, kind], k) => ({ type: "p6", id: p.id + "-" + (k + 1), pid: p.id, k, unit: "p6", o, a, why, kind })) }));
  const P7 = Object.fromEntries((window.TP7 || []).map(s => [s.id, s]));
  const P7SETS = (window.TP7 || []).map(s => ({ id: s.id, kind: s.kind, hard: !!s.hard, items: s.qs.map(([q, o, a, why, cat], k) => ({ type: "p7", id: s.id + "-" + (k + 1), sid: s.id, k, unit: "p7", q, o, a, why, cat })) }));
  const PQ6 = P6SETS.flatMap(s => s.items), PQ7 = P7SETS.flatMap(s => s.items);
  const DG = (window.TDIAG || []).slice().sort((a, b) => (a.st || 0) - (b.st || 0)), DGI = Object.fromEntries(DG.map(d => [d.id, d]));
  const ITEM = Object.fromEntries(QS.concat(ES, PQ6, PQ7).map(x => [x.id, x]));
  const KEY = "toeic-daily-v2", OLDKEY = "toeic-daily-v1";
  const INT = [1, 3, 7, 16, 35, 90];
  const DEFAULT_WEAK = ["u01", "u05", "u06", "u10", "u11"];

  /* ---------- 저장 ---------- */
  function fresh() {
    return { v: 2, qa: {}, wrong: {}, day: {}, star: {}, traps: [], scores: [], g: { u: {}, d: null, r: {} },
      set: { theme: "system", exam: "", reason: true, lastBackup: "", len: 10, mode: "smart", kind: "all", fs: "m", timer: true } };
  }
  function merge(s) {
    const f = fresh();
    return Object.assign(f, s, { v: 2, set: Object.assign(f.set, s.set || {}), g: Object.assign(f.g, s.g || {}) });
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 2) return merge(s);
      const o = JSON.parse(localStorage.getItem(OLDKEY));
      if (o && o.v === 1) {
        const n = merge({ qa: o.qa || {}, day: o.day || {}, star: o.star || {}, traps: o.traps || [], scores: o.scores || [], set: { theme: (o.set || {}).theme || "system", reason: (o.set || {}).reason !== false } });
        Object.entries(o.wrong || {}).forEach(([id, w]) => { n.wrong[id] = { c: w.c || 1, k: 0, ts: w.ts || Date.now() }; });
        return n;
      }
    } catch (e) { /* 새로 시작 */ }
    return fresh();
  }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("기록을 저장하지 못했어요"); } }

  /* ---------- 도우미 ---------- */
  const $ = sel => document.querySelector(sel);
  const app = () => $("#app");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const ds = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => ds(new Date());
  const addDays = (s, n) => { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return ds(d); };
  const daysBetween = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const blank = s => esc(s).replace("___", '<span class="blank">　　</span>');
  const LT = ["A", "B", "C", "D"];
  function dayT() { const t = today(); return (S.day[t] = S.day[t] || { q: 0, ok: 0, gam: 0 }); }
  function streak() {
    let d = today(), n = 0;
    if (!(S.day[d] || {}).q) d = addDays(d, -1);
    while ((S.day[d] || {}).q) { n++; d = addDays(d, -1); }
    return n;
  }
  function dday() { return S.set.exam ? daysBetween(today(), S.set.exam) : null; }

  /* ---------- 단원 상태 ---------- */
  const ust = id => (S.g.u[id] = S.g.u[id] || { sess: 0, step: -1, due: "", rec: [] });
  function unitState(id) {
    const s = S.g.u[id];
    if (s && s.sess) return s.step >= 2 ? "good" : "learn";
    if (S.g.d && S.g.d[id] === 1) return "known";
    if (S.g.d && S.g.d[id] === 0) return "weak";
    return "new";
  }
  const STATE = { good: "익숙해요", learn: "연습 중", known: "진단: 알아요", weak: "진단: 연습 필요", new: "아직 안 함" };
  const isDue = id => { const s = S.g.u[id]; return !!(s && s.sess && s.due && s.due <= today()); };
  const dueUnits = () => UNITS.filter(u => isDue(u.id)).map(u => u.id);
  function unitAcc(id) {
    const qs = QS.filter(q => q.unit === id); let n = 0, ok = 0;
    qs.forEach(q => { const r = S.qa[q.id]; if (r) { n++; if (r.lastOk) ok++; } });
    return { total: qs.length, n, ok, acc: n ? pct(ok, n) : null };
  }
  function weakUnits() {
    const out = UNITS.filter(u => { const a = unitAcc(u.id); return (a.n >= 4 && a.acc < 70) || unitState(u.id) === "weak"; }).map(u => u.id);
    return out.length ? out : DEFAULT_WEAK;
  }
  const nextUnit = () => (UNITS.find(u => ["weak", "new"].includes(unitState(u.id)) && !(S.g.u[u.id] || {}).sess) || UNITS.find(u => unitState(u.id) !== "good") || UNITS[0]).id;
  function ruleAcc(r) { const a = S.g.r[r]; return a && a.length >= 3 ? a.filter(Boolean).length / a.length : null; }

  /* ---------- 아이콘과 콩이 (회색 햄스터) ---------- */
  const ic = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    quiz: '<path d="M9 11l2 2 4-4"/><rect x="4" y="4" width="16" height="16" rx="3"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    diag: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M9.8 9.8L6.4 6.4M14.2 9.8l3.4-3.4M9.8 14.2l-3.4 3.4M14.2 14.2l3.4 3.4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  const svg = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[name]}</svg>`;
  // 콩이는 어두운 화면에서도 색이 그대로입니다
  const H = { ink: "var(--h-ink)", edge: "var(--h-edge)", pt: "var(--h-point)", pa: "var(--h-paper)", fur: "var(--h-fur)", fur2: "var(--h-fur2)" };
  function hamster(mood, cls) {
    // 둥근 몸, 얇은 윤곽, 배 위에 모은 두 손. 보카 데일리 보리와 토익 데일리 콩이는 색만 달라요
    const E = H.edge, EY = H.ink, PT = H.pt, PA = H.pa, FUR = H.fur, FUR2 = H.fur2;
    const ln = `stroke="${E}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
    const eyes = {
      happy: `<ellipse cx="46" cy="64" rx="4.3" ry="5" fill="${EY}"/><ellipse cx="74" cy="64" rx="4.3" ry="5" fill="${EY}"/><circle cx="47.6" cy="62" r="1.6" fill="#fff"/><circle cx="75.6" cy="62" r="1.6" fill="#fff"/>`,
      cheer: `<path d="M41 65q5-7 10 0M69 65q5-7 10 0" stroke="${EY}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
      sleep: `<path d="M41 63q5 5 10 0M69 63q5 5 10 0" stroke="${EY}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
      sad: `<ellipse cx="46" cy="65" rx="4" ry="4.6" fill="${EY}"/><ellipse cx="74" cy="65" rx="4" ry="4.6" fill="${EY}"/><circle cx="47.4" cy="63.4" r="1.4" fill="#fff"/><circle cx="75.4" cy="63.4" r="1.4" fill="#fff"/><path d="M40 57.5l8-3M80 57.5l-8-3" ${ln}/>`
    }[mood];
    const mouth = {
      happy: `<path d="M54 75q3 4 6 0q3 4 6 0" ${ln} fill="none"/>`,
      cheer: `<path d="M54 74q6 10 12 0z" fill="${PT}" ${ln}/>`,
      sleep: `<ellipse cx="60" cy="77" rx="2.4" ry="2" fill="${E}"/>`,
      sad: `<path d="M55 79q5-4 10 0" ${ln} fill="none"/>`
    }[mood];
    const deco = mood === "cheer"
      ? `<path d="M10 20l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="${PT}"/><path d="M108 14l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="${PT}"/>`
      : mood === "sleep" ? `<text x="96" y="24" font-size="15" font-family="Jua, sans-serif" fill="${E}">z</text><text x="106" y="13" font-size="11" font-family="Jua, sans-serif" fill="${E}">z</text>`
      : mood === "sad" ? `<path d="M86 69q3 5 0 8.5q-3-3.5 0-8.5z" fill="#fff" ${ln} stroke-width="1.6"/>` : "";
    return `<svg class="${cls || "mascot"}" viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="32" cy="36" rx="11" ry="10.5" fill="${FUR2}" ${ln}/><ellipse cx="32" cy="37" rx="5.5" ry="5" fill="${PT}" opacity=".45"/>
      <ellipse cx="88" cy="36" rx="11" ry="10.5" fill="${FUR2}" ${ln}/><ellipse cx="88" cy="37" rx="5.5" ry="5" fill="${PT}" opacity=".45"/>
      <ellipse cx="42" cy="110" rx="8.5" ry="5" fill="${FUR2}" ${ln}/><ellipse cx="78" cy="110" rx="8.5" ry="5" fill="${FUR2}" ${ln}/>
      <ellipse cx="60" cy="70" rx="44" ry="41" fill="${FUR}" ${ln}/>
      <path d="M60 60c19 0 32 11 32 26s-14 22-32 22-32-7-32-22 13-26 32-26z" fill="${PA}"/>
      <ellipse cx="32" cy="77" rx="7" ry="4.5" fill="${PT}" opacity=".35"/><ellipse cx="88" cy="77" rx="7" ry="4.5" fill="${PT}" opacity=".35"/>
      ${eyes}<ellipse cx="60" cy="71" rx="3" ry="2.2" fill="${PT}"/>${mouth}
      <ellipse cx="51" cy="94" rx="6" ry="5" fill="${FUR2}" ${ln}/><ellipse cx="69" cy="94" rx="6" ry="5" fill="${FUR2}" ${ln}/>
      ${deco}</svg>`;
  }
  // 작은 손그림: 해바라기씨(연속), 생각 풍선(감 정답), 쪽지(오답)
  const INK = "var(--edge)", PT = "var(--point)", PA = "var(--paper)";
  const art = {
    seed: `<path d="M24 6c8 6 11 18 7 28-2 5-5 8-7 8s-5-3-7-8C13 24 16 12 24 6z" fill="${INK}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 12v25M19.5 17q-1.5 9 1 18M28.5 17q1.5 9-1 18" stroke="${PA}" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="21" cy="15" rx="1.6" ry="3" fill="${PT}" opacity=".9"/>`,
    think: `<path d="M24 7c10 0 17 6 17 14s-7 14-17 14c-2 0-4 0-6-1l-7 4 2-7c-4-3-6-6-6-10 0-8 7-14 17-14z" fill="${PA}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M19.5 17.5q0-4.5 4.5-4.5t4.5 4q0 3-4.5 4.5v2.5" stroke="${PT}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="29" r="2" fill="${PT}"/><circle cx="8" cy="42" r="2.6" fill="${PA}" stroke="${INK}" stroke-width="2"/>`,
    memo: `<path d="M10 7h22l7 7v27H10z" fill="${PA}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 7v7h7" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 21l12 12M30 21L18 33" stroke="${PT}" stroke-width="3.4" stroke-linecap="round"/>`
  };
  // 도표 썸네일 (같은 선 굵기)
  const SO = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`, SF = "var(--soft)";
  Object.assign(art, {
    mind: `<path d="M24 24L10 11M24 24L38 11M24 24L10 37M24 24L38 37" ${SO} fill="none"/><circle cx="10" cy="11" r="5" fill="${PT}" ${SO}/><circle cx="38" cy="11" r="5" fill="${SF}" ${SO}/><circle cx="10" cy="37" r="5" fill="${SF}" ${SO}/><circle cx="38" cy="37" r="5" fill="${PT}" ${SO}/><circle cx="24" cy="24" r="8.5" fill="${PA}" ${SO}/><circle cx="24" cy="24" r="3" fill="${PT}"/>`,
    table: `<rect x="7" y="9" width="34" height="30" rx="5" fill="${PA}" ${SO}/><path d="M7 14a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v4H7z" fill="${PT}" ${SO}/><path d="M19 18v21M30 18v21M7 25.5h34M7 32.5h34" ${SO} fill="none"/><rect x="21" y="27.5" width="7" height="3" rx="1.2" fill="${PT}"/>`,
    flow: `<rect x="14" y="4" width="20" height="9" rx="4" fill="${PA}" ${SO}/><path d="M24 13v4" ${SO}/><path d="M24 17l8 6-8 6-8-6z" fill="${SF}" ${SO}/><path d="M16 23H10v9M32 23h6v9" ${SO} fill="none"/><rect x="4" y="33" width="13" height="9" rx="3.5" fill="${PT}" ${SO}/><rect x="31" y="33" width="13" height="9" rx="3.5" fill="${PA}" ${SO}/>`,
    cards: `<rect x="5" y="12" width="15" height="24" rx="4" fill="${SF}" ${SO}/><rect x="16.5" y="8" width="15" height="28" rx="4" fill="${PA}" ${SO}/><rect x="28" y="12" width="15" height="24" rx="4" fill="${PT}" ${SO}/><path d="M20 15h8M20 20h8M20 25h5" ${SO}/>`
  });
  const drawn = (name, cls = "art") => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true">${art[name]}</svg>`;
  // 픽셀 도장 (해바라기씨 모양 8×8)
  const PIX = ["...##...", "..#..#..", ".#.##.#.", ".#.##.#.", ".#.##.#.", ".#.##.#.", "..#..#..", "...##..."];
  const pixel = (cls = "pix") => `<svg class="${cls}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${PIX.map((row, y) =>
    [...row].map((ch, x) => ch === "#" ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : "").join("")).join("")}</svg>`;

  /* ---------- 공통 UI ---------- */
  let toastTimer;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 1900); }
  function sheet(html) { const sh = $("#sheet"); sh.innerHTML = `<div class="scrim" data-act="close-sheet"></div><div class="panel" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; sh.classList.add("open"); }
  function closeSheet() { const sh = $("#sheet"); sh.classList.remove("open"); sh.innerHTML = ""; }
  function nav(active) {
    const items = [["home", "홈", "home"], ["grammar", "문법", "book"], ["charts", "도표", "diag"], ["quiz", "문제", "quiz"], ["notes", "노트", "note"]];
    const wc = Object.keys(S.wrong).filter(id => ITEM[id]).length;
    return `<nav class="tabbar"><div class="rail-logo">${hamster("happy", "rail-ham")}</div>${items.map(([r, label, icon]) => `<a href="#${r}" class="${active === r ? "on" : ""}">${svg(icon)}<span>${label}</span>${r === "notes" && wc ? `<b class="badge">${wc > 99 ? "99+" : wc}</b>` : ""}</a>`).join("")}
      <button class="rail-gear" data-act="settings" aria-label="설정">${svg("gear")}<span>설정</span></button></nav>`;
  }
  function page(active, inner) { app().innerHTML = `<main class="page">${inner}</main>${nav(active)}`; window.scrollTo(0, 0); }
  const bar = p => `<div class="bar"><i style="width:${p}%"></i></div>`;
  function applyTheme() {
    const t = S.set.theme, root = document.documentElement;
    if (t === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t);
    root.setAttribute("data-fs", S.set.fs || "m");
  }

  /* ---------- 풀던 문제 저장 (이어 풀기) ---------- */
  const RUNKEY = "toeic-daily-run";
  function saveRun() {
    if (!RUN || RUN.kind === "diag" && RUN.saved) return;
    const last = RUN.res[RUN.res.length - 1], cur = RUN.items[RUN.i];
    const i = cur && last && last.id === cur.x.id ? RUN.i + 1 : RUN.i;
    if (i >= RUN.items.length) { clearRun(); return; }
    const d = { title: RUN.title, back: RUN.back, kind: RUN.kind, reason: RUN.reason, unit: RUN.unit, goal: RUN.goal,
      ids: RUN.items.map(x => x.x.id), orders: RUN.items.map(x => x.order), i, res: RUN.res, fills: RUN.fills, elapsed: Date.now() - RUN.start, ts: Date.now() };
    try { localStorage.setItem(RUNKEY, JSON.stringify(d)); } catch (e) { /* 저장 실패는 무시 */ }
  }
  function clearRun() { try { localStorage.removeItem(RUNKEY); } catch (e) { /* 무시 */ } }
  function savedRun() {
    try { const d = JSON.parse(localStorage.getItem(RUNKEY)); if (d && d.ids && d.ids.every(id => ITEM[id]) && d.i < d.ids.length) return d; } catch (e) { /* 무시 */ }
    return null;
  }
  function resumeRun() {
    const d = savedRun(); if (!d) { toast("이어 풀 문제가 없어요"); clearRun(); return; }
    RUN = { title: d.title, back: d.back, kind: d.kind, reason: d.reason, unit: d.unit, goal: d.goal,
      items: d.ids.map((id, k) => ({ x: ITEM[id], order: d.orders[k] })), i: d.i, res: d.res || [], fills: d.fills || {},
      stage: "answer", pick: null, start: Date.now() - (d.elapsed || 0), t0: Date.now() };
    if (location.hash === "#run") viewRun(); else location.hash = "#run";
  }
  const seg = (act, cur, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-act="${act}" data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}">${l}</button>`).join("")}</div>`;

  /* ---------- 홈 ---------- */
  function resumeCard() {
    const d = savedRun(); if (!d) return "";
    const mins = Math.round((Date.now() - d.ts) / 60000), when = mins < 60 ? `${mins}분 전` : mins < 1440 ? `${Math.round(mins / 60)}시간 전` : `${Math.round(mins / 1440)}일 전`;
    return `<section class="card resume"><div class="row-between"><div><b>풀던 문제가 있어요</b><p class="small muted" style="margin:2px 0 0">${esc(d.title)} · ${d.i} / ${d.ids.length} · ${when}</p></div></div>
      <div class="btns2"><button class="btn primary" data-act="resume">이어 풀기</button><button class="btn" data-act="discard">버리기</button></div></section>`;
  }
  function viewHome() {
    const dd = dday(), td = S.day[today()] || { q: 0, ok: 0, gam: 0 };
    const due = dueUnits(), nu = nextUnit(), st = streak();
    const wc = Object.keys(S.wrong).filter(id => ITEM[id]).length;
    const ddText = dd === null ? "" : dd > 0 ? `토익까지 D-${dd}` : dd === 0 ? "오늘은 시험 날!" : "시험이 끝났어요. 다음 시험일을 정해 주세요";
    let mood = "happy", msg = "오늘도 콩이랑 문법 한 판!";
    if (td.q >= 20) { mood = "cheer"; msg = "오늘 20문제 넘게 풀었어요!"; }
    else if (td.q) msg = "좋아요, 조금만 더 풀어요!";
    else if (st) msg = `연속 ${st}일째! 이어가요`;
    else if (Object.keys(S.qa).length) { mood = "sleep"; msg = "콩이를 깨워 주세요…"; }
    const week = [];
    for (let i = 6; i >= 0; i--) { const k = addDays(today(), -i), d = new Date(k + "T00:00:00"); week.push({ n: (S.day[k] || {}).q || 0, label: "일월화수목금토"[d.getDay()], today: i === 0 }); }
    const mx = Math.max(10, ...week.map(x => x.n));
    const weak = weakUnits().slice(0, 4);
    const nq = Object.keys(S.qa).length;
    const needBackup = nq >= 30 && daysBetween(S.set.lastBackup || Object.keys(S.day).sort()[0] || today(), today()) >= 14;
    page("home", `
      <header class="top"><h1>토익 데일리</h1><a class="iconbtn" href="#stats" aria-label="통계">${svg("chart")}</a><button class="iconbtn only-phone" data-act="settings" aria-label="설정">${svg("gear")}</button></header>
      <div class="home-grid"><div class="col">
      ${resumeCard()}
      <section class="card hero">
        <div class="hero-txt"><div class="bubble">${msg}</div>
        ${ddText ? `<div class="ddline">${ddText}</div>` : `<button class="ddline" data-act="settings" style="border:0;background:none;padding:0;cursor:pointer;text-decoration:underline">시험일 정하기</button>`}
        <div class="hero-num"><div><b>${td.q}</b><span>오늘 푼 문제</span></div><div><b>${td.q ? pct(td.ok, td.q) : 0}%</b><span>정답률</span></div></div></div>
        <button class="btn block primary" data-act="quick-smart">오늘의 Part 5 10문제</button>
        ${hamster(mood, "mascot bob")}
      </section>
      <div class="stats">
        <div class="stat">${drawn("seed")}<b>${st}</b><span>연속 학습일</span></div>
        <div class="stat">${drawn("think")}<b>${td.gam}</b><span>오늘 감 정답</span></div>
        <a class="stat" href="#notes">${drawn("memo")}<b>${wc}</b><span>오답 노트</span></a>
      </div>
      ${needBackup ? `<section class="card"><b>백업할 때가 됐어요</b><p class="small muted">기록은 이 기기에만 있어요. 2주에 한 번 파일로 저장해 두세요.</p><button class="btn block primary" data-act="export">백업 파일 저장</button></section>` : ""}
      <section class="card">
        <h2>최근 7일</h2>
        <div class="week">${week.map(x => `<div class="wk ${x.today ? "today" : ""}"><em>${x.n ? (x.n >= 20 ? pixel() : "") + x.n : ""}</em><div class="wkbar"><i style="height:${pct(x.n, mx)}%"></i></div><span>${x.label}</span></div>`).join("")}</div>
        <p class="tiny muted" style="margin-top:8px">푼 문제 수예요. 20문제 넘게 푼 날은 ${pixel("pix inl")} 도장!</p>
      </section>
      </div><div class="col">
      <section class="card">
        <h2>문법</h2>
        ${due.length ? `<p class="small">오늘 복습할 단원 <b>${due.length}개</b></p>${due.slice(0, 3).map(id => `<a class="btn block" href="#unit/${id}">${esc(U[id].t)} 복습</a>`).join("")}` : ""}
        <a class="btn block ${due.length ? "" : "primary"}" href="#unit/${nu}">다음 단원: ${esc(U[nu].t)}</a>
        ${S.g.d ? "" : `<button class="btn block" data-act="diag">진단 테스트 (22문제)로 약점 찾기</button>`}
      </section>
      <section class="card">
        <h2>집중할 단원</h2>
        <ul class="weaklist">${weak.map(id => { const a = unitAcc(id); return `<li><a href="#unit/${id}"><div class="row-between"><span>${esc(U[id].t)}</span><span class="small muted">${a.acc === null ? "아직 기록 없음" : a.acc + "%"}</span></div>${bar(a.acc || 0)}</a></li>`; }).join("")}</ul>
        <button class="btn block" data-act="quick-weak">약한 단원만 10문제</button>
      </section>
</div></div>`);
  }

  /* ---------- 문법 지도 ---------- */
  function viewGrammar() {
    const due = new Set(dueUnits());
    page("grammar", `
      <header class="top"><h1>문법</h1></header>
      <p class="small muted" style="margin:0 4px 6px">단원을 누르면 설명과 규칙이 나와요. 연습에서 80% 이상 맞히면 1, 3, 7, 16, 35일 뒤에 복습 알림이 와요.</p>
      ${S.g.d ? "" : `<button class="btn block primary" data-act="diag">진단 테스트로 시작하기 (22문제)</button>`}
      ${G.stages.map(([st, name]) => `<div class="stagehead">${st}단계 ${esc(name)} <i>${UNITS.filter(u => u.st === st).length}단원</i></div>
        <div class="umap">${UNITS.filter(u => u.st === st).map(u => { const s = unitState(u.id); return `<a class="utile" href="#unit/${u.id}"><span class="no">${u.id.slice(1)}</span><b>${esc(u.t)}</b><span class="tiny muted">${esc(u.d)}</span><span class="st ${due.has(u.id) ? "due" : s}">${due.has(u.id) ? "오늘 복습" : STATE[s]}</span></a>`; }).join("")}</div>`).join("")}
      ${S.g.d ? `<button class="btn block" data-act="diag" style="margin-top:16px">진단 테스트 다시 보기</button>` : ""}`);
  }

  function viewUnit(id) {
    const u = U[id]; if (!u) { location.hash = "#grammar"; return; }
    const rules = RULES_BY_U[id] || [], a = unitAcc(id), s = S.g.u[id];
    const [head, rows] = u.table;
    page("grammar", `
      <header class="top"><a class="iconbtn" href="#grammar" aria-label="뒤로">${svg("back")}</a><h1>${esc(u.t)}</h1><span style="width:42px"></span></header>
      <p class="muted" style="text-align:center;margin:0 0 12px">${u.st}단계 · ${esc(u.d)}</p>
      <section class="card">
        <div class="row-between small"><span>${STATE[unitState(id)]}${isDue(id) ? " · 오늘 복습" : ""}</span><span class="muted">${a.acc === null ? `문제 ${a.total}개` : `정답률 ${a.acc}% (${a.n}/${a.total}문제 풀이)`}</span></div>
        ${bar(a.acc || 0)}
        ${s && s.due ? `<p class="tiny muted">다음 복습: ${s.due}</p>` : ""}
        <div class="btns2"><button class="btn primary" data-act="unit-run" data-v="${id}">연습 10문제</button><button class="btn" data-act="unit-all" data-v="${id}">이 단원 Part 5</button></div>
      </section>
      <section class="card easy"><h2>쉽게 말하면</h2>${u.easy.map(p => `<p>${md(p)}</p>`).join("")}
        <table class="gtable"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></section>
      <div class="tip" style="margin-bottom:14px"><span class="lbl">토익에서는</span>${md(u.tip)}</div>
      ${(() => { const rel = DG.filter(d => d.units.includes(id)); return rel.length ? `<div class="drel"><span class="lbl">이 단원이 들어간 도표</span><div class="drel-row">${rel.map(d => `<a class="btn small" href="#chart/${d.id}">${drawn(d.th, "dth-s")}${esc(d.t)}</a>`).join("")}</div></div>` : ""; })()}
      <div class="rules">${rules.map((r, i) => { const ra = ruleAcc(r.id); return `<section class="card rule"><span class="lbl">규칙 ${i + 1}${ra === null ? "" : ` · 최근 ${Math.round(ra * 100)}%`}</span><h3>${esc(r.t)}</h3><p class="small">${esc(r.d)}</p>
        <div class="ex"><span class="lbl">예문</span>${esc(r.ex)}</div>
        <div class="trap"><span class="lbl">이렇게 틀려요</span><span class="bad">${esc(r.trap[0])}</span><br><span class="good">${esc(r.trap[1])}</span></div></section>`; }).join("")}</div>`);
  }

  /* ---------- 도표 ---------- */
  const mdl = s => md(s).replace(/\n/g, "<br>");
  function dgBlock(b) {
    if (b.type === "mind") {
      const rows = Math.ceil(b.br.length / 2);
      return `<div class="mind" style="--rows:${rows}"><div class="mind-c" style="grid-row:1 / span ${rows}"><div class="mind-n"><b>${mdl(b.c)}</b>${b.sub ? `<span class="tiny">${esc(b.sub)}</span>` : ""}</div></div>
        ${b.br.map((r, i) => `<div class="mind-b b${i % 4} ${i % 2 ? "r" : "l"}" style="grid-row:${Math.floor(i / 2) + 1}"><h3>${esc(r.t)}</h3><ul>${r.items.map(x => `<li>${md(x)}</li>`).join("")}</ul>${r.ex ? `<p class="mx">${md(r.ex)}</p>` : ""}</div>`).join("")}</div>`;
    }
    if (b.type === "flow") return `<div class="flow">${b.steps.map(s => `<div class="fstep"><div class="fq">${md(s.q)}</div><div class="fopts">${s.opts.map(([a, r]) => `<div class="fopt"><span class="fa">${md(a)}</span><span class="fr">${md(r)}</span></div>`).join("")}</div></div>${s.go ? `<div class="fgo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6"/></svg><span>${md(s.go)}</span></div>` : ""}`).join("")}${b.end ? `<div class="fend">${md(b.end)}</div>` : ""}</div>`;
    if (b.type === "table") return `<div class="tscroll"><table class="gtable dtable ${b.head.length > 3 ? "wide" : ""}"><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((c, i) => i === 0 && b.rh !== false ? `<th scope="row">${mdl(c)}</th>` : `<td>${mdl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    if (b.type === "cards") return `<div class="dcards">${b.items.map(c => `<div class="dcard"><h3>${esc(c.t)}</h3>${c.d ? `<p class="tiny muted">${esc(c.d)}</p>` : ""}<ul>${c.list.map(x => `<li>${md(x)}</li>`).join("")}</ul></div>`).join("")}</div>`;
    if (b.type === "links") return `<div class="drel-row">${b.ids.filter(i => DGI[i]).map(i => `<a class="btn small" href="#chart/${i}">${drawn(DGI[i].th, "dth-s")}${esc(DGI[i].t)}</a>`).join("")}</div>`;
    if (b.type === "note") return `<ul class="tips">${b.items.map(x => `<li>${md(x)}</li>`).join("")}</ul>`;
    return "";
  }
  const dtile = d => `<a class="dtile" href="#chart/${d.id}">${drawn(d.th, "dth")}<span><b>${esc(d.t)}</b><span class="tiny muted">${esc(d.d)}</span><span class="dnos">${d.units.filter(u => U[u]).map(u => `<i>${u.slice(1)}</i>`).join("")}</span></span></a>`;
  function viewCharts() {
    const first = DG.filter(d => !d.st);
    page("charts", `
      <header class="top"><h1>도표</h1></header>
      <p class="small muted" style="margin:0 4px 10px">여러 단원을 한 장으로 묶은 정리예요. 숫자는 연결된 문법 단원이에요. 단원을 공부한 날 그 도표를 한 번, Part 5를 틀리면 그 유형의 도표 순서대로 다시 풀어 보세요.</p>
      ${first.map(d => `<a class="card dstart" href="#chart/${d.id}">${drawn(d.th, "dth")}<span><span class="lbl">여기서 시작</span><b>${esc(d.t)}</b><span class="small muted">${esc(d.d)}</span></span>${svg("next")}</a>`).join("")}
      ${G.stages.map(([st, name]) => { const ds = DG.filter(d => d.st === st); return ds.length ? `<div class="stagehead">${st}단계 ${esc(name)} <i>${ds.length}개</i></div><div class="dmap">${ds.map(dtile).join("")}</div>` : ""; }).join("")}`);
  }
  function viewChart(id) {
    const d = DGI[id]; if (!d) { location.hash = "#grammar"; return; }
    const k = DG.indexOf(d), prev = DG[(k + DG.length - 1) % DG.length], nxt = DG[(k + 1) % DG.length];
    page("charts", `
      <header class="top"><a class="iconbtn" href="#charts" aria-label="뒤로">${svg("back")}</a><h1>${esc(d.t)}</h1><span style="width:42px"></span></header>
      <p class="muted" style="text-align:center;margin:0 0 12px">${esc(d.d)}</p>
      ${d.blocks.map(b => b.type === "note" ? `<div class="tip dnote"><span class="lbl">꼭 기억할 것</span>${dgBlock(b)}</div>` : `<section class="card dblock">${b.cap ? `<h2>${esc(b.cap)}</h2>` : ""}${dgBlock(b)}</section>`).join("")}
      <section class="card"><h2>관련 단원</h2><div class="dunits">${d.units.filter(u => U[u]).map(u => `<a class="dunit" href="#unit/${u}"><span class="no">${u.slice(1)}</span><b>${esc(U[u].t)}</b><span class="st ${unitState(u)}">${STATE[unitState(u)]}</span></a>`).join("")}</div></section>
      <div class="btns2"><a class="btn" href="#chart/${prev.id}">${svg("back")}${esc(prev.t)}</a><a class="btn" href="#chart/${nxt.id}">${esc(nxt.t)}${svg("next")}</a></div>`);
  }

  /* ---------- 문제 고르기 ---------- */
  function scoreQ(q, weakSet) {
    const r = S.qa[q.id], w = S.wrong[q.id];
    let s = Math.random();
    if (w) s += 3;
    if (!r) s += 1.5; else if (!r.lastOk) s += 2; else if (!r.sure) s += 0.8; else s -= 1;
    if (weakSet && weakSet.has(q.unit)) s += 1;
    const ra = ruleAcc(q.rule); if (ra !== null) s += (1 - ra) * 2;
    if (r && r.last === today()) s -= 3;
    return s;
  }
  function pickP5(mode, n, kind) {
    let pool = QS.filter(q => kind === "hard" ? q.hard : !q.hard && (kind === "voc" ? q.unit === "voc" : kind === "gram" ? q.unit !== "voc" : true));
    const weakSet = new Set(weakUnits());
    if (mode === "weak") pool = pool.filter(q => weakSet.has(q.unit));
    if (mode === "new") pool = pool.filter(q => !S.qa[q.id]);
    if (mode === "wrong") pool = pool.filter(q => S.wrong[q.id]);
    if (mode === "random") return shuffle(pool).slice(0, n);
    return pool.map(q => [scoreQ(q, weakSet), q]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
  }
  function pickUnit(id, nQ, nE) {
    const qs = QS.filter(q => q.unit === id).map(q => [scoreQ(q), q]).sort((a, b) => b[0] - a[0]).slice(0, nQ).map(x => x[1]);
    const es = shuffle(ES.filter(e => e.unit === id)).slice(0, nE);
    return shuffle(qs.concat(es));
  }

  /* ---------- 문제 풀이 ---------- */
  let RUN = null, timerId = null;
  const GOAL = { p5: 20, err: 20, p6: 30, p7: 60 };
  const isGram = it => (it.type === "p5" || it.type === "err") && it.unit !== "voc";
  function startRun(items, opts) {
    if (!items.length) { toast("풀 문제가 없어요"); return; }
    RUN = Object.assign({ title: "Part 5", back: "#quiz", kind: "p5", reason: S.set.reason, i: 0, stage: "answer", pick: null, res: [], fills: {}, t0: Date.now(), start: Date.now() }, opts || {});
    RUN.items = items.map(x => ({ x, order: x.type === "err" || x.cat === "문장 위치" ? [0, 1, 2, 3] : shuffle([0, 1, 2, 3]) }));
    RUN.goal = items.reduce((s, x) => s + GOAL[x.type], 0);
    saveRun();
    if (location.hash === "#run") viewRun(); else location.hash = "#run";
  }
  function play(make, opts) { startRun(make(), Object.assign({ remake: make }, opts)); }
  function tick() {
    clearInterval(timerId);
    timerId = setInterval(() => {
      const el = $("#timer"); if (!el || !RUN || !RUN.items[RUN.i]) { clearInterval(timerId); return; }
      const total = RUN.kind === "mock", s = Math.floor((Date.now() - (total ? RUN.start : RUN.t0)) / 1000);
      el.textContent = total ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : s + "초";
      el.classList.toggle("over", total ? s > RUN.goal : s > GOAL[RUN.items[RUN.i].x.type]);
    }, 500);
  }
  function reasonOpts(it) {
    const sib = (RULES_BY_U[it.unit] || []).filter(r => r.id !== it.rule);
    const other = G.rules.filter(r => r.u !== "voc" && r.u !== it.unit);
    const pick = shuffle(sib).slice(0, 2);
    while (pick.length < 2) pick.push(shuffle(other.filter(r => !pick.includes(r)))[0]);
    return shuffle([RULE[it.rule]].concat(pick));
  }
  const pre = s => esc(s).replace(/\n/g, "<br>");
  /* 지문의 영어 단어를 눌러 뜻을 볼 수 있게 감쌉니다 */
  const wrapW = s => String(s).replace(/[A-Za-z][A-Za-z'’-]*|[^A-Za-z]+/g, t => /^[A-Za-z]/.test(t) ? `<span class="w">${esc(t)}</span>` : esc(t)).replace(/\n/g, "<br>");
  function passageHtml(p, curK, fills) {
    const text = wrapW(p.text).replace(/\{(\d)\}/g, (_, d) => {
      const k = +d - 1, f = fills && fills[k];
      return `<span class="blank ${k === curK ? "cur" : ""}">${f ? esc(f) : `(${d})`}</span>`;
    });
    return `<section class="card passage"><span class="lbl">${esc(p.type)}</span>${p.head ? `<div class="phead">${pre(p.head)}</div>` : ""}<div class="ptext">${text}</div></section>`;
  }
  const docHtml = (set, d, i) => `<section class="card passage"><span class="lbl">${set.docs.length > 1 ? `지문 ${i + 1} · ` : ""}${esc(d.type)}</span>${d.head ? `<div class="phead">${pre(d.head)}</div>` : ""}<div class="ptext">${wrapW(d.body)}</div></section>`;
  function docsHtml(set) { return set.docs.map((d, i) => docHtml(set, d, i)).join(""); }
  /* 아이패드처럼 넓은 화면에서는 지문과 문제를 나란히 보여줘요 */
  const WIDE = window.matchMedia ? window.matchMedia("(min-width: 768px)") : { matches: false };
  function viewRun() {
    if (!RUN) { location.hash = "#quiz"; return; }
    const wide = WIDE.matches;
    if (RUN.i >= RUN.items.length) return viewResult();
    const cur = RUN.items[RUN.i], it = cur.x, n = RUN.items.length;
    const group = it.pid || it.sid || it.id;
    const newGroup = RUN.lastGroup !== group; RUN.lastGroup = group;
    if (newGroup) RUN.view = "d0"; else if (RUN.lastI !== RUN.i) RUN.view = "q";
    RUN.lastI = RUN.i;
    const showTimer = S.set.timer !== false || RUN.kind === "mock";
    const head = `<header class="top"><button class="iconbtn" data-act="quit" aria-label="그만하기">${svg("x")}</button>
      <div class="prog">${bar(pct(RUN.i, n))}<span class="tiny muted">${RUN.i + 1} / ${n}</span></div><span class="timer" id="timer" ${showTimer ? "" : 'style="visibility:hidden"'}>0초</span></header>`;
    const wtag = RUN.stage === "answer" && S.wrong[it.id] ? ' <i class="tag bad">오답 노트</i>' : "";
    const showAns = RUN.stage === "reveal";
    const optsHtml = (labels, act) => `<div class="opts">${cur.order.map((oi, k) => {
      let cls = ""; if (RUN.pick !== null) { if (showAns && oi === it.a) cls = "correct"; else if (showAns && oi === RUN.pick) cls = "wrong"; else if (oi === RUN.pick) cls = "picked"; }
      return `<button class="opt ${cls}" data-act="${act}" data-v="${oi}" ${RUN.stage !== "answer" ? "disabled" : ""}><span class="lt">${LT[k]}</span><span>${esc(labels[oi])}</span></button>`; }).join("")}</div>`;
    let body = "", left = "";
    if (it.type === "p5") {
      body = `<section class="card"><p class="qtag">${it.unit === "voc" ? "Part 5 · 어휘" : "Part 5 · " + esc(U[it.unit].t)}${wtag}</p><div class="qtext">${blank(it.q)}</div></section>${optsHtml(it.o, "pick")}`;
      if (RUN.stage === "reason") {
        RUN.ropts = RUN.ropts || reasonOpts(it);
        body += `<section class="card reason pop"><h3>왜 그 답일까요?</h3><p class="tiny muted">감으로 고른 정답을 걸러내는 단계예요.</p>${RUN.ropts.map(r => `<button class="opt" data-act="reason" data-v="${r.id}">${esc(r.t)}</button>`).join("")}<button class="opt dim" data-act="reason" data-v="">모르겠어요</button></section>`;
      }
    } else if (it.type === "err") {
      let k = 0;
      body = `<section class="card"><p class="qtag">오류 찾기 · ${esc(U[it.unit].t)}${wtag}</p><p class="small muted">밑줄 친 네 곳 중 틀린 곳을 고르세요.</p><div class="errline">${it.segs.map((s, si) => {
        if (!s.opt) return esc(s.t);
        const L = LT[k++]; let cls = "";
        if (RUN.pick !== null) { if (showAns && s.wrong) cls = "correct"; else if (showAns && si === RUN.pick) cls = "wrong"; }
        return `<button class="seg-u ${cls}" data-act="epick" data-v="${si}" ${RUN.stage !== "answer" ? "disabled" : ""}>${esc(s.t)}<span class="lt">${L}</span></button>`; }).join("")}</div></section>`;
    } else if (it.type === "p6") {
      const p = P6[it.pid], fills = RUN.fills[it.pid] || {};
      left = passageHtml(p, it.k, fills);
      body = `<section class="card qcard" id="qcard"><p class="qtag">Part 6 · 빈칸 (${it.k + 1}) · ${esc(it.kind)}${wtag}</p><div class="qtext">${it.kind === "문장" ? "빈칸에 들어갈 가장 알맞은 문장을 고르세요." : "빈칸에 들어갈 가장 알맞은 말을 고르세요."}</div></section>${optsHtml(it.o, "pick")}`;
    } else {
      const set = P7[it.sid], nq = set.qs.length;
      const qHtml = `<section class="card qcard" id="qcard"><p class="qtag">Part 7 · ${set.kind === "single" ? "단일 지문" : set.kind === "double" ? "이중 지문" : "삼중 지문"} · ${it.k + 1}/${nq} · ${esc(it.cat)}${wtag}</p><div class="qtext">${pre(it.q)}</div></section>${optsHtml(it.o, "pick")}`;
      if (wide || set.docs.length === 1) { left = docsHtml(set); body = qHtml; }
      else {
        const v = RUN.view || "d0";
        const tabs = `<div class="ptabs">${set.docs.map((d, i) => `<button data-act="pview" data-v="d${i}" class="${v === "d" + i ? "on" : ""}">지문 ${i + 1}<small>${esc(d.type)}</small></button>`).join("")}<button data-act="pview" data-v="q" class="q ${v === "q" ? "on" : ""}">문제<small>${it.k + 1} / ${nq}</small></button></div>`;
        body = tabs + (v === "q" ? qHtml : docHtml(set, set.docs[+v.slice(1)], +v.slice(1)) + `<button class="btn block primary" data-act="pview" data-v="${+v.slice(1) + 1 < set.docs.length ? "d" + (+v.slice(1) + 1) : "q"}">${+v.slice(1) + 1 < set.docs.length ? `다음 지문 (지문 ${+v.slice(1) + 2})` : "문제 보기"}</button>`);
      }
    }
    if (showAns && !(it.type === "p7" && !wide && P7[it.sid].docs.length > 1 && RUN.view !== "q")) {
      const r = RUN.res[RUN.res.length - 1], rule = RULE[it.rule];
      const vcls = !r.ok ? "v-bad" : r.gam ? "v-gam" : "v-good";
      const vt = !r.ok ? svg("x") + " 아쉬워요" : r.gam ? drawn("think", "art inline") + " 감 정답: 답은 맞았지만 이유가 달라요" : svg("check") + " 정답!";
      body += `<section class="card verdict pop ${vcls}"><div class="vh">${vt}</div>
        ${it.type === "err" ? `<p class="small">고친 말: <b class="good">${esc(it.fix)}</b></p>` : ""}
        <p class="small">${esc(it.why)}</p>
        ${rule && isGram(it) ? `<div class="ex"><span class="lbl">규칙</span>${esc(rule.t)}</div>` : ""}
        <div class="row-between" style="margin-top:8px">${it.type === "p5" || it.type === "err" ? `<button class="btn small" data-act="trap-add">함정 노트에 담기</button>` : "<span></span>"}
          <button class="iconbtn star ${S.star[it.id] ? "on" : ""}" data-act="star" data-v="${it.id}" aria-label="별표">${svg("star")}</button></div></section>
        <button class="btn block primary" data-act="next">${RUN.i + 1 < n ? "다음 (Enter)" : "결과 보기"}</button>`;
    }
    const split = wide && left, oldDocs = $(".sdocs"), keep = !newGroup && oldDocs ? oldDocs.scrollTop : 0;
    app().innerHTML = `<main class="page run${split ? " wide" : ""}">${head}${split ? `<div class="split"><div class="sdocs">${left}</div><div class="sq">${body}</div></div>` : left + body}</main>`;
    if (split && keep) $(".sdocs").scrollTop = keep;
    if (newGroup || RUN.viewChanged) window.scrollTo(0, 0);
    else if (RUN.stage === "answer" && !split) { const q = $("#qcard"); if (q) q.scrollIntoView({ block: "center" }); }
    RUN.viewChanged = false;
    tick();
  }
  function record(it, ok, sure, ms) {
    const T = dayT(), r = S.qa[it.id] || { n: 0, ok: 0 };
    r.n++; if (ok) r.ok++; r.last = today(); r.lastOk = ok; r.sure = sure; r.ms = ms; S.qa[it.id] = r;
    T.q++; if (ok) T.ok++; if (ok && !sure) T.gam++;
    const pk = it.type === "err" ? "p5" : it.type; T[pk] = (T[pk] || 0) + 1;
    if (it.rule) { const rr = S.g.r[it.rule] = S.g.r[it.rule] || []; rr.push(ok && sure ? 1 : 0); if (rr.length > 10) rr.shift(); }
    if (!ok || !sure) { const w = S.wrong[it.id] || { c: 0, k: 0 }; w.c++; w.k = 0; w.ts = Date.now(); S.wrong[it.id] = w; }
    else if (S.wrong[it.id] && ++S.wrong[it.id].k >= 2) delete S.wrong[it.id];
    RUN.res.push({ id: it.id, ok, gam: ok && !sure, ms });
    if (it.type === "p6") { (RUN.fills[it.pid] = RUN.fills[it.pid] || {})[it.k] = it.kind === "문장" ? "(문장)" : it.o[it.a]; }
    save(); saveRun();
  }
  function onPick(v) {
    if (!RUN || RUN.stage !== "answer") return;
    const it = RUN.items[RUN.i].x, ms = Date.now() - RUN.t0;
    RUN.pick = v; RUN.ms = ms; RUN.fills = RUN.fills || {};
    if (it.type === "err") { const ok = !!it.segs[v].wrong; record(it, ok, ok, ms); }
    else {
      const ok = v === it.a;
      if (it.type === "p5" && ok && RUN.reason && it.unit !== "voc" && RUN.kind !== "mock") { RUN.stage = "reason"; RUN.ropts = null; return viewRun(); }
      record(it, ok, ok, ms);
    }
    if (RUN.kind === "mock") return next();
    RUN.stage = "reveal"; viewRun();
  }
  function onReason(rid) {
    const it = RUN.items[RUN.i].x; record(it, true, rid === it.rule, RUN.ms);
    RUN.stage = "reveal"; viewRun();
  }
  function next() { RUN.i++; RUN.stage = "answer"; RUN.pick = null; RUN.ropts = null; RUN.t0 = Date.now(); viewRun(); }
  function viewResult() {
    clearInterval(timerId); clearRun();
    if (RUN.unit && !RUN.saved) { const T = dayT(); T.unit = (T.unit || 0) + 1; }
    const n = RUN.res.length, ok = RUN.res.filter(r => r.ok).length, gam = RUN.res.filter(r => r.gam).length;
    const avg = n ? Math.round(RUN.res.reduce((s, r) => s + r.ms, 0) / n / 1000) : 0, p = pct(ok, n);
    let unitMsg = "";
    if (RUN.unit && !RUN.saved) {
      const s = ust(RUN.unit), acc = n ? (ok - gam) / n : 0;
      s.sess++; s.rec.push(Math.round(acc * 100)); if (s.rec.length > 8) s.rec.shift();
      if (acc >= 0.8) { s.step = Math.min(s.step + 1, INT.length - 1); s.due = addDays(today(), INT[s.step]); RUN.unitMsg = `확실히 맞힌 비율 ${Math.round(acc * 100)}%. 통과예요! ${INT[s.step]}일 뒤에 복습해요.`; }
      else { s.step = Math.max(s.step - 1, -1); s.due = addDays(today(), 1); RUN.unitMsg = `확실히 맞힌 비율 ${Math.round(acc * 100)}%. 내일 한 번 더 연습해요.`; }
      RUN.saved = true; save();
    }
    unitMsg = RUN.unitMsg || "";
    if (RUN.kind === "diag" && !RUN.saved) {
      S.g.d = {}; RUN.res.forEach(r => { S.g.d[ITEM[r.id].unit] = r.ok ? 1 : 0; }); RUN.saved = true; save();
    }
    const parts = {}; RUN.res.forEach(r => { const t = ITEM[r.id].type, k = t === "err" ? "p5" : t; (parts[k] = parts[k] || [0, 0])[1]++; if (r.ok) parts[k][0]++; });
    const partLine = Object.keys(parts).length > 1 ? `<p class="small">${Object.entries(parts).map(([k, v]) => `${{ p5: "Part 5", p6: "Part 6", p7: "Part 7" }[k]} ${v[0]}/${v[1]}`).join(" · ")}</p>` : "";
    const mins = Math.round((Date.now() - RUN.start) / 60000), goalMin = Math.round(RUN.goal / 60);
    const wrongs = RUN.res.filter(r => !r.ok || r.gam);
    const mood = p >= 90 ? "cheer" : p >= 60 ? "happy" : "sad";
    app().innerHTML = `<main class="page run">
      <header class="top"><h1>${esc(RUN.title)}</h1></header>
      <section class="card result pop">${hamster(mood, "mascot bob")}<div class="big-score">${ok}<span> / ${n}</span></div>
        <p class="muted">정답률 ${p}% · 평균 ${avg}초${RUN.kind === "mock" ? ` · 총 ${mins}분 (목표 ${goalMin}분)` : ""}${gam ? ` · 감 정답 ${gam}개` : ""}</p>
        ${partLine}${unitMsg ? `<p class="small">${unitMsg}</p>` : ""}
        ${RUN.kind === "diag" ? `<p class="small">진단 결과를 문법 지도에 표시했어요. 틀린 단원부터 연습하세요.</p>` : ""}
        ${RUN.kind === "mock" ? `<p class="small muted">목표 시간은 Part 5 20초, Part 6 30초, Part 7 60초(한 문제당)로 계산했어요.</p>` : ""}</section>
      ${wrongs.length ? `<section class="card"><h2>다시 볼 문제 ${wrongs.length}개</h2><ul class="qlist">${wrongs.map(r => `<li><button class="qitem" data-act="peek" data-v="${r.id}"><i class="tag ${r.ok ? "warn" : "bad"}">${r.ok ? "감" : "오답"}</i><span>${esc(itemText(ITEM[r.id]))}</span></button></li>`).join("")}</ul></section>` : ""}
      ${RUN.kind === "diag" ? `<a class="btn block primary" href="#grammar">문법 지도 보기</a>` : RUN.remake ? `<button class="btn block primary" data-act="again">같은 방식으로 한 번 더</button>` : ""}
      <button class="btn block" data-act="go" data-v="${RUN.back}">돌아가기</button></main>`;
    window.scrollTo(0, 0);
  }
  const itemText = it => it.type === "p5" ? it.q : it.type === "err" ? it.segs.map(s => s.t).join("")
    : it.type === "p6" ? `[Part 6 · ${P6[it.pid].type}] 빈칸 (${it.k + 1}) · ${P6[it.pid].head.split("\n").pop()}` : `[Part 7] ${it.q.split("\n")[0]}`;
  function peek(id) {
    const it = ITEM[id]; if (!it) return;
    const rule = RULE[it.rule];
    let main = "";
    if (it.type === "p5") main = `<div class="qtext">${esc(it.q.replace("___", "[" + it.o[it.a] + "]"))}</div><p class="small muted">보기: ${it.o.map(esc).join(" / ")}</p>`;
    else if (it.type === "err") main = `<div class="qtext">${esc(itemText(it))}</div><p class="small">고친 말: <b class="good">${esc(it.fix)}</b></p>`;
    else if (it.type === "p6") { const p = P6[it.pid], f = {}; p.qs.forEach((q, k) => { f[k] = q[3] === "문장" ? q[0][q[1]] : q[0][q[1]]; }); main = passageHtml(p, it.k, f) + `<p class="small">빈칸 (${it.k + 1}) 정답: <b class="good">${esc(it.o[it.a])}</b></p>`; }
    else main = docsHtml(P7[it.sid]) + `<div class="qtext">${pre(it.q)}</div><p class="small">정답: <b class="good">${esc(it.o[it.a])}</b></p>`;
    sheet(`<p class="qtag">${it.type === "p6" ? "Part 6" : it.type === "p7" ? "Part 7" : it.unit === "voc" ? "어휘" : esc(U[it.unit].t)}</p>${main}
      <p class="small">${esc(it.why)}</p>${rule && isGram(it) ? `<div class="ex"><span class="lbl">규칙</span>${esc(rule.t)}<br><span class="small muted">${esc(rule.d)}</span></div><a class="btn block" href="#unit/${it.unit}">이 단원 설명 보기</a>` : ""}
      <button class="btn block" data-act="close-sheet">닫기</button>`);
  }
  /* 지문 고르기: 안 푼 문제와 틀린 문제가 많은 지문 먼저 */
  function pickSets(list, n, filter) {
    const sc = s => s.items.reduce((a, it) => a + (S.wrong[it.id] ? 2 : 0) + (S.qa[it.id] ? 0 : 1), 0) + Math.random() * 1.5;
    return list.filter(filter || (() => true)).map(s => [sc(s), s]).sort((a, b) => b[0] - a[0]).slice(0, n).flatMap(x => x[1].items);
  }

  /* ---------- 문제 탭 ---------- */
  function viewQuiz() {
    const s = S.set, wc = QS.filter(q => S.wrong[q.id]).length, seen = QS.filter(q => S.qa[q.id]).length;
    const modes = [["smart", "똑똑하게", "오답, 감 정답, 약한 규칙을 먼저"], ["weak", "약한 단원만", weakUnits().map(id => U[id].t).slice(0, 3).join(", ") + " 등"], ["new", "안 푼 문제만", `${QS.length - seen}문제 남음`], ["wrong", "오답 노트만", `${wc}문제`], ["random", "무작위", "전체에서 골고루"]];
    page("quiz", `
      <header class="top"><h1>문제</h1></header>
      <div class="qgrid"><section class="card">
        <div class="row-between"><h2 style="margin:0">Part 5 · 단문 빈칸</h2><span class="small muted">${seen} / ${QS.length} 풀이</span></div>
        ${bar(pct(seen, QS.length))}
        <div class="field" style="margin-top:12px">범위 ${seg("kind", s.kind, [["all", "전체"], ["gram", "문법"], ["voc", "어휘"], ["hard", "고난도"]])}</div>
        <div class="modes">${modes.map(([v, t, d]) => `<button class="mode ${s.mode === v ? "on" : ""}" data-act="mode" data-v="${v}"><b>${t}</b><span>${esc(d)}</span></button>`).join("")}</div>
        <div class="field" style="margin-top:12px">문제 수 ${seg("len", s.len, [[10, 10], [20, 20], [30, 30]])}</div>
        <button class="btn block primary" data-act="start-p5">시작</button>
        <p class="tiny muted">문법 문제는 답을 맞히면 "왜 그 답인지"도 고르게 돼요. 설정에서 끌 수 있어요.</p>
      </section>
      <section class="card">
        <h2>미니 테스트</h2>
        <p class="small muted">Part 5 30문제를 실전처럼 풀어요. 이유 고르기 없이 바로 넘어가고, 전체 시간을 재요. 목표는 10분이에요.</p>
        <button class="btn block" data-act="mock">미니 테스트 시작</button>
      </section>
      <section class="card">
        <h2>오류 찾기</h2>
        <p class="small muted">문장에서 틀린 곳을 고르는 연습이에요. "It's makes" 같은 말하기 실수 잡기에도 좋아요. 지금 ${ES.length}문제.</p>
        <button class="btn block" data-act="err-run">오류 찾기 10문제</button>
      </section>
      <section class="card">
        <div class="row-between"><h2 style="margin:0">Part 6 · 장문 빈칸</h2><span class="small muted">${PQ6.filter(q => S.qa[q.id]).length} / ${PQ6.length} 풀이</span></div>
        ${bar(pct(PQ6.filter(q => S.qa[q.id]).length, PQ6.length))}
        <p class="small muted">지문 하나에 빈칸 4개(문법, 어휘, 접속어, 문장 넣기). 지문 ${P6SETS.length}개.</p>
        <div class="btns2"><button class="btn" data-act="p6" data-v="1">지문 1개</button><button class="btn" data-act="p6" data-v="3">지문 3개</button></div>
      </section>
      <section class="card">
        <div class="row-between"><h2 style="margin:0">Part 7 · 독해</h2><span class="small muted">${PQ7.filter(q => S.qa[q.id]).length} / ${PQ7.length} 풀이</span></div>
        ${bar(pct(PQ7.filter(q => S.qa[q.id]).length, PQ7.length))}
        <p class="small muted">단일 지문 ${P7SETS.filter(s => s.kind === "single").length}세트, 이중·삼중 지문 ${P7SETS.filter(s => s.kind !== "single").length}세트. 이중·삼중 지문은 두 글을 연결해야 풀리는 문제가 있어요.</p>
        <div class="btns2"><button class="btn" data-act="p7" data-v="single">단일 지문 2세트</button><button class="btn" data-act="p7" data-v="multi">이중·삼중 1세트</button></div>
        <button class="btn block" data-act="p7" data-v="hard">고난도 1세트 (긴 지문, 추론 중심)</button>
      </section>
      <section class="card">
        <h2>900 도전 테스트</h2>
        <p class="small muted">고난도 Part 5 20문제 + 고난도 Part 7 단일 1세트, 복수 1세트. 실제 900점대에서 갈리는 함정 문제만 모았어요. 고난도 Part 5 ${QS.filter(q => q.hard).length}문제, Part 7 ${P7SETS.filter(s => s.hard).length}세트.</p>
        <button class="btn block" data-act="hardtest">900 도전 시작</button>
      </section>
      <section class="card">
        <h2>RC 하프 테스트</h2>
        <p class="small muted">Part 5 15문제 + Part 6 지문 2개 + Part 7 단일 2세트, 이중·삼중 1세트. 실제 RC의 약 3분의 1 분량이고 목표 시간을 함께 보여줘요.</p>
        <button class="btn block primary" data-act="half">하프 테스트 시작</button>
      </section></div>`);
  }

  /* ---------- 노트 ---------- */
  function viewNotes(tab) {
    tab = ["wrong", "star", "trap", "score"].includes(tab) ? tab : "wrong";
    let inner = "";
    if (tab === "wrong" || tab === "star") {
      const ids = (tab === "wrong" ? Object.keys(S.wrong).filter(id => ITEM[id]).sort((a, b) => S.wrong[b].c - S.wrong[a].c || S.wrong[b].ts - S.wrong[a].ts) : Object.keys(S.star).filter(id => ITEM[id]));
      inner = ids.length ? `<p class="small muted">${tab === "wrong" ? "틀리거나 감으로 맞힌 문제예요. 두 번 연속 확실히 맞히면 빠져요." : "별표한 문제예요."}</p>
        <button class="btn block primary" data-act="note-run" data-v="${tab}">이 문제들 다시 풀기</button>
        <section class="card" style="margin-top:12px"><ul class="qlist">${ids.map(id => { const it = ITEM[id]; return `<li><button class="qitem" data-act="peek" data-v="${id}">${tab === "wrong" ? `<i class="tag bad">${S.wrong[id].c}회</i>` : ""}<span>${esc(itemText(it))}<br><span class="tiny muted">${it.unit === "voc" ? "어휘" : U[it.unit] ? esc(U[it.unit].t) : it.type === "p6" ? "Part 6" : "Part 7"}</span></span></button></li>`; }).join("")}</ul></section>`
        : `<div class="empty">${hamster(tab === "wrong" ? "cheer" : "sleep")}아직 문제가 없어요.</div>`;
    } else if (tab === "trap") {
      inner = `<p class="small muted">감으로 고르다 틀린 패턴을 모아요. 문제 화면에서 "함정 노트에 담기"를 누르거나 직접 적어요.</p>
        <form class="card form" data-form="trap"><label>틀린 말<input name="bad" placeholder="예: It's makes sense." required></label><label>바른 말<input name="good" placeholder="예: It makes sense." required></label><label>메모<input name="memo" placeholder="be동사와 일반동사 겹침"></label><button class="btn block primary">저장</button></form>
        ${S.traps.length ? `<section class="card"><ul class="scorelist">${S.traps.slice().reverse().map(t => `<li class="trap-item"><span class="bad">${esc(t.bad)}</span><br><span class="good">${esc(t.good)}</span>${t.memo ? `<br><span class="tiny muted">${esc(t.memo)}</span>` : ""}<button class="iconbtn del" data-act="trap-del" data-v="${t.id}" aria-label="삭제">${svg("trash")}</button></li>`).join("")}</ul></section>` : ""}`;
    } else {
      const sc = S.scores.slice().sort((a, b) => a.date < b.date ? -1 : 1);
      inner = `<p class="small muted">모의고사나 실제 시험 점수를 기록해요.</p>
        ${sc.length ? `<section class="card">${chart(sc)}</section>` : ""}
        <form class="card form" data-form="score"><div class="grid3"><label>날짜<input type="date" name="date" value="${today()}" required></label><label>LC<input type="number" name="lc" min="5" max="495" required></label><label>RC<input type="number" name="rc" min="5" max="495" required></label></div><label>메모<input name="memo" placeholder="예: ETS 모의고사 1회"></label><button class="btn block primary">저장</button></form>
        ${sc.length ? `<section class="card"><ul class="scorelist">${sc.slice().reverse().map(x => `<li><b>${x.lc + x.rc}</b> <span class="small muted">LC ${x.lc} · RC ${x.rc} · ${x.date}</span>${x.memo ? `<br><span class="tiny muted">${esc(x.memo)}</span>` : ""}<button class="iconbtn del" data-act="score-del" data-v="${x.id}" aria-label="삭제">${svg("trash")}</button></li>`).join("")}</ul></section>` : ""}`;
    }
    page("notes", `<header class="top"><h1>노트</h1></header>
      <div class="seg wide">${[["wrong", "오답"], ["star", "별표"], ["trap", "함정"], ["score", "점수"]].map(([v, l]) => `<button data-act="go" data-v="#notes/${v}" class="${tab === v ? "on" : ""}">${l}</button>`).join("")}</div>${inner}`);
  }
  function chart(sc) {
    const W = 320, H = 170, P = 24, R = 64, lo = 400, hi = 990;
    const x = i => P + (sc.length === 1 ? (W - P - R) / 2 : i * (W - P - R) / (sc.length - 1));
    const y = v => H - P - (Math.min(Math.max(v, lo), hi) - lo) / (hi - lo) * (H - 2 * P);
    const pts = sc.map((s, i) => [x(i), y(s.lc + s.rc), s]);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}">${[750, 900].map(g => `<line class="goal" x1="${P}" x2="${W - R + 8}" y1="${y(g)}" y2="${y(g)}"/><text class="gl" x="${W - R + 12}" y="${y(g) + 3}">${g === 750 ? "졸업 750" : "목표 900"}</text>`).join("")}
      <polyline class="ln" points="${pts.map(p => p[0] + "," + p[1]).join(" ")}"/>${pts.map(p => `<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="4"/><text class="pv" x="${p[0]}" y="${p[1] - 8}" text-anchor="middle">${p[2].lc + p[2].rc}</text><text class="px" x="${p[0]}" y="${H - 6}" text-anchor="middle">${p[2].date.slice(5)}</text>`).join("")}</svg>`;
  }

  /* ---------- 지문 단어 뜻 (단어장 데이터 사용) ---------- */
  let LEX = null, lookTimer;
  function buildLex() {
    LEX = {};
    const V = window.VD_DATA, X = window.VD_EXTRA || {};
    if (V) {
      const LV = { b: "기본", e: "800점", n: "900점" };
      Object.keys(V.words).forEach(lv => V.words[lv].forEach((list, di) => list.forEach(([en, ko]) => {
        const k = en.toLowerCase(); if (!/^[a-z][a-z'-]*$/.test(k) || LEX[k]) return;
        LEX[k] = { w: en, ko, src: `${LV[lv]} Day ${di + 1}` };
      })));
    }
    Object.entries(X).forEach(([base, [d]]) => (d || "").split("; ").forEach(p => {
      const t = p.split(" "), k = (t[0] || "").toLowerCase(); if (!k || LEX[k]) return;
      LEX[k] = { w: t[0], ko: t.slice(2).join(" "), src: `${base}의 파생어` };
    }));
  }
  function lookup(raw) {
    if (!LEX) buildLex();
    const w = raw.toLowerCase().replace(/[’']s$/, "").replace(/[’'-]+$/, "");
    const cands = [w, w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y"), w.replace(/ied$/, "y"), w.replace(/ed$/, ""), w.replace(/d$/, ""),
      w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/([a-z])\1(ed|ing)$/, "$1"), w.replace(/ly$/, ""), w.replace(/ily$/, "y"), w.replace(/er$/, ""), w.replace(/est$/, "")];
    const hit = cands.map(c => LEX[c]).find(Boolean);
    let el = $("#lookup");
    if (!el) { el = document.createElement("div"); el.id = "lookup"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = hit ? `<b>${esc(hit.w)}</b> ${esc(hit.ko)}<small>${esc(hit.src)}</small>` : `<b>${esc(raw)}</b> <span class="muted">단어장에 없는 단어예요</span>`;
    el.classList.add("show"); clearTimeout(lookTimer); lookTimer = setTimeout(() => el.classList.remove("show"), 3500);
  }

  /* ---------- 통계 ---------- */
  function viewStats() {
    const groups = [["Part 5 문법", QS.filter(q => q.unit !== "voc")], ["Part 5 어휘", QS.filter(q => q.unit === "voc")], ["오류 찾기", ES], ["Part 6", PQ6], ["Part 7", PQ7]];
    const goal = { "Part 5 문법": 20, "Part 5 어휘": 20, "오류 찾기": 20, "Part 6": 30, "Part 7": 60 };
    const summ = list => { let n = 0, ok = 0, ms = 0, mn = 0; list.forEach(q => { const r = S.qa[q.id]; if (r) { n++; if (r.lastOk) ok++; if (r.ms) { ms += r.ms; mn++; } } }); return { n, total: list.length, acc: n ? pct(ok, n) : null, sec: mn ? Math.round(ms / mn / 1000) : null }; };
    const byCat = (list, key) => { const m = {}; list.forEach(q => (m[q[key]] = m[q[key]] || []).push(q)); return Object.entries(m).map(([k, l]) => [k, summ(l)]).filter(([, s]) => s.n).sort((a, b) => a[1].acc - b[1].acc); };
    const units = UNITS.map(u => [u, unitAcc(u.id)]).filter(([, a]) => a.n >= 3).sort((a, b) => a[1].acc - b[1].acc).slice(0, 5);
    const days = []; for (let i = 13; i >= 0; i--) { const k = addDays(today(), -i); days.push({ k, n: (S.day[k] || {}).q || 0 }); }
    const mx = Math.max(10, ...days.map(d => d.n)), total = Object.keys(S.qa).length;
    const row = (label, s, g) => `<li><div class="row-between"><span>${esc(label)}</span><span class="small muted">${s.acc === null ? "기록 없음" : `${s.acc}% · ${s.n}/${s.total}${s.sec !== null ? ` · ${s.sec}초${g ? (s.sec > g ? ` <i class="tag bad">목표 ${g}초</i>` : ` <i class="tag lv-b">목표 안</i>`) : ""}` : ""}`}</span></div>${bar(s.acc || 0)}</li>`;
    page("home", `<header class="top"><a class="iconbtn" href="#home" aria-label="뒤로">${svg("back")}</a><h1>통계</h1><span style="width:42px"></span></header>
      ${total ? "" : `<div class="empty">${hamster("sleep")}아직 푼 문제가 없어요.</div>`}
      <section class="card"><h2>파트별 정답률과 문제당 시간</h2><ul class="statlist">${groups.map(([l, list]) => row(l, summ(list), goal[l])).join("")}</ul>
        <p class="tiny muted">정답률은 문제마다 가장 최근 결과로 계산해요. 시간은 문제 하나에 쓴 평균이에요.</p></section>
      ${byCat(PQ7, "cat").length ? `<section class="card"><h2>Part 7 유형별</h2><ul class="statlist">${byCat(PQ7, "cat").map(([k, s]) => row(k, s)).join("")}</ul></section>` : ""}
      ${byCat(PQ6, "kind").length ? `<section class="card"><h2>Part 6 유형별</h2><ul class="statlist">${byCat(PQ6, "kind").map(([k, s]) => row(k, s)).join("")}</ul></section>` : ""}
      ${units.length ? `<section class="card"><h2>약한 문법 단원</h2><ul class="statlist">${units.map(([u, a]) => `<li><a href="#unit/${u.id}"><div class="row-between"><span>${esc(u.t)}</span><span class="small muted">${a.acc}% · ${a.n}문제</span></div>${bar(a.acc)}</a></li>`).join("")}</ul></section>` : ""}
      <section class="card"><h2>최근 2주</h2><div class="week w14">${days.map(d => `<div class="wk ${d.k === today() ? "today" : ""}"><em>${d.n || ""}</em><div class="wkbar"><i style="height:${pct(d.n, mx)}%"></i></div><span>${d.k.slice(8)}</span></div>`).join("")}</div></section>`);
  }

  /* ---------- 설정 ---------- */
  let resetArm = false;
  function openSettings() {
    const s = S.set;
    sheet(`<h2>설정</h2>
      <div class="field">화면 ${seg("theme", s.theme, [["system", "시스템"], ["light", "밝게"], ["dark", "어둡게"]])}</div>
      <label class="field">시험일<input type="date" class="search" data-act="exam" value="${esc(s.exam)}" style="margin-top:6px"></label>
      <div class="field">글자 크기 ${seg("fs", s.fs || "m", [["s", "작게"], ["m", "보통"], ["l", "크게"]])}</div>
      <label class="switch"><input type="checkbox" data-act="reason-t" ${s.reason ? "checked" : ""}> 문법 문제는 정답 뒤에 이유도 고르기</label>
      <label class="switch"><input type="checkbox" data-act="timer-t" ${s.timer !== false ? "checked" : ""}> 연습할 때도 타이머 보이기 (테스트에서는 항상 보여요)</label>
      <section class="card" style="margin-top:14px"><b>백업</b><p class="small muted">기록은 이 기기의 브라우저에만 저장돼요.${s.lastBackup ? ` 마지막 백업 ${s.lastBackup}.` : ""}</p>
        <div class="btns2"><button class="btn" data-act="export">파일로 저장</button><button class="btn" data-act="import">파일 불러오기</button></div></section>
      <button class="btn block danger" data-act="reset">${resetArm ? "한 번 더 누르면 모든 기록이 지워져요" : "기록 초기화"}</button>
      <p class="tiny muted" style="text-align:center;margin-top:12px">문법 ${UNITS.length}단원 · 규칙 ${G.rules.length}개 · Part 5 ${QS.length}문제 · 오류 찾기 ${ES.length}문제<br>Part 6 지문 ${P6SETS.length}개(${PQ6.length}문제) · Part 7 ${P7SETS.length}세트(${PQ7.length}문제)<br>모든 문제는 이 앱을 위해 새로 쓴 것이에요.</p>`);
  }
  function exportData() {
    const name = "toeic-daily-backup-" + today() + ".json";
    const blob = new Blob([JSON.stringify({ app: "toeic-daily", v: 2, date: today(), data: S })], { type: "application/json" });
    const done = () => { S.set.lastBackup = today(); save(); toast("백업 파일을 만들었어요"); route(); };
    const file = typeof File === "function" ? new File([blob], name, { type: "application/json" }) : null;
    if (file && /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).then(done).catch(() => {}); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); done();
  }
  function importFile(f) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const j = JSON.parse(r.result), d = j && j.data;
        if (!d || d.v !== 2 || typeof d.qa !== "object") throw new Error("bad");
        if (!confirm(`${j.date || ""} 백업을 불러올까요? 지금 기록은 백업 내용으로 바뀌어요.`)) return;
        S = merge(d); save(); applyTheme(); closeSheet(); toast("백업을 불러왔어요"); route();
      } catch (e) { toast("토익 데일리 백업 파일이 아니에요"); }
    };
    r.readAsText(f);
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener("click", e => {
    const wd = e.target.closest(".ptext .w"); if (wd) { lookup(wd.textContent); return; }
    const el = e.target.closest("[data-act]"); if (!el) return;
    if ((el.tagName === "INPUT" && (el.type === "checkbox" || el.type === "date"))) return;
    const a = el.dataset.act, v = el.dataset.v;
    switch (a) {
      case "close-sheet": closeSheet(); break;
      case "go": closeSheet(); RUN = null; if (location.hash === v) route(); else location.hash = v; break;
      case "settings": resetArm = false; openSettings(); break;
      case "theme": S.set.theme = v; applyTheme(); save(); openSettings(); break;
      case "export": exportData(); break;
      case "import": $("#file-in").click(); break;
      case "reset": if (!resetArm) { resetArm = true; openSettings(); break; } resetArm = false; S = fresh(); save(); applyTheme(); closeSheet(); toast("기록을 초기화했어요"); location.hash = "#home"; route(); break;
      case "quick-smart": { const k = +v || 10; play(() => pickP5("smart", k, "all"), { title: "오늘의 Part 5", back: "#home" }); break; }
      case "resume": resumeRun(); break;
      case "discard": clearRun(); toast("풀던 문제를 지웠어요"); route(); break;
      case "pview": if (RUN) { RUN.view = v; RUN.viewChanged = true; viewRun(); } break;
      case "fs": S.set.fs = v; applyTheme(); save(); openSettings(); break;
      case "reload": location.reload(); break;
      case "quit-yes": closeSheet(); clearInterval(timerId); { const b = RUN ? RUN.back : "#home"; RUN = null; location.hash = b; } break;
      case "quick-weak": play(() => pickP5("weak", 10, "gram"), { title: "약한 단원 연습", back: "#home" }); break;
      case "diag": startRun(shuffle(UNITS.map(u => shuffle(QS.filter(q => q.unit === u.id && !q.hard))[0]).filter(Boolean)), { title: "진단 테스트", back: "#grammar", kind: "diag", reason: false }); break;
      case "unit-run": play(() => pickUnit(v, 8, 2), { title: U[v].t + " 연습", back: "#unit/" + v, kind: "unit", unit: v }); break;
      case "unit-all": play(() => shuffle(QS.filter(q => q.unit === v)).slice(0, 20), { title: U[v].t + " Part 5", back: "#unit/" + v }); break;
      case "kind": S.set.kind = v; save(); viewQuiz(); break;
      case "mode": S.set.mode = v; save(); viewQuiz(); break;
      case "len": S.set.len = +v; save(); viewQuiz(); break;
      case "start-p5": play(() => pickP5(S.set.mode, S.set.len, S.set.kind), { title: "Part 5", back: "#quiz" }); break;
      case "mock": play(() => shuffle(pickP5("random", 22, "gram").concat(pickP5("random", 8, "voc"))), { title: "미니 테스트", back: "#quiz", kind: "mock", reason: false }); break;
      case "p6": play(() => pickSets(P6SETS, +v), { title: "Part 6", back: "#quiz" }); break;
      case "p7": play(() => v === "hard" ? pickSets(P7SETS, 1, s => s.hard) : v === "half7" ? pickSets(P7SETS, 2, s => !s.hard && s.kind === "single").concat(pickSets(P7SETS, 1, s => !s.hard && s.kind !== "single")) : pickSets(P7SETS, v === "single" ? 2 : 1, s => !s.hard && (v === "single" ? s.kind === "single" : s.kind !== "single")), { title: "Part 7", back: location.hash === "#quiz" ? "#quiz" : "#home" }); break;
      case "half": play(() => shuffle(pickP5("random", 11, "gram").concat(pickP5("random", 4, "voc"))).concat(pickSets(P6SETS, 2), pickSets(P7SETS, 2, s => !s.hard && s.kind === "single"), pickSets(P7SETS, 1, s => !s.hard && s.kind !== "single")), { title: "RC 하프 테스트", back: "#quiz", kind: "mock", reason: false }); break;
      case "hardtest": play(() => shuffle(pickP5("random", 20, "hard")).concat(pickSets(P7SETS, 1, s => s.hard && s.kind === "single"), pickSets(P7SETS, 1, s => s.hard && s.kind !== "single")), { title: "900 도전 테스트", back: "#quiz", kind: "mock", reason: false }); break;
      case "err-run": play(() => ES.map(x => [scoreQ(x), x]).sort((p, q) => q[0] - p[0]).slice(0, 10).map(x => x[1]), { title: "오류 찾기", back: "#quiz" }); break;
      case "note-run": { const ids = v === "wrong" ? Object.keys(S.wrong) : Object.keys(S.star); startRun(shuffle(ids.filter(id => ITEM[id]).map(id => ITEM[id])).slice(0, 30), { title: v === "wrong" ? "오답 다시 풀기" : "별표 다시 풀기", back: "#notes/" + v }); break; }
      case "pick": onPick(+v); break;
      case "epick": onPick(+v); break;
      case "reason": onReason(v); break;
      case "next": next(); break;
      case "quit":
        if (!RUN || !RUN.res.length) { clearRun(); clearInterval(timerId); const b = RUN ? RUN.back : "#home"; RUN = null; location.hash = b; break; }
        sheet(`<h2>그만할까요?</h2><p class="small">지금까지 ${RUN.res.length}문제를 풀었어요. 진행 상황은 저장돼서 홈에서 이어 풀 수 있어요.</p>
          <div class="btns2"><button class="btn" data-act="quit-yes">그만하기</button><button class="btn primary" data-act="close-sheet">계속 풀기</button></div>`); break;
      case "again": if (RUN && RUN.remake) { const r = RUN; play(r.remake, { title: r.title, back: r.back, kind: r.kind, unit: r.unit, reason: r.reason }); } break;
      case "peek": peek(v); break;
      case "star": if (S.star[v]) delete S.star[v]; else S.star[v] = Date.now(); save(); el.classList.toggle("on", !!S.star[v]); break;
      case "trap-add": {
        const it = RUN.items[RUN.i].x;
        const good = it.type === "p5" ? it.q.replace("___", it.o[it.a]) : it.segs.map(s => s.wrong ? it.fix : s.t).join("");
        const bad = it.type === "p5" ? it.q.replace("___", it.o[RUN.pick]) : itemText(it);
        const gam = it.type === "p5" && RUN.pick === it.a;
        S.traps.push({ id: uid(), bad: gam ? "(감으로 맞힘) " + it.q : bad, good, memo: RULE[it.rule].t }); save(); toast("함정 노트에 담았어요"); break;
      }
      case "trap-del": S.traps = S.traps.filter(t => t.id !== v); save(); viewNotes("trap"); break;
      case "score-del": S.scores = S.scores.filter(t => t.id !== v); save(); viewNotes("score"); break;
    }
  });
  document.addEventListener("submit", e => {
    const f = e.target; e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries());
    if (f.dataset.form === "trap") { S.traps.push({ id: uid(), bad: d.bad.trim(), good: d.good.trim(), memo: (d.memo || "").trim() }); save(); toast("저장했어요"); viewNotes("trap"); }
    if (f.dataset.form === "score") { S.scores.push({ id: uid(), date: d.date, lc: +d.lc, rc: +d.rc, memo: (d.memo || "").trim() }); save(); toast("저장했어요"); viewNotes("score"); }
  });
  document.addEventListener("change", e => {
    const el = e.target;
    if (el.id === "file-in" && el.files[0]) { importFile(el.files[0]); el.value = ""; }
    else if (el.dataset.act === "reason-t") { S.set.reason = el.checked; save(); }
    else if (el.dataset.act === "timer-t") { S.set.timer = el.checked; save(); }
    else if (el.dataset.act === "exam") { S.set.exam = el.value; save(); route(); }
  });
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || location.hash !== "#run" || !RUN || e.target.tagName === "INPUT") return;
    if (RUN.stage === "answer" && "1234".includes(e.key) && e.key.length === 1) { const b = document.querySelectorAll('[data-act="pick"],[data-act="epick"]')[+e.key - 1]; if (b) b.click(); }
    else if (RUN.stage === "reason" && "1234".includes(e.key) && e.key.length === 1) { const b = document.querySelectorAll('[data-act="reason"]')[+e.key - 1]; if (b) b.click(); }
    else if (RUN.stage === "reveal" && e.key === "Enter") { e.preventDefault(); next(); }
  });

  /* ---------- 라우터 ---------- */
  function route() {
    const [r, a] = (location.hash.slice(1) || "home").split("/");
    if (r !== "run") clearInterval(timerId);
    switch (r) {
      case "grammar": viewGrammar(); break;
      case "unit": viewUnit(a); break;
      case "charts": viewCharts(); break;
      case "chart": viewChart(a); break;
      case "quiz": viewQuiz(); break;
      case "run": viewRun(); break;
      case "notes": viewNotes(a); break;
      case "stats": viewStats(); break;
      default: viewHome();
    }
  }
  /* ---------- 뒤로가기 (안드로이드): 홈에서 두 번 연속 누르면 앱이 닫혀요 ----------
     기록마다 번호(i)를 붙여 앞으로 간 건지 뒤로 간 건지 구분합니다.
     홈 위에는 '가드' 기록(g)을 하나 얹어 두고, 뒤로가기로 가드가 빠지면 안내만 띄워요.
     2초 안에 한 번 더 누르면 남은 기록이 없어 앱이 닫히고, 2초가 지나면 가드를 다시 얹습니다.
     다른 화면에서 홈으로 갈 때는 가드까지 기록을 되감아서, 홈에서 뒤로가기 두 번이면 늘 닫히게 해요. */
  const isHome = () => ((location.hash.slice(1) || "home").split("/")[0] || "home") === "home";
  let lastI = null, guardAt = -1, homeAt = -1, jumpTo = -1, rearm = null;
  function guard() {
    if (!isHome() || (history.state && history.state.g)) return;
    const i = (history.state && history.state.i != null ? history.state.i : -1) + 1;
    history.pushState({ i, g: 1 }, ""); lastI = guardAt = i; homeAt = i - 1;
  }
  // 0: 할 일 없음, 1: 화면 그리기 + 가드, 2: 화면만 그리기
  function sync() {
    const s = history.state;
    if (!s || s.i == null) {                       // 앞으로 이동해서 새로 생긴 기록
      const i = lastI == null ? 0 : lastI + 1;
      history.replaceState({ i }, ""); lastI = i;
      if (guardAt >= i) guardAt = -1;
      if (homeAt >= i) homeAt = -1;
      const to = guardAt >= 0 ? guardAt : homeAt;
      if (isHome() && to >= 0) { jumpTo = to; history.go(to - i); return 2; }   // 홈까지 되감기
      return 1;
    }
    if (s.i === lastI) return 0;                   // 같은 이동을 두 번 받은 경우 (popstate + hashchange)
    const back = lastI != null && s.i < lastI; lastI = s.i;
    if (jumpTo >= 0 && s.i === jumpTo) { jumpTo = -1; return 1; }     // 되감기가 끝났어요
    if (s.g) { guardAt = s.i; return 1; }
    if (back && isHome()) {                        // 가드를 지나 홈 맨 아래로 왔어요
      guardAt = -1; closeSheet(); toast("한 번 더 누르면 앱이 닫혀요");
      clearTimeout(rearm); rearm = setTimeout(guard, 2000);
      return 2;
    }
    return 1;
  }
  function onNav() { const r = sync(); if (!r) return; closeSheet(); route(); if (r === 1) guard(); }
  window.addEventListener("popstate", onNav);
  window.addEventListener("hashchange", onNav);
  // 화면 폭이 바뀌면(아이패드 회전, 분할 화면) 풀이 화면을 다시 그려요
  const onWide = () => { if (location.hash === "#run" && RUN) viewRun(); };
  if (WIDE.addEventListener) WIDE.addEventListener("change", onWide); else if (WIDE.addListener) WIDE.addListener(onWide);
  applyTheme(); sync(); route(); guard();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    const hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then(r => r.update()).catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadSW || $("#upd")) return;
      const b = document.createElement("div"); b.id = "upd";
      b.innerHTML = `<span>새 버전이 있어요</span><button data-act="reload">새로고침</button>`;
      document.body.appendChild(b);
    });
  }
})();
