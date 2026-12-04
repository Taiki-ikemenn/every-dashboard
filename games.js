"use strict";
/* ============================================================
   ゲームタブ：全45ゲーム
   index.html から <script src="games.js" defer> で読み込まれます。
   ゲーム一覧（#gameHome）とステージ（#gameStage）は index.html 側にあり、
   ここでは一覧の生成・各ゲームの実装・後片付け（タイマー停止）を担当します。
   ============================================================ */
(function () {

  /* ---------- ゲーム用の見た目（テーマ変数に合わせる） ---------- */
  var CSS = [
    ".gm-group-title{font-size:1.12rem;font-weight:800;color:var(--accent-dark);margin:16px 0 8px}",
    ".gm-page{display:none}",
    ".gm-page.on{display:block}",
    ".gm-pager{display:flex;gap:12px;align-items:center;justify-content:center;margin-top:16px}",
    ".gm-pager .btn:disabled{opacity:.35;cursor:default}",
    ".gm-page-info{font-weight:800;color:var(--accent-dark);font-variant-numeric:tabular-nums}",
    ".gm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}",
    ".gm-btn{font:inherit;font-weight:800;cursor:pointer;border:2px solid var(--border);border-radius:14px;background:var(--accent-soft);color:var(--accent-dark);min-height:58px;padding:10px 8px;font-size:1rem;line-height:1.35;overflow-wrap:anywhere}",
    ".gm-btn:active{transform:scale(.97)}",
    ".gm-hud{display:flex;flex-wrap:wrap;gap:6px 20px;align-items:center;margin-bottom:12px;min-height:34px}",
    ".gm-score{font-size:1.3rem;font-weight:800;color:var(--accent-dark);font-variant-numeric:tabular-nums}",
    ".gm-msg{font-size:1.05rem;font-weight:700;color:var(--muted);overflow-wrap:anywhere}",
    ".gm-area{position:relative;height:340px;border:2px solid var(--border);border-radius:16px;background:linear-gradient(180deg,#bfe6f7,#e9f7e2);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}",
    ".gm-area.tall{height:380px}",
    ".gm-target{position:absolute;background:none;border:none;cursor:pointer;line-height:1;padding:4px;font-size:2.7rem;user-select:none;-webkit-user-select:none}",
    ".gm-cells{display:grid;gap:8px}",
    ".gm-cell{font:inherit;font-weight:800;cursor:pointer;border:2px solid var(--border);border-radius:12px;background:var(--card);min-height:60px;font-size:1.35rem;color:inherit;padding:6px;overflow-wrap:anywhere}",
    ".gm-cell:disabled{cursor:default}",
    ".gm-cell.good{background:var(--secondary-soft);border-color:var(--secondary)}",
    ".gm-cell.bad{background:#fbe3e3;border-color:#d66}",
    ".gm-choices{display:grid;gap:10px;margin-top:12px}",
    ".gm-choices .btn{min-height:56px;font-size:1.1rem}",
    ".gm-canvas{display:block;margin:0 auto;max-width:100%;height:auto;background:#fffdf4;border:2px solid var(--border);border-radius:12px;touch-action:none}",
    ".gm-dpad{display:grid;grid-template-columns:repeat(3,76px);grid-template-rows:repeat(3,58px);gap:6px;justify-content:center;margin-top:12px}",
    ".gm-dpad .btn{min-height:58px;padding:0;font-size:1.35rem}",
    ".gm-dpad .sp{visibility:hidden}",
    ".gm-input{font:inherit;font-size:1.2rem;font-weight:700;padding:10px 14px;border:2px solid var(--border);border-radius:12px;min-height:52px;width:180px;max-width:62vw;background:#fff;color:#222}",
    ".gm-big{font-size:2rem;font-weight:800;text-align:center;line-height:1.4;overflow-wrap:anywhere}",
    ".gm-center{text-align:center}",
    ".gm-log{list-style:none;margin-top:10px;padding:0}",
    ".gm-log li{padding:7px 4px;border-bottom:1px dashed var(--border);font-weight:600;overflow-wrap:anywhere}",
    ".gm-hole{font:inherit;font-size:2.4rem;cursor:pointer;border:2px solid var(--border);border-radius:14px;background:#e8dcc8;min-height:76px;line-height:1}",
    ".gm-card{font:inherit;font-size:2.2rem;cursor:pointer;border:2px solid var(--border);border-radius:12px;background:var(--accent-soft);min-height:76px;line-height:1}",
    ".gm-card.open{background:var(--card)}",
    ".gm-swatch{width:52px;height:52px;border-radius:50%;border:3px solid var(--border);cursor:pointer;padding:0}",
    ".gm-swatch.sel{border-color:#222;transform:scale(1.12)}",
    ".gm-pad{font:inherit;font-weight:800;cursor:pointer;border:none;border-radius:16px;min-height:110px;font-size:1.2rem;color:#fff;opacity:.55}",
    ".gm-pad.lit{opacity:1;filter:brightness(1.35)}",
    ".gm-piano{position:relative;height:190px;margin-top:10px;user-select:none;-webkit-user-select:none;touch-action:none}",
    ".gm-wkey{position:absolute;top:0;height:190px;background:#fff;border:2px solid #999;border-radius:0 0 8px 8px;cursor:pointer;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;font-weight:800;color:#555;box-sizing:border-box}",
    ".gm-wkey.lit{background:#ffe082}",
    ".gm-bkey{position:absolute;top:0;height:115px;background:#222;border-radius:0 0 6px 6px;cursor:pointer;z-index:2;box-sizing:border-box}",
    ".gm-bkey.lit{background:#666}",
    ".gm-flagbox{display:flex;gap:16px;justify-content:center;margin:14px 0}",
    ".gm-flag{width:120px;text-align:center;font-weight:800}",
    ".gm-flag .pole{font-size:3rem;line-height:1.2}",
    ".gm-note{position:absolute;top:50%;transform:translate(-50%,-50%);font-size:2.2rem;line-height:1}",
    ".gm-ic{width:1em;height:1em;vertical-align:-0.12em}",
    ".gm-target .gm-ic{display:block}",
    ".gm-hole .gm-ic{display:block;margin:0 auto}",
    "@media (max-width:560px){.gm-area{height:300px}.gm-target{font-size:2.3rem}}"
  ].join("\n");
  var styleEl = document.createElement("style");
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  /* ---------- 小さな道具 ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(text, cls, fn) {
    var b = el("button", "btn" + (cls ? " " + cls : ""), text);
    b.type = "button";
    if (fn) b.addEventListener("click", fn);
    return b;
  }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  /* ---------- 絵文字の代わりに使う描画アイコン（線画SVG） ---------- */
  var ICON_PATHS = {
    mole: '<circle cx="6.8" cy="6.8" r="2.3"/><circle cx="17.2" cy="6.8" r="2.3"/><circle cx="12" cy="12.5" r="7.6"/><circle cx="9.4" cy="11.4" r=".6" fill="currentColor" stroke="none"/><circle cx="14.6" cy="11.4" r=".6" fill="currentColor" stroke="none"/><ellipse cx="12" cy="14.6" rx="2.3" ry="1.7"/><path d="M10.7 17.4c.8.6 1.8.6 2.6 0"/>',
    tap: '<circle cx="12" cy="12" r="3.4"/><path d="M12 2.6a9.4 9.4 0 0 1 9.4 9.4M12 6a6 6 0 0 1 6 6M12 2.6A9.4 9.4 0 0 0 2.6 12M12 6a6 6 0 0 0-6 6"/>',
    balloon: '<path d="M12 2.8a5.6 6.6 0 0 1 5.6 6.6c0 3.5-2.7 5.8-5.6 5.8s-5.6-2.3-5.6-5.8A5.6 6.6 0 0 1 12 2.8z" fill="currentColor" fill-opacity=".75"/><path d="M10.9 15.5h2.2L12 17.2z"/><path d="M12 17.2c-1.1 1.3 1.1 2 0 3.3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.4" fill="currentColor" fill-opacity=".3" stroke="none"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    fish: '<path d="M3 12c2.5-3.6 5.6-5.4 9.2-5.4 3 0 5.8 1.7 8.8 5.4-3 3.7-5.8 5.4-8.8 5.4C8.6 17.4 5.5 15.6 3 12z"/><circle cx="16.4" cy="10.7" r=".7" fill="currentColor" stroke="none"/><path d="M13.8 7.6c1 2.7 1 6.1 0 8.8"/>',
    fish2: '<path d="M3 12c2.5-3.6 5.6-5.4 9.2-5.4 3 0 5.8 1.7 8.8 5.4-3 3.7-5.8 5.4-8.8 5.4C8.6 17.4 5.5 15.6 3 12z"/><circle cx="17" cy="10.7" r=".7" fill="currentColor" stroke="none"/><path d="M9.5 7.4c1.1 2.9 1.1 6.3 0 9.2M12.8 6.9c1.1 3.2 1.1 7 0 10.2"/>',
    squid: '<path d="M12 2.8c3.2 3.2 4.8 6.8 4.8 10.7H7.2C7.2 9.6 8.8 6 12 2.8z"/><circle cx="10" cy="10" r=".6" fill="currentColor" stroke="none"/><circle cx="14" cy="10" r=".6" fill="currentColor" stroke="none"/><path d="M8.2 16.8c-.9 1.4-.9 2.8 0 4.2M12 16.8v4.2M15.8 16.8c.9 1.4.9 2.8 0 4.2"/>',
    octopus: '<path d="M5.5 13.5a6.5 6.5 0 0 1 13 0z"/><circle cx="9.8" cy="10.4" r=".6" fill="currentColor" stroke="none"/><circle cx="14.2" cy="10.4" r=".6" fill="currentColor" stroke="none"/><path d="M6.8 16.6c-1 1.5 1 2.4 0 4M10.3 17c-1 1.5 1 2.4 0 4M13.7 17c-1 1.5 1 2.4 0 4M17.2 16.6c-1 1.5 1 2.4 0 4"/>',
    puffer: '<circle cx="11" cy="12" r="6.4"/><path d="M16.8 9.6 20.8 7.2v9.6l-4-2.4M11 5.6V3.6M6.6 7.2 5.2 5.4M4.8 12H2.8M6.6 16.8l-1.4 1.8M11 18.4v2"/><circle cx="8.8" cy="10.4" r=".6" fill="currentColor" stroke="none"/><path d="M7.4 14.6c1 .8 2.4.8 3.4 0"/>',
    shark: '<path d="M2.6 13.2c3-4.6 6.9-7 11.2-7 3 0 5.6 1.6 7.6 4.8-2 3.2-4.6 4.8-7.6 4.8-1.6 0-3.1-.3-4.6-1M10 6.4c.5-2 1.8-3.4 3.6-4.2-.1 1.6 0 3 .4 4.4"/><circle cx="16.6" cy="10.6" r=".6" fill="currentColor" stroke="none"/><path d="M14.2 8.2c.8 1.9.8 4.1 0 6"/>',
    butterfly: '<path d="M11.2 10.2C8.4 5.8 4.6 4.6 3.6 7c-.8 2 1 3.9 3.6 4.3-2 .9-3.2 2.9-2.3 4.5.9 1.6 3.5.9 6.3-1.7M12.8 10.2c2.8-4.4 6.6-5.6 7.6-3.2.8 2-1 3.9-3.6 4.3 2 .9 3.2 2.9 2.3 4.5-.9 1.6-3.5.9-6.3-1.7"/><path d="M12 8.2V18M12 8.2 9.6 4.8M12 8.2l2.4-3.4"/>',
    ladybug: '<circle cx="12" cy="13" r="7.4"/><path d="M12 5.6v14.8M5.2 10.2a10.5 10.5 0 0 1 13.6 0"/><circle cx="9" cy="11" r=".7" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r=".7" fill="currentColor" stroke="none"/><circle cx="9.2" cy="16" r=".7" fill="currentColor" stroke="none"/><circle cx="14.8" cy="16" r=".7" fill="currentColor" stroke="none"/>',
    caterpillar: '<circle cx="5.2" cy="14.5" r="2.9"/><circle cx="10.8" cy="15.8" r="3.3"/><circle cx="16.6" cy="14.8" r="3.1"/><circle cx="20" cy="10.8" r="2.5"/><path d="M19.2 8.6 17.8 5.8M21.4 8.8l.9-2.9"/>',
    bee: '<ellipse cx="11" cy="13.5" rx="6.8" ry="5.4"/><path d="M8.8 8.9c.8 3 .8 6.2 0 9.2M13.2 8.3c.9 3.4.9 7 0 10.4"/><ellipse cx="14.8" cy="5.8" rx="3.4" ry="2.3"/><path d="M17.8 13.5h3.4"/>',
    beetle: '<ellipse cx="12" cy="13" rx="5.8" ry="7.4"/><path d="M12 5.6v14.8M6.6 9.8 3.6 7.2M6.2 13H3M6.6 16.2l-3 2.6M17.4 9.8l3-2.6M17.8 13H21M17.4 16.2l3 2.6M9.6 6 8.2 3.6M14.4 6l1.4-2.4"/>',
    ant: '<circle cx="4.6" cy="12" r="2.2"/><circle cx="10.2" cy="12" r="2.6"/><ellipse cx="17.2" cy="12" rx="3.9" ry="3"/><path d="M9.8 14.3 8.2 18.8M12.8 14.3l1 4.5M9.4 9.9 7.6 5.8M12.4 9.9l.6-4.1M3.8 10.2 2.4 7.4"/>',
    gem: '<path d="M7 4h10l3.5 5L12 20 3.5 9z"/><path d="M3.5 9h17M12 20 8.6 9 10 4M12 20 15.4 9 14 4"/>',
    torii: '<path d="M3 5.6c5 1.3 13 1.3 18 0M5.4 10.2h13.2M8.4 10.2V20.6M15.6 10.2V20.6M12 6.6v3.6"/>',
    omikuji: '<path d="M8.5 10.5h7l-.8 10h-5.4z"/><path d="M10.3 10.5 8.8 3.8M12 10.5V3M13.7 10.5l1.5-6.7"/><path d="M8.9 14.6h6.2"/>',
    wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M18.4 5.6l-4.2 4.2M9.8 14.2l-4.2 4.2"/>',
    dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.4" cy="8.4" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.6" cy="8.4" r="1.3" fill="currentColor" stroke="none"/><circle cx="8.4" cy="15.6" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.6" cy="15.6" r="1.3" fill="currentColor" stroke="none"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>',
    cards: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="12" r="3.2"/>',
    cardback: '<circle cx="7" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="17" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="7" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="17" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="7" cy="17" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="17" r="1.2" fill="currentColor" stroke="none"/><circle cx="17" cy="17" r="1.2" fill="currentColor" stroke="none"/>',
    crystal: '<circle cx="12" cy="13" r="6.4"/><path d="M6.8 20.4h10.4M12 6.6V4.8M9.8 3.4h4.4"/><path d="M18.6 3.6l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"/>',
    car: '<path d="M4.2 15.8 5.7 9.9a2 2 0 0 1 2-1.5h8.6a2 2 0 0 1 2 1.5l1.5 5.9M3.4 15.8h17.2M3.4 15.8v3.4M20.6 15.8v3.4"/><circle cx="7.4" cy="19.4" r="1.8"/><circle cx="16.6" cy="19.4" r="1.8"/><path d="M9.2 19.4h5.6M6.4 12.6h3.2M14.4 12.6h3.2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 21 21"/>',
    pads: '<rect x="3.5" y="3.5" width="8" height="8" rx="2.5"/><rect x="12.5" y="3.5" width="8" height="8" rx="2.5"/><rect x="3.5" y="12.5" width="8" height="8" rx="2.5"/><rect x="12.5" y="12.5" width="8" height="8" rx="2.5"/>',
    clock: '<circle cx="12" cy="13" r="7.4"/><path d="M12 9.6V13l2.4 2M9.6 2.8h4.8M12 2.8v2.8"/>',
    snake: '<path d="M3 18.5c3.5 0 3.5-3.2 7-3.2s3.5 3.2 7 3.2c1.6 0 2.8-.6 3.4-1.6"/><circle cx="17.8" cy="8.8" r="3.4"/><circle cx="18.9" cy="7.9" r=".55" fill="currentColor" stroke="none"/><path d="M20.8 10.4 22.6 11M20.8 10.4l1.9-.7"/>',
    bricks: '<rect x="3.5" y="5" width="17" height="14"/><path d="M3.5 9.7h17M3.5 14.3h17M9 5v4.7M15 5v4.7M6.2 9.7v4.6M12.3 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>',
    pong: '<circle cx="10" cy="10" r="6.6"/><path d="M14.6 14.6 20.2 20.2"/>',
    blocks: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM8.5 13h7v7h-7z"/>',
    mine: '<circle cx="12" cy="12" r="5.4"/><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.5 5.5l2.4 2.4M16.1 16.1l2.4 2.4M18.5 5.5l-2.4 2.4M7.9 16.1l-2.4 2.4"/><circle cx="9.9" cy="9.9" r="1.3" fill="currentColor" stroke="none"/>',
    flagcell: '<path d="M7 21V4"/><path d="M7 5h10.5L15 8.2l2.5 3.2H7z" fill="currentColor" stroke="none"/>',
    maze: '<path d="M20.5 12h-8.5V5.5H5.5v13h13V11H12"/>',
    picture: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18.6 10 12.6l3.5 3.5 2.5-2.5 4.4 5"/>',
    disc: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="3.4"/>',
    flag: '<path d="M6 21.5V2.8"/><path d="M6 3.6h11.5L15 7l2.5 3.4H6"/>',
    rock: '<path d="M5.6 12.6a6.4 5.8 0 0 1 12.8 0v2.9A5.6 5.6 0 0 1 12.8 21h-1.6a5.6 5.6 0 0 1-5.6-5.5z"/><path d="M9.2 7.8v3.2M12.4 7.1v3.4M15.6 7.8v3.2"/>',
    scissors: '<circle cx="6" cy="17.4" r="2.7"/><circle cx="6" cy="6.6" r="2.7"/><path d="M8.3 8.4 19.6 15.6M8.3 15.6 19.6 8.4"/>',
    paper: '<path d="M8.6 20.6c-2-.7-3.1-2.5-3.1-4.9v-4.4a1.7 1.7 0 0 1 3.4 0V6.2a1.9 1.9 0 0 1 3.8 0V4.7a1.9 1.9 0 0 1 3.8 0v1.5a1.9 1.9 0 0 1 3.8 0v5.1a1.7 1.7 0 0 1 3.4 0v3.4c0 3.5-2.7 6.3-6.8 6.3-1.8 0-3.5-.1-4.3-.4z"/>',
    bell: '<path d="M6.2 16.4v-4.9a5.8 5.8 0 0 1 11.6 0v4.9l1.3 2.7H4.9z"/><path d="M10.2 21a2 2 0 0 0 3.6 0"/>',
    pencil: '<path d="M4.6 19.4 5.7 15 16.9 3.8a1.9 1.9 0 0 1 2.7 0l.6.6a1.9 1.9 0 0 1 0 2.7L9 18.3z"/><path d="M14.9 5.9l3.3 3.3"/>',
    palette: '<path d="M12 3.6a8.4 8.4 0 1 0 0 16.8c1.3 0 2-.8 2-1.8 0-1.3-1.1-1.8-1.1-3 0-1 .8-1.7 1.9-1.7h2.1a4.4 4.4 0 0 0 4.4-4.4C21.2 5.8 17 3.6 12 3.6z"/><circle cx="7.8" cy="10.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="7.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="16.2" cy="10.2" r="1.2" fill="currentColor" stroke="none"/>',
    piano: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M8.4 4v16M12 4v16M15.6 4v16"/><path d="M6.9 4v6.5M10.5 4v6.5M14.1 4v6.5M17.7 4v6.5" stroke-width="2.6"/>',
    drum: '<ellipse cx="12" cy="6.4" rx="8" ry="3"/><path d="M4 6.4v10c0 1.7 3.6 3 8 3s8-1.3 8-3v-10"/><path d="M4.4 11.4 12 14.8l7.6-3.4M4.4 15.9 12 12.5l7.6 3.4"/>',
    rainbow: '<path d="M4 19a8 8 0 0 1 16 0"/><path d="M7.4 19a4.6 4.6 0 0 1 9.2 0"/><path d="M2.4 19h19.2"/>',
    stone: '<path d="M4 16.6 6.1 10.2 11.6 6.6l6.3 1.9 2.4 4.9-1.1 3.7a3 3 0 0 1-2.9 2.2H7.2A3.2 3.2 0 0 1 4 16.6z" fill="currentColor" fill-opacity=".3"/>',
    mappin: '<path d="M12 21.2S5.8 15.6 5.8 10.8a6.2 6.2 0 0 1 12.4 0c0 4.8-6.2 10.4-6.2 10.4z"/><circle cx="12" cy="10.8" r="2.3"/>',
    pin: '<path d="M12 2.8c1.3 0 2.2.9 2.2 2.1 0 1.4-.7 2.2-1.1 3.3-.5 1.2-.8 2.4-.4 3.7.5 1.4 1.7 2.9 1.7 4.8 0 1.9-1.1 3.4-2.4 3.4s-2.4-1.5-2.4-3.4c0-1.9 1.2-3.4 1.7-4.8.4-1.3.1-2.5-.4-3.7C10.5 7.1 9.8 6.3 9.8 4.9c0-1.2.9-2.1 2.2-2.1z" fill="#ffffff"/><path d="M10.2 8.3c1.1.5 2.5.5 3.6 0M10.4 10.5c1 .4 2.2.4 3.2 0" stroke="#e53935" fill="none"/>'
  };
  /* 文字で表すアイコン（SVGのテキストとして描く） */
  var TEXT_ICONS = { num: "123", kanji: "漢", abc: "A", hira: "あ", question: "？", marubatsu: "○×", calc: "×" };
  function icon(name, color) {
    var style = color ? ' style="color:' + color + '"' : "";
    if (TEXT_ICONS[name]) {
      var t = TEXT_ICONS[name];
      var fs = t.length >= 3 ? 8 : (t.length === 2 ? 10.5 : 13.5);
      return '<svg class="gm-ic" viewBox="0 0 24 24"' + style + ' aria-hidden="true"><text x="12" y="' + (12 + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="800" fill="currentColor">' + t + '</text></svg>';
    }
    return '<svg class="gm-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' + style + ' aria-hidden="true">' + (ICON_PATHS[name] || "") + '</svg>';
  }
  /* 塗りつぶしの形アイコン（図形探し・神経衰弱・間違い探し用） */
  var SHAPE_PATHS = {
    circle: '<circle cx="12" cy="12" r="8.4"/>',
    square: '<rect x="4.2" y="4.2" width="15.6" height="15.6" rx="2"/>',
    triangle: '<path d="M12 4.2 20.8 19.5H3.2z"/>',
    diamond: '<path d="M12 3.4 20 12l-8 8.6L4 12z"/>',
    star: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z"/>',
    heart: '<path d="M12 20.4S4.2 15.2 4.2 9.9C4.2 7 6.3 5.1 8.6 5.1c1.4 0 2.7.7 3.4 1.7.7-1 2-1.7 3.4-1.7 2.3 0 4.4 1.9 4.4 4.8 0 5.3-7.8 10.5-7.8 10.5z"/>',
    crescent: '<path d="M19.8 15.4A8.4 8.4 0 1 1 8.6 4.2a6.8 6.8 0 0 0 11.2 11.2z"/>',
    flower: '<circle cx="12" cy="6.4" r="3.5"/><circle cx="17.3" cy="10.2" r="3.5"/><circle cx="15.3" cy="16.2" r="3.5"/><circle cx="8.7" cy="16.2" r="3.5"/><circle cx="6.7" cy="10.2" r="3.5"/><circle cx="12" cy="11.3" r="2.5" fill="#fff3c4" stroke="none"/>'
  };
  function shapeSvg(shape, color) {
    return '<svg class="gm-ic" viewBox="0 0 24 24" fill="' + color + '" stroke="rgba(0,0,0,.28)" stroke-width="1" stroke-linejoin="round" aria-hidden="true">' + (SHAPE_PATHS[shape] || "") + '</svg>';
  }
  /* サイコロの目（ピップを描く） */
  var DIE_PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dieSvg(n) {
    var dots = "";
    DIE_PIPS[n].forEach(function (p) {
      dots += '<circle cx="' + (6.6 + (p % 3) * 5.4) + '" cy="' + (6.6 + Math.floor(p / 3) * 5.4) + '" r="1.9" fill="#333"/>';
    });
    return '<svg class="gm-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="4.5" fill="#ffffff" stroke="#777" stroke-width="1.4"/>' + dots + '</svg>';
  }
  /* 穴（もぐらたたき用） */
  function holeSvg() {
    return '<svg class="gm-ic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15" rx="8.6" ry="4.8" fill="#4e342e"/><ellipse cx="12" cy="14.2" rx="6.2" ry="3.1" fill="#241610"/></svg>';
  }
  /* 旗（旗あげゲーム用）。color は旗の色、up は上げ下げ */
  function flagSvg(color, up) {
    var flag = up
      ? '<path d="M6.5 3.8h11L15 7.2l2.5 3.4h-11z" fill="' + color + '" stroke="rgba(0,0,0,.3)" stroke-width=".8"/>'
      : '<path d="M6.5 13.5h9.5l-2 3.2 2 3.3H6.5z" fill="' + color + '" stroke="rgba(0,0,0,.3)" stroke-width=".8"/>';
    return '<svg class="gm-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 22V2.5" stroke="#777" stroke-width="1.8" stroke-linecap="round" fill="none"/>' + flag + '</svg>';
  }


  /* ---------- 音（WebAudioの小さなビープ） ---------- */
  var AC = null;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
    if (AC && AC.state === "suspended") AC.resume();
    return AC;
  }
  function beep(freq, dur, type, vol, delay) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.value = freq || 660;
    g.gain.setValueAtTime(vol || 0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.12));
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + (dur || 0.12) + 0.05);
  }
  function sndGood() { beep(880, 0.12); beep(1318, 0.2, "sine", 0.14, 0.09); }
  function sndBad() { beep(170, 0.22, "sawtooth", 0.07); }
  function sndPop() { beep(540, 0.07, "square", 0.09); }
  /* 押し続けられる音（ピアノ用）。止める関数を返す */
  function toneOn(freq) {
    var c = ac(); if (!c) return function () {};
    var o = c.createOscillator(), g = c.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.22, c.currentTime + 0.03);
    o.connect(g); g.connect(c.destination);
    o.start();
    var stopped = false;
    return function () {
      if (stopped) return; stopped = true;
      try {
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
        o.stop(c.currentTime + 0.16);
      } catch (e) { /* 停止済みなら無視 */ }
    };
  }

  /* ---------- 最高記録（この端末にだけ保存） ---------- */
  var BEST_KEY = "ed_games";
  var bests = {};
  try { bests = JSON.parse(localStorage.getItem(BEST_KEY) || "{}") || {}; } catch (e) { bests = {}; }
  function getBest(id) { return bests[id]; }
  function setBest(id, val, isMin) {
    var cur = bests[id];
    if (cur == null || (isMin ? val < cur : val > cur)) {
      bests[id] = val;
      try { localStorage.setItem(BEST_KEY, JSON.stringify(bests)); } catch (e) { /* 保存できなくても遊べる */ }
      return true;
    }
    return false;
  }
  function bestText(id, unit, isMin) {
    var v = getBest(id);
    return v == null ? "" : "（最高記録：" + v + unit + "）";
  }

  /* ---------- ゲームの実行コンテキスト（タイマー等の後片付け） ---------- */
  function makeCtx(body) {
    var timers = [], rafs = [], cleanups = [], dead = false;
    var ctx = {
      body: body,
      isDead: function () { return dead; },
      every: function (ms, fn) {
        var id = setInterval(function () { if (!dead) fn(); }, ms);
        timers.push(id); return id;
      },
      after: function (ms, fn) {
        var id = setTimeout(function () { if (!dead) fn(); }, ms);
        timers.push(id); return id;
      },
      stopTimer: function (id) { clearInterval(id); clearTimeout(id); },
      raf: function (fn) {
        var loop = function (t) {
          if (dead) return;
          fn(t);
          rafs.push(requestAnimationFrame(loop));
        };
        rafs.push(requestAnimationFrame(loop));
      },
      onCleanup: function (fn) { cleanups.push(fn); },
      restart: function () { if (curGame) openGame(curGame); },
      destroy: function () {
        dead = true;
        timers.forEach(function (id) { clearInterval(id); clearTimeout(id); });
        rafs.forEach(function (id) { cancelAnimationFrame(id); });
        cleanups.forEach(function (f) { try { f(); } catch (e) { /* 後片付けの失敗は無視 */ } });
      }
    };
    return ctx;
  }

  /* ---------- 登録と画面遷移 ---------- */
  var GAMES = [];
  function reg(num, group, iconName, name, howto, init) {
    GAMES.push({ num: num, group: group, icon: iconName, name: name, howto: howto, init: init });
  }
  var GROUPS = ["タップ系", "運系", "頭脳系", "定番系", "遊び系"];
  var curCtx = null, curGame = null;

  function closeGame() {
    if (curCtx) { curCtx.destroy(); curCtx = null; }
    curGame = null;
    var b = $("gameBody"); if (b) b.innerHTML = "";
    var st = $("gameStage"); if (st) st.style.display = "none";
    var hc = $("gameHomeCard"); if (hc) hc.style.display = "";
  }
  function openGame(g) {
    closeGame();
    curGame = g;
    var hc = $("gameHomeCard"); if (hc) hc.style.display = "none";
    var st = $("gameStage"); if (st) st.style.display = "";
    $("gameTitle").innerHTML = icon(g.icon) + " " + g.name;
    $("gameHowto").textContent = g.howto;
    var body = $("gameBody");
    body.innerHTML = "";
    curCtx = makeCtx(body);
    try { g.init(body, curCtx); }
    catch (e) { body.appendChild(el("p", "note", "ゲームを開けませんでした。")); }
    window.scrollTo(0, 0);
  }
  function buildHome() {
    var home = $("gameHome");
    if (!home) return;
    var pages = [];
    GROUPS.forEach(function (gr) {
      var gs = GAMES.filter(function (g) { return g.group === gr; });
      if (!gs.length) return;
      var page = el("div", "gm-page" + (pages.length === 0 ? " on" : ""));
      page.appendChild(el("h3", "gm-group-title", gr));
      var grid = el("div", "gm-grid");
      gs.forEach(function (g) {
        var b = el("button", "gm-btn");
        b.innerHTML = icon(g.icon) + " " + g.name;
        b.type = "button";
        b.addEventListener("click", function () { openGame(g); });
        grid.appendChild(b);
      });
      page.appendChild(grid);
      home.appendChild(page);
      pages.push({ label: gr, page: page });
    });
    if (pages.length < 2) return;
    var cur = 0;
    var pager = el("div", "gm-pager");
    var info = el("span", "gm-page-info", "");
    var prev = btn("‹ 前へ", "ghost", function () { show(cur - 1); });
    var next = btn("次へ ›", "ghost", function () { show(cur + 1); });
    function show(i) {
      cur = Math.max(0, Math.min(pages.length - 1, i));
      pages.forEach(function (p, j) { p.page.classList.toggle("on", j === cur); });
      info.textContent = pages[cur].label + "（" + (cur + 1) + " / " + pages.length + "）";
      prev.disabled = cur <= 0;
      next.disabled = cur >= pages.length - 1;
    }
    pager.appendChild(prev);
    pager.appendChild(info);
    pager.appendChild(next);
    home.appendChild(pager);
    show(0);
  }

  /* ---------- 共通部品 ---------- */
  function mkHud(body) {
    var wrap = el("div", "gm-hud");
    var score = el("div", "gm-score", "");
    var msg = el("div", "gm-msg", "");
    wrap.appendChild(score); wrap.appendChild(msg);
    body.appendChild(wrap);
    return {
      wrap: wrap, scoreEl: score, msgEl: msg,
      setScore: function (t) { score.textContent = t; },
      setMsg: function (t) { msg.textContent = t; }
    };
  }
  function mkArea(body, tall) {
    var a = el("div", "gm-area" + (tall ? " tall" : ""));
    body.appendChild(a);
    return a;
  }
  function startRow(body, label, fn) {
    var row = el("div", "btn-row");
    var b = btn(label || "スタート", "", fn);
    row.appendChild(b);
    body.appendChild(row);
    return b;
  }
  /* 残り秒数を数える。onTick(残り秒), onEnd() */
  function countdown(ctx, sec, onTick, onEnd) {
    var left = sec;
    onTick(left);
    var id = ctx.every(1000, function () {
      left--;
      onTick(left);
      if (left <= 0) { ctx.stopTimer(id); onEnd(); }
    });
    return id;
  }
  /* 経過秒数を数える */
  function stopwatch(ctx, onTick) {
    var start = Date.now();
    var id = ctx.every(100, function () { onTick((Date.now() - start) / 1000); });
    return { id: id, now: function () { return (Date.now() - start) / 1000; }, stop: function () { ctx.stopTimer(id); } };
  }
  function fmtTime(sec) {
    sec = Math.max(0, sec);
    var m = Math.floor(sec / 60), s = sec - m * 60;
    return (m > 0 ? m + "分" : "") + s.toFixed(1) + "秒";
  }

  /* ============================================================
     タップ系
     ============================================================ */

  /* 広い場所に ものが出て動くゲームの共通エンジン
     opt.create(area, api) が {el, alive, step()} を返す。step() が false で消える */
  function fieldGame(body, ctx, opt) {
    var hud = mkHud(body);
    var row = el("div", "btn-row");
    var startBtn = btn("スタート", "", start);
    row.appendChild(startBtn);
    body.appendChild(row);
    var area = mkArea(body);
    var score = 0, playing = false, ents = [], loopIds = [];
    hud.setScore("スコア：0" + (opt.bestId ? bestText(opt.bestId, "点") : ""));
    hud.setMsg("スタートを押してね");
    var api = {
      area: area,
      hit: function (pts) {
        score += pts;
        if (score < 0) score = 0;
        hud.setScore("スコア：" + score);
        if (pts > 0) sndPop(); else if (pts < 0) sndBad();
      },
      score: function () { return score; }
    };
    function addEnt() {
      var ent = opt.create(area, api);
      if (ent) ents.push(ent);
    }
    function start() {
      loopIds.forEach(function (id) { ctx.stopTimer(id); });
      loopIds = [];
      playing = true; score = 0; ents = [];
      area.innerHTML = "";
      hud.setScore("スコア：0");
      startBtn.disabled = true;
      countdown(ctx, opt.duration || 30, function (left) {
        hud.setMsg("残り " + left + " 秒");
      }, function () {
        playing = false;
        loopIds.forEach(function (id) { ctx.stopTimer(id); });
        loopIds = [];
        ents.forEach(function (e) { if (e.el && e.el.parentNode) e.el.parentNode.removeChild(e.el); });
        ents = [];
        var extra = "";
        if (opt.bestId) {
          var nb = setBest(opt.bestId, score);
          extra = " " + bestText(opt.bestId, "点") + (nb && score > 0 ? " 新記録！" : "");
        }
        hud.setMsg("おわり！ スコアは " + score + " 点" + extra);
        if (score > 0) sndGood();
        startBtn.disabled = false;
        startBtn.textContent = "もう一度";
      });
      for (var i = 0; i < (opt.initial || 0); i++) addEnt();
      if (opt.spawnMs) {
        loopIds.push(ctx.every(opt.spawnMs, function () {
          if (playing && ents.length < (opt.max || 8)) addEnt();
        }));
      }
      loopIds.push(ctx.every(50, function () {
        if (!playing) return;
        ents = ents.filter(function (e) {
          if (!e.alive) return false;
          var ok = e.step();
          if (!ok && e.el && e.el.parentNode) e.el.parentNode.removeChild(e.el);
          return ok;
        });
      }));
    }
    return { hud: hud, area: area, api: api };
  }
  function targetEl(html, size) {
    var b = el("button", "gm-target");
    b.innerHTML = html;
    b.type = "button";
    if (size) b.style.fontSize = size + "rem";
    return b;
  }

  /* 1. もぐらたたき */
  reg(1, "タップ系", "mole", "もぐらたたき", "穴から顔を出すモグラをタップ！30秒で何匹たたけるかな？金のモグラは3点。", function (body, ctx) {
    var hud = mkHud(body);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(3, 1fr)";
    var holes = [], score = 0, playing = false, active = -1, gold = false;
    for (var i = 0; i < 9; i++) {
      (function (idx) {
        var b = el("button", "gm-hole");
        b.innerHTML = holeSvg();
        b.type = "button";
        b.addEventListener("click", function () {
          if (!playing || idx !== active) return;
          score += gold ? 3 : 1;
          hud.setScore("スコア：" + score);
          sndPop();
          holes[active].innerHTML = holeSvg();
          active = -1;
        });
        holes.push(b);
        grid.appendChild(b);
      })(i);
    }
    var row = el("div", "btn-row");
    var startBtn = btn("スタート", "", start);
    row.appendChild(startBtn);
    body.appendChild(row);
    body.appendChild(grid);
    hud.setScore("スコア：0" + bestText("mole", "点"));
    hud.setMsg("スタートを押してね");
    function start() {
      if (playing) return;
      playing = true; score = 0; active = -1;
      hud.setScore("スコア：0");
      startBtn.disabled = true;
      countdown(ctx, 30, function (left) { hud.setMsg("残り " + left + " 秒"); }, function () {
        playing = false;
        holes.forEach(function (h) { h.innerHTML = holeSvg(); });
        var nb = setBest("mole", score);
        hud.setMsg("おわり！ " + score + " 点 " + bestText("mole", "点") + (nb && score > 0 ? " 新記録！" : ""));
        if (score > 0) sndGood();
        startBtn.disabled = false;
        startBtn.textContent = "もう一度";
      });
      ctx.every(720, function () {
        if (!playing) return;
        if (active >= 0) holes[active].innerHTML = holeSvg();
        active = rnd(9);
        gold = Math.random() < 0.12;
        holes[active].innerHTML = icon("mole", gold ? "#f0a500" : "#795548");
      });
    }
  });

  /* 3. 連打ゲーム */
  reg(3, "タップ系", "tap", "連打ゲーム", "10秒間で大きなボタンを何回押せるか挑戦！", function (body, ctx) {
    var hud = mkHud(body);
    var count = 0, playing = false, started = false;
    var big = btn("押して！", "", function () {
      if (!started) {
        started = true; playing = true;
        var sw = stopwatch(ctx, function (t) {
          var left = 10 - t;
          hud.setMsg("残り " + Math.max(0, left).toFixed(1) + " 秒");
          if (left <= 0) {
            sw.stop();
            playing = false;
            big.disabled = true;
            var nb = setBest("rapid", count);
            hud.setScore(count + " 回！" + (nb && count > 0 ? " 新記録！" : ""));
            hud.setMsg("おわり！ " + bestText("rapid", "回"));
            sndGood();
            resetBtn.style.display = "";
          }
        });
      }
      if (!playing) return;
      count++;
      hud.setScore(count + " 回");
      sndPop();
    });
    big.style.width = "100%";
    big.style.minHeight = "150px";
    big.style.fontSize = "2rem";
    body.appendChild(big);
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    var resetBtn = btn("もう一度", "ghost", function () { ctx.restart(); });
    resetBtn.style.display = "none";
    row.appendChild(resetBtn);
    body.appendChild(row);
    hud.setScore("0 回");
    hud.setMsg("ボタンを押すと始まるよ " + bestText("rapid", "回"));
  });

  /* 4. 風船割り */
  reg(4, "タップ系", "balloon", "風船割り", "上に浮かんでいく風船を割ろう。30秒間。", function (body, ctx) {
    fieldGame(body, ctx, {
      bestId: "balloon", duration: 30, spawnMs: 650, max: 9, initial: 3,
      create: function (area, api) {
        var W = area.clientWidth || 320, H = area.clientHeight || 340;
        var b = targetEl(icon("balloon", pick(["#e53935", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa", "#ec407a"])), 2.3 + Math.random() * 0.9);
        var x = 10 + Math.random() * (W - 80), y = H - 10;
        var sp = 1.1 + Math.random() * 1.5;
        b.style.left = x + "px"; b.style.top = y + "px";
        area.appendChild(b);
        var ent = { el: b, alive: true, step: function () {
          y -= sp;
          b.style.top = y + "px";
          return y > -80;
        } };
        b.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          if (!ent.alive) return;
          ent.alive = false;
          api.hit(1);
          if (b.parentNode) b.parentNode.removeChild(b);
        });
        return ent;
      }
    });
  });

  /* 5. 的当て */
  reg(5, "タップ系", "target", "的当て", "現れては消える的をタップ。小さい的は2点。30秒間。", function (body, ctx) {
    fieldGame(body, ctx, {
      bestId: "target", duration: 30, spawnMs: 160, max: 1, initial: 1,
      create: function (area, api) {
        var W = area.clientWidth || 320, H = area.clientHeight || 340;
        var small = Math.random() < 0.35;
        var b = targetEl(icon("target", "#e53935"), small ? 2.1 : 3.1);
        var x = 8 + Math.random() * (W - 90), y = 8 + Math.random() * (H - 90);
        b.style.left = x + "px"; b.style.top = y + "px";
        area.appendChild(b);
        var life = 950;
        var ent = { el: b, alive: true, step: function () {
          life -= 50;
          b.style.opacity = String(Math.max(0.25, life / 950));
          return life > 0;
        } };
        b.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          if (!ent.alive) return;
          ent.alive = false;
          api.hit(small ? 2 : 1);
          if (b.parentNode) b.parentNode.removeChild(b);
        });
        return ent;
      }
    });
  });

  /* 6. 魚つりタップ */
  reg(6, "タップ系", "fish", "魚つりタップ", "泳ぐ魚をタップしてつろう。サメはマイナス3点。30秒間。", function (body, ctx) {
    var kinds = [
      { e: icon("fish", "#29b6f6"), p: 1 }, { e: icon("fish2", "#fb8c00"), p: 2 }, { e: icon("squid", "#ba68c8"), p: 1 },
      { e: icon("octopus", "#ec407a"), p: 2 }, { e: icon("puffer", "#f0a500"), p: 2 }, { e: icon("shark", "#78909c"), p: -3 }
    ];
    fieldGame(body, ctx, {
      bestId: "fish", duration: 30, max: 6, initial: 6,
      create: function (area, api) {
        var W = area.clientWidth || 320, H = area.clientHeight || 340;
        var k = pick(kinds);
        var b = targetEl(k.e, 2.5);
        var dir = Math.random() < 0.5 ? 1 : -1;
        var x = dir > 0 ? -60 : W + 10;
        var y = 10 + Math.random() * (H - 90);
        var sp = (1 + Math.random() * 1.7) * dir;
        b.style.left = x + "px"; b.style.top = y + "px";
        b.style.transform = sp > 0 ? "scaleX(-1)" : "";
        area.appendChild(b);
        var ent = { el: b, alive: true, step: function () {
          x += sp;
          if (x < -70) { x = -70; sp = Math.abs(sp); b.style.transform = "scaleX(-1)"; }
          if (x > W + 20) { x = W + 20; sp = -Math.abs(sp); b.style.transform = ""; }
          b.style.left = x + "px";
          return true;
        } };
        b.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          api.hit(k.p);
          /* つれたら端から泳ぎ直す */
          dir = Math.random() < 0.5 ? 1 : -1;
          sp = (1 + Math.random() * 1.7) * dir;
          x = dir > 0 ? -60 : (area.clientWidth || 320) + 10;
          y = 10 + Math.random() * ((area.clientHeight || 340) - 90);
          b.style.left = x + "px"; b.style.top = y + "px";
          b.style.transform = sp > 0 ? "scaleX(-1)" : "";
        });
        return ent;
      }
    });
  });

  /* 7. 虫取りタップ */
  reg(7, "タップ系", "butterfly", "虫取りタップ", "動き回る虫をタップして捕まえよう。30秒間。", function (body, ctx) {
    var kinds = [icon("butterfly", "#ab47bc"), icon("ladybug", "#e53935"), icon("caterpillar", "#43a047"), icon("bee", "#f0a500"), icon("beetle", "#6d4c41"), icon("ant", "#4e342e")];
    fieldGame(body, ctx, {
      bestId: "bug", duration: 30, max: 5, initial: 5,
      create: function (area, api) {
        var W = area.clientWidth || 320, H = area.clientHeight || 340;
        var b = targetEl(pick(kinds), 2.3);
        var x = 20 + Math.random() * (W - 90), y = 20 + Math.random() * (H - 90);
        var ang = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 1.4;
        b.style.left = x + "px"; b.style.top = y + "px";
        area.appendChild(b);
        var ent = { el: b, alive: true, step: function () {
          ang += (Math.random() - 0.5) * 0.5;
          x += Math.cos(ang) * sp; y += Math.sin(ang) * sp;
          var w = area.clientWidth || 320, h = area.clientHeight || 340;
          if (x < 0) { x = 0; ang = Math.PI - ang; }
          if (x > w - 60) { x = w - 60; ang = Math.PI - ang; }
          if (y < 0) { y = 0; ang = -ang; }
          if (y > h - 60) { y = h - 60; ang = -ang; }
          b.style.left = x + "px"; b.style.top = y + "px";
          return true;
        } };
        b.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          api.hit(1);
          var w = area.clientWidth || 320, h = area.clientHeight || 340;
          x = 20 + Math.random() * (w - 90); y = 20 + Math.random() * (h - 90);
          b.style.left = x + "px"; b.style.top = y + "px";
        });
        return ent;
      }
    });
  });

  /* 8. 数並べ */
  reg(8, "タップ系", "num", "数並べ", "1から25まで、順番にタップしよう。タイムを計るよ。", function (body, ctx) {
    var hud = mkHud(body);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(5, 1fr)";
    var next = 1, sw = null, done = false;
    shuffle(Array.from({ length: 25 }, function (_, i) { return i + 1; })).forEach(function (n) {
      var b = el("button", "gm-cell", String(n));
      b.type = "button";
      b.style.minHeight = "56px";
      b.addEventListener("click", function () {
        if (done) return;
        if (!sw) { sw = stopwatch(ctx, function (t) { hud.setMsg("タイム：" + fmtTime(t) + "　次は " + next); }); }
        if (n === next) {
          b.disabled = true;
          b.classList.add("good");
          sndPop();
          next++;
          if (next > 25) {
            done = true;
            var t = sw.now(); sw.stop();
            var nb = setBest("numorder", Math.round(t * 10) / 10, true);
            hud.setScore("クリア！ " + fmtTime(t));
            hud.setMsg(bestText("numorder", "秒") + (nb ? " 新記録！" : ""));
            sndGood();
          } else {
            hud.setScore("次は " + next);
          }
        } else {
          b.classList.add("bad");
          sndBad();
          ctx.after(250, function () { b.classList.remove("bad"); });
        }
      });
      grid.appendChild(b);
    });
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    row.appendChild(btn("はじめから", "ghost", function () { ctx.restart(); }));
    body.appendChild(grid);
    body.appendChild(row);
    hud.setScore("次は 1");
    hud.setMsg("1を押すと始まるよ " + bestText("numorder", "秒"));
  });

  /* 9. 図形探し */
  reg(9, "タップ系", "gem", "図形探し", "お題の形を全部見つけてタップ。10ラウンド。", function (body, ctx) {
    var shapes = [
      { s: "circle", c: "#e53935" }, { s: "circle", c: "#1e88e5" }, { s: "circle", c: "#43a047" }, { s: "circle", c: "#fdd835" },
      { s: "star", c: "#f0a500" }, { s: "heart", c: "#ec407a" }, { s: "diamond", c: "#fb8c00" }, { s: "triangle", c: "#e53935" },
      { s: "square", c: "#1e88e5" }, { s: "circle", c: "#8e24aa" }, { s: "circle", c: "#fb8c00" }, { s: "crescent", c: "#5e35b1" }
    ];
    var hud = mkHud(body);
    var prompt = el("div", "gm-big");
    body.appendChild(prompt);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(4, 1fr)";
    body.appendChild(grid);
    var round = 0, mistakes = 0, remain = 0, sw = null, playing = false;
    function nextRound() {
      round++;
      if (round > 10) {
        playing = false;
        var t = sw ? sw.now() : 0;
        if (sw) sw.stop();
        var nb = setBest("shapehunt", Math.round(t * 10) / 10, true);
        hud.setScore("クリア！ " + fmtTime(t) + "／ミス " + mistakes + " 回");
        hud.setMsg(bestText("shapehunt", "秒") + (nb ? " 新記録！" : ""));
        prompt.innerHTML = icon("star", "#f0a500");
        grid.innerHTML = "";
        sndGood();
        return;
      }
      hud.setScore("ラウンド " + round + "／10　ミス " + mistakes + " 回");
      var target = pick(shapes);
      var others = shapes.filter(function (s) { return s !== target; });
      prompt.innerHTML = shapeSvg(target.s, target.c) + " を全部さがそう";
      var k = 2 + rnd(3); /* 2〜4個 */
      var cells = [];
      for (var i = 0; i < 12; i++) cells.push(pick(others));
      shuffle(Array.from({ length: 12 }, function (_, i) { return i; })).slice(0, k).forEach(function (idx) { cells[idx] = target; });
      remain = k;
      grid.innerHTML = "";
      cells.forEach(function (s) {
        var b = el("button", "gm-cell");
        b.innerHTML = shapeSvg(s.s, s.c);
        b.type = "button";
        b.style.fontSize = "1.8rem";
        b.addEventListener("click", function () {
          if (!playing || b.disabled) return;
          if (s === target) {
            b.disabled = true;
            b.classList.add("good");
            sndPop();
            remain--;
            if (remain <= 0) { beep(990, 0.12); ctx.after(550, nextRound); }
          } else {
            mistakes++;
            b.classList.add("bad");
            sndBad();
            hud.setScore("ラウンド " + round + "／10　ミス " + mistakes + " 回");
            ctx.after(250, function () { b.classList.remove("bad"); });
          }
        });
        grid.appendChild(b);
      });
    }
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    var startBtn = btn("スタート", "", function () {
      if (playing) return;
      playing = true; round = 0; mistakes = 0;
      startBtn.disabled = true;
      sw = stopwatch(ctx, function () {});
      nextRound();
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    hud.setScore("10ラウンド");
    hud.setMsg("スタートを押してね " + bestText("shapehunt", "秒"));
  });

  /* ============================================================
     運系
     ============================================================ */

  /* 10. おみくじ */
  reg(10, "運系", "torii", "おみくじ", "ボタンを押すと今日の運勢が出るよ。", function (body, ctx) {
    var hud = mkHud(body);
    var box = el("div", "gm-big");
    box.innerHTML = icon("omikuji", "#b08968");
    box.style.fontSize = "4rem";
    body.appendChild(box);
    var result = el("div", "gm-big", "");
    body.appendChild(result);
    var words = [
      ["大吉", "今日はとっても良い日！何をしてもうまくいきそう。"],
      ["大吉", "大吉！思い切って挑戦してみよう。"],
      ["吉", "良いことがありそう。笑顔で過ごそう。"],
      ["中吉", "なかなか良い日。友達と仲良くね。"],
      ["小吉", "小さな良いことが見つかるかも。"],
      ["末吉", "ゆっくり進めば大丈夫。"],
      ["凶", "今日は気をつけて。早めに休もう。"],
      ["大凶", "大凶…でも大丈夫、明日はきっと良い日。"]
    ];
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "14px";
    var drawBtn = btn("おみくじを引く", "", function () {
      drawBtn.disabled = true;
      box.innerHTML = icon("omikuji", "#b08968");
      result.textContent = "…";
      var n = 0;
      var id = ctx.every(90, function () {
        box.style.transform = "rotate(" + (n % 2 ? -8 : 8) + "deg)";
        n++;
        if (n > 7) {
          ctx.stopTimer(id);
          box.style.transform = "";
          var w = pick(words);
          result.textContent = w[0];
          hud.setMsg(w[1]);
          if (w[0] === "大吉") sndGood(); else beep(660, 0.12);
          drawBtn.disabled = false;
          drawBtn.textContent = "もう一度引く";
        }
      });
    });
    row.appendChild(drawBtn);
    body.appendChild(row);
    hud.setMsg("引いてみてね");
  });

  /* 12. ルーレット */
  reg(12, "運系", "wheel", "ルーレット", "回転するルーレットを止めて、出た数字と色を当てよう。当たれば勝ち…ではなく、出た目を楽しむゲーム。", function (body, ctx) {
    var hud = mkHud(body);
    var cv = el("canvas", "gm-canvas");
    cv.width = 300; cv.height = 300;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    var colors = ["#2e9e4f", "#d33", "#333", "#d33", "#333", "#d33", "#333", "#d33", "#333", "#d33"]; /* 0=緑, 奇数=赤, 偶数=黒 */
    var angle = 0, vel = 0, spinning = false;
    var SEG = Math.PI * 2 / 10;
    function draw() {
      g.clearRect(0, 0, 300, 300);
      for (var i = 0; i < 10; i++) {
        var a0 = angle + i * SEG, a1 = a0 + SEG;
        g.beginPath();
        g.moveTo(150, 150);
        g.arc(150, 150, 140, a0, a1);
        g.closePath();
        g.fillStyle = colors[i];
        g.fill();
        g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
        g.save();
        g.translate(150, 150);
        g.rotate(a0 + SEG / 2);
        g.textAlign = "right";
        g.fillStyle = "#fff";
        g.font = "800 26px sans-serif";
        g.fillText(String(i), 128, 9);
        g.restore();
      }
      g.beginPath(); g.arc(150, 150, 34, 0, Math.PI * 2); g.fillStyle = "#f4f1e8"; g.fill();
      g.strokeStyle = "#999"; g.stroke();
      /* 上の目印 */
      g.beginPath();
      g.moveTo(150, 2); g.lineTo(138, 24); g.lineTo(162, 24); g.closePath();
      g.fillStyle = "#e8a13a"; g.fill();
    }
    draw();
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var rafStarted = false;
    var spinBtn = btn("回す", "", function () {
      if (spinning) return;
      spinning = true;
      spinBtn.disabled = true;
      hud.setMsg("回っているよ…");
      vel = 0.25 + Math.random() * 0.15;
      var last = null;
      if (rafStarted) return;
      rafStarted = true;
      ctx.raf(function (t) {
        if (!spinning) return;
        if (last == null) last = t;
        var dt = Math.min(50, t - last); last = t;
        angle += vel * (dt / 16.7);
        vel *= Math.pow(0.995, dt / 16.7);
        draw();
        if (vel < 0.002) {
          spinning = false;
          angle = angle % (Math.PI * 2);
          var P = -Math.PI / 2; /* 目印は真上 */
          var rel = (P - angle) % (Math.PI * 2);
          if (rel < 0) rel += Math.PI * 2;
          var idx = Math.floor(rel / SEG) % 10;
          var cname = idx === 0 ? "緑" : (idx % 2 === 1 ? "赤" : "黒");
          hud.setScore(idx + " ・ " + cname);
          hud.setMsg(idx === 0 ? "0の緑！珍しい！" : idx + " の " + cname + " が出たよ");
          sndGood();
          spinBtn.disabled = false;
          spinBtn.textContent = "もう一度回す";
        }
      });
    });
    row.appendChild(spinBtn);
    body.appendChild(row);
    hud.setMsg("回してみてね");
  });

  /* 13. サイコロ */
  reg(13, "運系", "dice", "サイコロ", "サイコロを振ろう。1個か2個か選べるよ。", function (body, ctx) {
    var hud = mkHud(body);
    var count = 1;
    var disp = el("div", "gm-big");
    disp.innerHTML = dieSvg(1);
    disp.style.fontSize = "5.5rem";
    body.appendChild(disp);
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "10px";
    var cntBtn = btn("サイコロの数：1個", "ghost", function () {
      count = count === 1 ? 2 : 1;
      cntBtn.textContent = "サイコロの数：" + count + "個";
      disp.innerHTML = count === 1 ? dieSvg(1) : dieSvg(1) + " " + dieSvg(1);
      hud.setScore("");
    });
    var rollBtn = btn("振る", "", function () {
      rollBtn.disabled = true;
      var n = 0;
      var id = ctx.every(80, function () {
        var vals = [];
        for (var i = 0; i < count; i++) vals.push(1 + rnd(6));
        disp.innerHTML = vals.map(function (v) { return dieSvg(v); }).join(" ");
        beep(300 + rnd(200), 0.05, "square", 0.06);
        n++;
        if (n > 8) {
          ctx.stopTimer(id);
          var total = vals.reduce(function (a, b) { return a + b; }, 0);
          hud.setScore(count === 1 ? "出た目：" + total : "出た目：" + vals.join(" と ") + "　合計：" + total);
          if (vals.length === 2 && vals[0] === vals[1]) hud.setMsg("ぞろ目！すごい！");
          else hud.setMsg("");
          sndGood();
          rollBtn.disabled = false;
        }
      });
    });
    row.appendChild(cntBtn);
    row.appendChild(rollBtn);
    body.appendChild(row);
    hud.setMsg("振ってみてね");
  });

  /* 15. ビンゴマシン */
  reg(15, "運系", "grid", "ビンゴマシン", "番号を引くとカードに自動で印が付くよ。縦・横・斜めのどれか1列そろえばビンゴ！", function (body, ctx) {
    var hud = mkHud(body);
    var big = el("div", "gm-big", "？");
    body.appendChild(big);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(5, 1fr)";
    grid.style.maxWidth = "430px";
    grid.style.margin = "10px auto";
    body.appendChild(grid);
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    var drawBtn = btn("番号を引く", "", draw);
    var newBtn = btn("新しいカード", "ghost", function () { ctx.restart(); });
    row.appendChild(drawBtn); row.appendChild(newBtn);
    body.appendChild(row);
    var hist = el("p", "note", "");
    body.appendChild(hist);

    var card = [], cells = [], pool = [], drawn = [], bingoDone = false;
    for (var c = 0; c < 5; c++) {
      var nums = shuffle(Array.from({ length: 15 }, function (_, i) { return c * 15 + i + 1; })).slice(0, 5);
      for (var r = 0; r < 5; r++) {
        if (!card[r]) card[r] = [];
        card[r][c] = (r === 2 && c === 2) ? 0 : nums[r];
      }
    }
    for (var rr = 0; rr < 5; rr++) {
      cells[rr] = [];
      for (var cc = 0; cc < 5; cc++) {
        var b = el("button", "gm-cell", card[rr][cc] === 0 ? "" : String(card[rr][cc]));
        if (card[rr][cc] === 0) b.innerHTML = icon("star", "#f0a500");
        b.type = "button"; b.disabled = true;
        b.style.minHeight = "52px";
        if (card[rr][cc] === 0) b.classList.add("good");
        cells[rr][cc] = b;
        grid.appendChild(b);
      }
    }
    pool = shuffle(Array.from({ length: 75 }, function (_, i) { return i + 1; }));
    function marked(r, c) { return card[r][c] === 0 || drawn.indexOf(card[r][c]) >= 0; }
    function lines() {
      var L = [];
      for (var i = 0; i < 5; i++) {
        L.push([[i, 0], [i, 1], [i, 2], [i, 3], [i, 4]]);
        L.push([[0, i], [1, i], [2, i], [3, i], [4, i]]);
      }
      L.push([[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]);
      L.push([[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]]);
      return L;
    }
    function draw() {
      if (bingoDone || !pool.length) return;
      var n = pool.pop();
      drawn.push(n);
      big.textContent = String(n);
      beep(700, 0.1);
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        if (card[r][c] === n) cells[r][c].classList.add("good");
      }
      hist.textContent = "出た番号：" + drawn.slice().sort(function (a, b) { return a - b; }).join("、");
      var L = lines(), reach = false;
      for (var i = 0; i < L.length; i++) {
        var cnt = L[i].filter(function (p) { return marked(p[0], p[1]); }).length;
        if (cnt === 5) {
          bingoDone = true;
          hud.setScore("ビンゴ！ " + drawn.length + " 回目でそろったよ");
          sndGood(); beep(1046, 0.25, "sine", 0.14, 0.15);
          drawBtn.disabled = true;
          return;
        }
        if (cnt === 4) reach = true;
      }
      hud.setScore(drawn.length + " 回引いたよ" + (reach ? "　リーチ！" : ""));
      if (reach) hud.setMsg("あと1つでビンゴ！");
    }
    hud.setMsg("番号を引いてね");
  });

  /* 16. 宝探し */
  reg(16, "運系", "gem", "宝探し", "12マスの中に宝が3つ。5回まで開けられるよ。", function (body, ctx) {
    var hud = mkHud(body);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(4, 1fr)";
    var treasures = {};
    shuffle(Array.from({ length: 12 }, function (_, i) { return i; })).slice(0, 3).forEach(function (i) { treasures[i] = true; });
    var tries = 5, found = 0, over = false;
    function update() { hud.setScore("宝 " + found + "／3　残り " + tries + " 回"); }
    for (var i = 0; i < 12; i++) {
      (function (idx) {
        var b = el("button", "gm-cell", "？");
        b.type = "button";
        b.style.minHeight = "64px";
        b.style.fontSize = "1.7rem";
        b.addEventListener("click", function () {
          if (over || b.disabled) return;
          b.disabled = true;
          tries--;
          if (treasures[idx]) {
            b.innerHTML = icon("gem", "#29b6f6");
            b.classList.add("good");
            found++;
            sndGood();
          } else {
            b.innerHTML = icon("stone", "#9a8f7d");
            sndBad();
          }
          update();
          if (found >= 3) {
            over = true;
            hud.setMsg("やった！宝を全部見つけた！");
            sndGood();
          } else if (tries <= 0) {
            over = true;
            hud.setMsg("おわり。宝の場所はここだったよ");
            grid.querySelectorAll(".gm-cell").forEach(function (cell, ci) {
              if (treasures[ci] && !cell.disabled) { cell.innerHTML = icon("gem", "#29b6f6"); cell.style.opacity = "0.55"; }
            });
          }
        });
        grid.appendChild(b);
      })(i);
    }
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    row.appendChild(btn("もう一度", "ghost", function () { ctx.restart(); }));
    body.appendChild(grid);
    body.appendChild(row);
    update();
    hud.setMsg("マスを開けてみてね");
  });

  /* 17. ダーツ */
  reg(17, "運系", "target", "ダーツ", "左右に動く的に、真ん中の＋が重なった瞬間に「投げる」！5回投げて合計点を競おう。", function (body, ctx) {
    var hud = mkHud(body);
    var area = mkArea(body);
    area.style.background = "linear-gradient(180deg,#f7ead2,#efe0c0)";
    var cross = el("div", "", "＋");
    cross.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:2rem;font-weight:800;color:#333;z-index:3;pointer-events:none";
    area.appendChild(cross);
    var board = el("div", "", "");
    board.style.cssText = "position:absolute;width:170px;height:170px;border-radius:50%;top:50%;transform:translate(-50%,-50%);z-index:1;" +
      "background:radial-gradient(circle,#d33 0 16%,#fff 16% 38%,#2b6cb0 38% 62%,#f6e05e 62% 84%,#8a5a3b 84% 100%);border:3px solid #6b4423";
    area.appendChild(board);
    var mark = el("div", "", "");
    mark.innerHTML = icon("mappin", "#e53935");
    mark.style.cssText = "position:absolute;font-size:1.6rem;transform:translate(-50%,-90%);z-index:4;display:none;pointer-events:none";
    area.appendChild(mark);
    var throws = 0, total = 0, t = 0, moving = true, bx = 0;
    ctx.every(30, function () {
      if (!moving) return;
      t += 0.045;
      var W = area.clientWidth || 320;
      bx = W / 2 + Math.sin(t) * (W / 2 - 105);
      board.style.left = bx + "px";
    });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var throwBtn = btn("投げる", "", function () {
      if (!moving || throws >= 5) return;
      moving = false;
      throws++;
      var W = area.clientWidth || 320, H = area.clientHeight || 340;
      var dist = Math.abs(bx - W / 2) + Math.random() * 10;
      var pts = dist <= 18 ? 50 : dist <= 48 ? 25 : dist <= 80 ? 10 : 0;
      total += pts;
      mark.style.display = "";
      mark.style.left = (W / 2) + "px";
      mark.style.top = (H / 2) + "px";
      hud.setScore(throws + " 投目：" + pts + " 点　合計 " + total + " 点");
      if (pts >= 25) sndGood(); else if (pts > 0) sndPop(); else sndBad();
      if (throws >= 5) {
        var nb = setBest("darts", total);
        hud.setMsg("おわり！合計 " + total + " 点 " + bestText("darts", "点") + (nb && total > 0 ? " 新記録！" : ""));
        throwBtn.disabled = true;
      } else {
        ctx.after(900, function () { mark.style.display = "none"; moving = true; });
      }
    });
    var reBtn = btn("もう一度", "ghost", function () { ctx.restart(); });
    row.appendChild(throwBtn); row.appendChild(reBtn);
    body.appendChild(row);
    hud.setScore("5回投げるよ " + bestText("darts", "点"));
    hud.setMsg("＋と的の真ん中が重なったら押してね");
  });

  /* 18. ボウリング */
  reg(18, "運系", "pin", "ボウリング", "方向と強さをタイミングで決めて投げよう。5回投げて倒れたピンの合計を競う。", function (body, ctx) {
    var hud = mkHud(body);
    var area = mkArea(body, true);
    area.style.background = "linear-gradient(180deg,#e9d8b4,#d9bd8a)";
    var pins = [];
    var pinPos = [];
    for (var r = 0; r < 4; r++) {
      for (var j = 0; j <= r; j++) {
        pinPos.push({ x: 50 + (j - r / 2) * 11, y: 26 + r * 34 });
      }
    }
    pinPos.forEach(function (p) {
      var d = el("div", "", "");
      d.innerHTML = icon("pin");
      d.style.cssText = "position:absolute;font-size:1.7rem;transform:translate(-50%,-50%);left:" + p.x + "%;top:" + p.y + "px;transition:transform .4s,opacity .4s";
      area.appendChild(d);
      pins.push(d);
    });
    var ball = el("div", "", "");
    ball.style.cssText = "position:absolute;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 32%,#ff9d94,#d32f2f 72%);transform:translate(-50%,-50%);left:50%;bottom:8px;transition:none";
    area.appendChild(ball);
    var aim = el("div", "", "▼");
    aim.style.cssText = "position:absolute;font-size:1.6rem;color:#333;transform:translate(-50%,0);left:50%;bottom:52px";
    area.appendChild(aim);
    var gaugeWrap = el("div", "");
    gaugeWrap.style.cssText = "height:22px;border:2px solid var(--border);border-radius:999px;overflow:hidden;margin-top:12px;background:#fff";
    var gauge = el("div", "");
    gauge.style.cssText = "height:100%;width:0%;background:linear-gradient(90deg,#7bc47f,#e8a13a,#d33)";
    gaugeWrap.appendChild(gauge);
    body.appendChild(gaugeWrap);
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var actBtn = btn("方向を決める", "", onAction);
    var reBtn = btn("はじめから", "ghost", function () { ctx.restart(); });
    row.appendChild(actBtn); row.appendChild(reBtn);
    body.appendChild(row);

    var phase = "aim", round = 0, total = 0, t = 0, aimOff = 0, power = 0, animId = null;
    animId = ctx.every(30, function () {
      if (phase === "aim") {
        t += 0.05;
        aimOff = Math.sin(t) * 30;
        aim.style.left = (50 + aimOff) + "%";
        ball.style.left = (50 + aimOff) + "%";
      } else if (phase === "power") {
        t += 0.09;
        power = Math.round((Math.sin(t) * 0.5 + 0.5) * 100);
        gauge.style.width = power + "%";
      }
    });
    function onAction() {
      if (phase === "aim") {
        phase = "power";
        t = 0;
        actBtn.textContent = "強さを決める（今 " + power + "）";
        hud.setMsg("バーが動くよ。強いところで押してね");
        var id = ctx.every(30, function () {
          if (phase === "power") actBtn.textContent = "強さを決める（今 " + power + "）";
          else ctx.stopTimer(id);
        });
      } else if (phase === "power") {
        phase = "roll";
        actBtn.disabled = true;
        roll();
      }
    }
    function roll() {
      var startX = 50 + aimOff;
      var drift = aimOff * 0.55 + (Math.random() * 8 - 4);
      var finalX = startX + drift;
      var steps = 0;
      var id = ctx.every(30, function () {
        steps++;
        var p = steps / 18;
        ball.style.bottom = (8 + p * ((area.clientHeight || 380) - 70)) + "px";
        ball.style.left = (startX + drift * p) + "%";
        var bs = Math.round(34 * (1 - p * 0.35)) + "px"; ball.style.width = bs; ball.style.height = bs;
        if (steps >= 18) {
          ctx.stopTimer(id);
          judge(finalX);
        }
      });
    }
    function judge(finalX) {
      var width = 4 + power * 0.42; /* 当たり幅（%） */
      var knocked = 0;
      pins.forEach(function (d, i) {
        if (d.dataset.down) return;
        var inPath = Math.abs(pinPos[i].x - finalX) <= width;
        var reachable = power >= 22 || pinPos[i].y >= 90; /* 弱いと奥まで届かない */
        if (inPath && reachable) {
          d.dataset.down = "1";
          d.style.transform = "translate(-50%,-50%) rotate(80deg)";
          d.style.opacity = "0.45";
          knocked++;
        }
      });
      round++;
      total += knocked;
      if (knocked > 0) sndGood(); else sndBad();
      hud.setScore(round + " 投目：" + knocked + " 本！　合計 " + total + " 本");
      ctx.after(1100, function () {
        if (round >= 5) {
          var nb = setBest("bowling", total);
          hud.setMsg("おわり！合計 " + total + " 本 " + bestText("bowling", "本") + (nb && total > 0 ? " 新記録！" : ""));
          actBtn.textContent = "おわり";
          phase = "done";
          return;
        }
        /* ピンと玉を戻して次の投球 */
        pins.forEach(function (d) { delete d.dataset.down; d.style.transform = "translate(-50%,-50%)"; d.style.opacity = "1"; });
        ball.style.bottom = "8px"; ball.style.width = "34px"; ball.style.height = "34px"; ball.style.left = "50%";
        gauge.style.width = "0%";
        phase = "aim"; t = 0;
        actBtn.disabled = false;
        actBtn.textContent = "方向を決める";
        hud.setMsg("次の投球。方向を決めてね");
      });
    }
    hud.setScore("5回投げるよ " + bestText("bowling", "本"));
    hud.setMsg("▼が左右に動くよ。真ん中で押すと真っすぐ");
  });

  /* ============================================================
     頭脳系
     ============================================================ */

  /* クイズ共通エンジン：questions = [{q, choices, ans}] */
  function mkq(q, choices, ansText) {
    var cs = shuffle(choices);
    return { q: q, choices: cs, ans: cs.indexOf(ansText) };
  }
  function runQuiz(body, ctx, questions) {
    var hud = mkHud(body);
    var qEl = el("div", "gm-big");
    qEl.style.textAlign = "left";
    qEl.style.fontSize = "1.45rem";
    body.appendChild(qEl);
    var chEl = el("div", "gm-choices");
    body.appendChild(chEl);
    var i = 0, score = 0;
    function show() {
      if (i >= questions.length) {
        qEl.textContent = "おわり！";
        chEl.innerHTML = "";
        hud.setScore(score + "／" + questions.length + " 問正解");
        hud.setMsg(score === questions.length ? "全問正解！すごい！" : "よく頑張ったね");
        if (score > 0) sndGood();
        chEl.appendChild(btn("もう一度", "", function () { ctx.restart(); }));
        return;
      }
      var q = questions[i];
      hud.setScore("第 " + (i + 1) + " 問／" + questions.length + " 問　正解 " + score);
      hud.setMsg("");
      qEl.textContent = q.q;
      chEl.innerHTML = "";
      q.choices.forEach(function (c, ci) {
        var b = btn(c, "", function () {
          chEl.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          if (ci === q.ans) {
            score++;
            b.style.background = "var(--secondary)";
            hud.setMsg("○ 正解！");
            sndGood();
          } else {
            b.style.background = "#d66";
            hud.setMsg("× 正解は「" + q.choices[q.ans] + "」");
            sndBad();
          }
          hud.setScore("第 " + (i + 1) + " 問／" + questions.length + " 問　正解 " + score);
          var nb = btn("次の問題へ", "sub", function () { i++; show(); });
          nb.style.marginTop = "8px";
          chEl.appendChild(nb);
        });
        chEl.appendChild(b);
      });
    }
    show();
  }

  /* 19. 神経衰弱 */
  reg(19, "頭脳系", "cards", "神経衰弱", "カードを2枚めくって、同じ絵をそろえよう。6ペア。", function (body, ctx) {
    var hud = mkHud(body);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(4, 1fr)";
    var faces = shuffle(["star", "heart", "circle", "triangle", "diamond", "flower"]);
    var faceColors = { star: "#f0a500", heart: "#ec407a", circle: "#1e88e5", triangle: "#43a047", diamond: "#8e24aa", flower: "#fb8c00" };
    var deck = shuffle(faces.concat(faces));
    var first = null, firstVal = null, lock = false, matched = 0, moves = 0;
    deck.forEach(function (e) {
      var b = el("button", "gm-card");
      b.innerHTML = icon("cardback", "#7a9cc4");
      b.type = "button";
      b.addEventListener("click", function () {
        if (lock || b.classList.contains("open")) return;
        b.classList.add("open");
        b.innerHTML = shapeSvg(e, faceColors[e]);
        sndPop();
        if (!first) { first = b; firstVal = e; return; }
        moves++;
        hud.setScore("めくった回数：" + moves + "　そろった組：" + matched + "／6");
        if (firstVal === e) {
          first = null; firstVal = null;
          matched++;
          sndGood();
          if (matched >= 6) {
            var nb = setBest("memory", moves, true);
            hud.setMsg("クリア！ " + moves + " 回でそろえたよ " + bestText("memory", "回") + (nb ? " 新記録！" : ""));
            sndGood();
          }
        } else {
          lock = true;
          var f = first;
          first = null; firstVal = null;
          ctx.after(800, function () {
            f.classList.remove("open"); f.innerHTML = icon("cardback", "#7a9cc4");
            b.classList.remove("open"); b.innerHTML = icon("cardback", "#7a9cc4");
            lock = false;
          });
        }
      });
      grid.appendChild(b);
    });
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    row.appendChild(btn("はじめから", "ghost", function () { ctx.restart(); }));
    body.appendChild(grid);
    body.appendChild(row);
    hud.setScore("めくった回数：0　そろった組：0／6");
    hud.setMsg(bestText("memory", "回"));
  });

  /* 20. 数当てゲーム */
  reg(20, "頭脳系", "crystal", "数当てゲーム", "1から100の秘密の数を当てよう。ヒントが出るよ。", function (body, ctx) {
    var hud = mkHud(body);
    var secret = 1 + rnd(100), count = 0, over = false;
    var form = el("form");
    form.style.display = "flex";
    form.style.gap = "10px";
    form.style.flexWrap = "wrap";
    var input = el("input", "gm-input");
    input.type = "number"; input.min = "1"; input.max = "100";
    input.placeholder = "1〜100";
    var guessBtn = btn("予想する", "", null);
    guessBtn.type = "submit";
    form.appendChild(input); form.appendChild(guessBtn);
    body.appendChild(form);
    var log = el("ul", "gm-log");
    body.appendChild(log);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (over) return;
      var v = parseInt(input.value, 10);
      if (!(v >= 1 && v <= 100)) { hud.setMsg("1から100の数を入れてね"); return; }
      count++;
      var li = el("li");
      if (v === secret) {
        over = true;
        li.textContent = v + " → 当たり！";
        log.insertBefore(li, log.firstChild);
        var nb = setBest("guess", count, true);
        hud.setScore(count + " 回で当たった！");
        hud.setMsg(bestText("guess", "回") + (nb ? " 新記録！" : ""));
        sndGood();
        guessBtn.disabled = true;
      } else {
        li.textContent = v + (v < secret ? " → もっと大きいよ" : " → もっと小さいよ");
        log.insertBefore(li, log.firstChild);
        hud.setScore("予想 " + count + " 回目");
        beep(v < secret ? 500 : 380, 0.1);
        input.value = "";
        input.focus();
      }
    });
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    row.appendChild(btn("新しい問題", "ghost", function () { ctx.restart(); }));
    body.appendChild(row);
    hud.setMsg("数を入れて「予想する」を押してね " + bestText("guess", "回"));
  });

  /* 21. 計算ドリル */
  reg(21, "頭脳系", "calc", "計算ドリル", "60秒間で計算問題を何問解けるかな？", function (body, ctx) {
    var hud = mkHud(body);
    var prob = el("div", "gm-big", "？");
    prob.style.fontSize = "2.6rem";
    body.appendChild(prob);
    var form = el("form");
    form.style.display = "flex";
    form.style.gap = "10px";
    form.style.flexWrap = "wrap";
    form.style.justifyContent = "center";
    form.style.marginTop = "10px";
    var input = el("input", "gm-input");
    input.type = "number";
    input.placeholder = "答え";
    var ansBtn = btn("答える", "", null);
    ansBtn.type = "submit";
    form.appendChild(input); form.appendChild(ansBtn);
    body.appendChild(form);
    var score = 0, answer = 0, playing = false;
    function newProb() {
      var op = pick(["+", "-", "×", "÷"]);
      var a, b;
      if (op === "+") { a = 2 + rnd(48); b = 2 + rnd(48); answer = a + b; }
      else if (op === "-") { a = 5 + rnd(60); b = rnd(a); answer = a - b; }
      else if (op === "×") { a = 2 + rnd(8); b = 2 + rnd(8); answer = a * b; }
      else { b = 2 + rnd(8); answer = 2 + rnd(8); a = b * answer; }
      prob.textContent = a + " " + op + " " + b + " = ?";
      input.value = "";
      input.focus();
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!playing) return;
      var v = parseInt(input.value, 10);
      if (isNaN(v)) return;
      if (v === answer) { score++; sndGood(); }
      else { hud.setMsg("正解は " + answer + " でした"); sndBad(); }
      hud.setScore("正解 " + score + " 問");
      newProb();
    });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var startBtn = btn("スタート", "", function () {
      if (playing) return;
      playing = true; score = 0;
      hud.setScore("正解 0 問");
      hud.setMsg("");
      startBtn.disabled = true;
      newProb();
      countdown(ctx, 60, function (left) {
        hud.setMsg("残り " + left + " 秒");
      }, function () {
        playing = false;
        var nb = setBest("calc", score);
        prob.textContent = "おわり！";
        hud.setMsg("正解 " + score + " 問 " + bestText("calc", "問") + (nb && score > 0 ? " 新記録！" : ""));
        if (score > 0) sndGood();
        startBtn.disabled = false;
        startBtn.textContent = "もう一度";
      });
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    hud.setMsg("スタートを押してね " + bestText("calc", "問"));
  });

  /* 22. 漢字クイズ */
  reg(22, "頭脳系", "kanji", "漢字クイズ", "漢字の読み方を3択で当てよう。10問。", function (body, ctx) {
    var pool = [
      ["明日", "あした"], ["今日", "きょう"], ["昨日", "きのう"], ["大人", "おとな"],
      ["子供", "こども"], ["電車", "でんしゃ"], ["学校", "がっこう"], ["先生", "せんせい"],
      ["友達", "ともだち"], ["家族", "かぞく"], ["海", "うみ"], ["空", "そら"],
      ["雨", "あめ"], ["雪", "ゆき"], ["花", "はな"], ["犬", "いぬ"],
      ["猫", "ねこ"], ["鳥", "とり"], ["山", "やま"], ["川", "かわ"],
      ["森", "もり"], ["車", "くるま"], ["紙", "かみ"], ["時計", "とけい"]
    ];
    var readings = pool.map(function (p) { return p[1]; });
    var qs = shuffle(pool).slice(0, 10).map(function (p) {
      var others = shuffle(readings.filter(function (r) { return r !== p[1]; })).slice(0, 2);
      return mkq("「" + p[0] + "」の読み方は？", [p[1]].concat(others), p[1]);
    });
    runQuiz(body, ctx, qs);
  });

  /* 23. 英単語クイズ */
  reg(23, "頭脳系", "abc", "英単語クイズ", "日本語に合う英単語を3択で当てよう。10問。", function (body, ctx) {
    var pool = [
      ["りんご", "apple"], ["いぬ", "dog"], ["ねこ", "cat"], ["とり", "bird"],
      ["さかな", "fish"], ["くるま", "car"], ["ほん", "book"], ["がっこう", "school"],
      ["みず", "water"], ["ひ", "fire"], ["やま", "mountain"], ["うみ", "sea"],
      ["そら", "sky"], ["はな", "flower"], ["あめ", "rain"], ["たいよう", "sun"],
      ["つき", "moon"], ["ほし", "star"], ["ともだち", "friend"], ["かぞく", "family"],
      ["うた", "song"], ["もり", "forest"], ["かわ", "river"], ["たべもの", "food"]
    ];
    var words = pool.map(function (p) { return p[1]; });
    var qs = shuffle(pool).slice(0, 10).map(function (p) {
      var others = shuffle(words.filter(function (w) { return w !== p[1]; })).slice(0, 2);
      return mkq("「" + p[0] + "」を英語で言うと？", [p[1]].concat(others), p[1]);
    });
    runQuiz(body, ctx, qs);
  });

  /* 24. 車・プログラミングクイズ */
  reg(24, "頭脳系", "car", "車・プログラミングクイズ", "車とプログラミングのクイズ。10問。", function (body, ctx) {
    var pool = [
      mkq("普通の車のタイヤは何本？", ["4本", "3本", "6本"], "4本"),
      mkq("信号で「止まれ」は何色？", ["赤", "青", "黄"], "赤"),
      mkq("車が曲がるときに光るのは？", ["ウインカー", "ワイパー", "ミラー"], "ウインカー"),
      mkq("車の速さを測る単位は？", ["km/h", "kg", "cm"], "km/h"),
      mkq("車の心臓部で、燃料を燃やして動くものは？", ["エンジン", "タイヤ", "ハンドル"], "エンジン"),
      mkq("止まるためのペダルは？", ["ブレーキ", "アクセル", "クラッチだけ"], "ブレーキ"),
      mkq("速くするためのペダルは？", ["アクセル", "ブレーキ", "サイドブレーキ"], "アクセル"),
      mkq("雨の日に窓を拭くのは？", ["ワイパー", "ウインカー", "ホーン"], "ワイパー"),
      mkq("コンピューターへの命令の集まりを何という？", ["プログラム", "キーボード", "マウス"], "プログラム"),
      mkq("プログラムの間違いを何という？", ["バグ", "ウイルスだけ", "エラー画面"], "バグ"),
      mkq("コンピューターに命令する言葉や記号を何という？", ["コード", "ノート", "シール"], "コード"),
      mkq("ブロックを組み合わせてプログラムを作る学習アプリは？", ["スクラッチ", "ペイント", "カメラ"], "スクラッチ")
    ];
    runQuiz(body, ctx, shuffle(pool).slice(0, 10));
  });

  /* 25. ○×クイズ */
  reg(25, "頭脳系", "marubatsu", "○×クイズ", "正しければ○、間違っていれば×。10問。", function (body, ctx) {
    var pool = [
      ["1時間は60分である", true], ["太陽は東から昇る", true],
      ["氷は温めると水になる", true], ["人間の指は両手で10本ある", true],
      ["信号の青は「進め」の合図", true], ["日本では車は左側を通る", true],
      ["カエルは冬に冬眠する", true], ["プログラムがないとコンピューターは動かない", true],
      ["車のタイヤは3本である", false], ["雨の日は必ず雪が降る", false],
      ["飛行機は空を飛べない", false], ["月は自分で光っている", false],
      ["犬はニャーと鳴く", false], ["魚は陸の上で暮らせる", false]
    ];
    var qs = shuffle(pool).slice(0, 10).map(function (p) {
      return { q: p[0], choices: ["○", "×"], ans: p[1] ? 0 : 1 };
    });
    runQuiz(body, ctx, qs);
  });

  /* 26. なぞなぞ */
  reg(26, "頭脳系", "question", "なぞなぞ", "なぞなぞを3択で当てよう。8問。", function (body, ctx) {
    var qs = shuffle([
      mkq("上から読んでも下から読んでも同じ野菜は？", ["トマト", "きゅうり", "なす"], "トマト"),
      mkq("逆さにすると数が増える数字は？", ["6", "3", "8"], "6"),
      mkq("パンはパンでも食べられないパンは？", ["フライパン", "食パン", "あんパン"], "フライパン"),
      mkq("車は車でも乗れない車は？", ["かざぐるま", "スポーツカー", "バス"], "かざぐるま"),
      mkq("口から出てくるのに食べられないものは？", ["ことば", "おかし", "ジュース"], "ことば"),
      mkq("目があるのに見えないものは？", ["さいころ", "めがね", "とけい"], "さいころ"),
      mkq("足が4本あるのに歩けないものは？", ["つくえ", "いぬ", "うま"], "つくえ"),
      mkq("二つに割ると中から黄色いものが出てくるのは？", ["たまご", "りんご", "すいか"], "たまご")
    ]);
    runQuiz(body, ctx, qs);
  });

  /* 27. しりとり */
  reg(27, "頭脳系", "hira", "しりとり", "コンピューターとしりとり対戦。「ん」で終わると負け。使った言葉は使えないよ。", function (body, ctx) {
    var WORDS = ("あめ あひる あしか あかり いぬ いちご いす いか うま うさぎ うみ うで えび えんぴつ えのぐ おに おかし おと おはし おもち " +
      "かめ かさ かに かぜ かみ きつね きのこ きり きもの くま くも くつ くじら けーき けむり けしごむ こま こめ こあら こおり " +
      "さる さくら さかな さとう しか しろ しお しかく すし すいか すず すな せみ せんせい せなか そら そば そり " +
      "たこ たまご たい たぬき ちず ちょう ちり つき つる つめ つな てがみ てぶくろ てら とり とけい とまと とら " +
      "なす なみ なつ なし にじ にく にわ ぬの ぬりえ ねこ ねずみ ねぎ ねまき のり のこぎり のど " +
      "はな はし はと はる ひる ひも ひかり ひつじ ふね ふく ふで ふろ へび へや へそ ほし ほね ほたる " +
      "まめ まくら まつり まど みず みち みそ みどり むし むら むぎ めがね めだか めし めいろ もも もち もり もみじ " +
      "やま やさい やね やぎ ゆき ゆめ ゆび ゆかた よる よこ よてい らくだ らっぱ らむね らんぷ りんご りす りょこう るり るーる るす れんげ れーす ろうそく ろぼっと わに わた わかめ わら").split(" ");
    var SMALL = { "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "ぁ": "あ", "ぃ": "い", "ぅ": "う", "ぇ": "え", "ぉ": "お", "っ": "つ", "ゎ": "わ" };
    function normLast(w) {
      var s = w;
      while (s.length > 1 && s.charAt(s.length - 1) === "ー") s = s.slice(0, -1);
      var c = s.charAt(s.length - 1);
      return SMALL[c] || c;
    }
    function normFirst(w) {
      var c = w.charAt(0);
      return SMALL[c] || c;
    }
    function toHira(s) {
      return s.replace(/[\u30a1-\u30f6]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0x60); });
    }
    var hud = mkHud(body);
    var log = el("ul", "gm-log");
    body.appendChild(log);
    var form = el("form");
    form.style.display = "flex";
    form.style.gap = "10px";
    form.style.flexWrap = "wrap";
    form.style.marginTop = "10px";
    var input = el("input", "gm-input");
    input.placeholder = "ひらがなで入力";
    var sendBtn = btn("言う", "", null);
    sendBtn.type = "submit";
    form.appendChild(input); form.appendChild(sendBtn);
    body.appendChild(form);
    var row = el("div", "btn-row");
    row.style.marginTop = "10px";
    row.appendChild(btn("まいった（負け）", "ghost", function () { if (!over) endGame(false, "まいった！コンピューターの勝ち"); }));
    body.appendChild(row);

    var used = {}, need = "", over = false, turnCount = 0;
    function addLog(text, cpu) {
      var li = el("li", "", (cpu ? "コンピューター：" : "あなた：") + text);
      log.appendChild(li);
      li.scrollIntoView({ block: "nearest" });
    }
    function cpuSay(word) {
      used[word] = true;
      addLog(word, true);
      need = normLast(word);
      hud.setScore("次は「" + need + "」から始まる言葉");
      hud.setMsg("あなたの番");
      beep(520, 0.09);
    }
    function endGame(win, msg) {
      over = true;
      sendBtn.disabled = true;
      input.disabled = true;
      hud.setMsg(msg + "（" + turnCount + " 回続いたよ）");
      if (win) { setBest("shiritori", turnCount); sndGood(); } else sndBad();
      var nb = getBest("shiritori");
      if (nb != null) hud.setScore("最高記録：" + nb + " 回");
    }
    function cpuTurn() {
      if (over) return;
      var cand = WORDS.filter(function (w) { return normFirst(w) === need && !used[w]; });
      if (!cand.length) { endGame(true, "コンピューターはもう言えない！あなたの勝ち"); return; }
      cpuSay(pick(cand));
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (over) return;
      var w = toHira((input.value || "").trim());
      if (!w) return;
      if (!/^[ぁ-ゖー]+$/.test(w)) { hud.setMsg("ひらがなで入れてね"); sndBad(); return; }
      if (normFirst(w) !== need) { hud.setMsg("「" + need + "」から始まる言葉にしてね"); sndBad(); return; }
      if (used[w]) { hud.setMsg("その言葉はもう使ったよ"); sndBad(); return; }
      used[w] = true;
      turnCount++;
      addLog(w, false);
      input.value = "";
      if (normLast(w) === "ん" || w.charAt(w.length - 1) === "ん") {
        endGame(false, "「ん」で終わったので負け…");
        return;
      }
      need = normLast(w);
      hud.setMsg("コンピューターが考え中…");
      beep(760, 0.09);
      ctx.after(700, cpuTurn);
    });
    var first = pick(WORDS);
    used[first] = true;
    addLog(first, true);
    need = normLast(first);
    hud.setScore("次は「" + need + "」から始まる言葉");
    hud.setMsg("コンピューターから始めるよ " + bestText("shiritori", "回"));
  });

  /* 28. 間違い探し */
  reg(28, "頭脳系", "search", "間違い探し", "左右の絵で違うところが3つ。右の絵で違うところをタップしよう。", function (body, ctx) {
    var hud = mkHud(body);
    var wrap = el("div", "");
    wrap.style.display = "flex";
    wrap.style.gap = "12px";
    wrap.style.flexWrap = "wrap";
    body.appendChild(wrap);
    var set = [
      { s: "circle", c: "#e53935" }, { s: "circle", c: "#fb8c00" }, { s: "diamond", c: "#8e24aa" }, { s: "heart", c: "#ec407a" },
      { s: "star", c: "#f0a500" }, { s: "triangle", c: "#43a047" }, { s: "square", c: "#1e88e5" }, { s: "flower", c: "#ec407a" },
      { s: "crescent", c: "#5e35b1" }, { s: "circle", c: "#1e88e5" }, { s: "heart", c: "#e53935" }, { s: "triangle", c: "#fb8c00" },
      { s: "square", c: "#43a047" }, { s: "star", c: "#fdd835" }, { s: "flower", c: "#8e24aa" }, { s: "diamond", c: "#29b6f6" }
    ];
    var base = [], diffs = {};
    for (var i = 0; i < 20; i++) base.push(pick(set));
    shuffle(Array.from({ length: 20 }, function (_, i) { return i; })).slice(0, 3).forEach(function (idx) {
      var alt = pick(set);
      while (alt === base[idx]) alt = pick(set);
      diffs[idx] = alt;
    });
    function makeGrid(isRight) {
      var grid = el("div", "gm-cells");
      grid.style.gridTemplateColumns = "repeat(5, 1fr)";
      grid.style.flex = "1 1 260px";
      base.forEach(function (e, idx) {
        var b = el("button", "gm-cell");
        var cellItem = isRight && diffs[idx] ? diffs[idx] : e;
        b.innerHTML = shapeSvg(cellItem.s, cellItem.c);
        b.type = "button";
        b.style.minHeight = "50px";
        b.style.fontSize = "1.5rem";
        b.style.padding = "2px";
        if (!isRight) { b.disabled = true; }
        else {
          b.addEventListener("click", function () {
            if (b.disabled) return;
            if (diffs[idx]) {
              b.disabled = true;
              b.classList.add("good");
              found++;
              sndGood();
              hud.setScore("見つけた：" + found + "／3　ミス " + miss + " 回");
              if (found >= 3) {
                var t = sw.now(); sw.stop();
                hud.setMsg("全部見つけた！ " + fmtTime(t) + "　ミス " + miss + " 回");
                sndGood();
              }
            } else {
              miss++;
              b.classList.add("bad");
              sndBad();
              hud.setScore("見つけた：" + found + "／3　ミス " + miss + " 回");
              ctx.after(250, function () { b.classList.remove("bad"); });
            }
          });
        }
        grid.appendChild(b);
      });
      return grid;
    }
    wrap.appendChild(makeGrid(false));
    wrap.appendChild(makeGrid(true));
    var found = 0, miss = 0;
    var sw = stopwatch(ctx, function () {});
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    row.appendChild(btn("新しい問題", "ghost", function () { ctx.restart(); }));
    body.appendChild(row);
    hud.setScore("見つけた：0／3　ミス 0 回");
    hud.setMsg("右の絵をタップしてね");
  });

  /* 29. 記憶ゲーム */
  reg(29, "頭脳系", "pads", "記憶ゲーム", "光った色の順番を覚えて、同じ順番で押そう。だんだん長くなるよ。", function (body, ctx) {
    var hud = mkHud(body);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(2, 1fr)";
    grid.style.maxWidth = "430px";
    grid.style.margin = "0 auto";
    var pads = [];
    var defs = [
      { color: "#e53935", freq: 262, name: "赤" },
      { color: "#1e88e5", freq: 330, name: "青" },
      { color: "#43a047", freq: 392, name: "緑" },
      { color: "#f2c418", freq: 523, name: "黄" }
    ];
    var seq = [], pos = 0, accepting = false, started = false;
    defs.forEach(function (d, i) {
      var b = el("button", "gm-pad", d.name);
      b.type = "button";
      b.style.background = d.color;
      b.addEventListener("click", function () {
        if (!accepting) return;
        flash(i, true);
        if (seq[pos] === i) {
          pos++;
          if (pos >= seq.length) {
            accepting = false;
            hud.setScore("レベル " + seq.length + " クリア！");
            beep(990, 0.15);
            ctx.after(900, nextLevel);
          }
        } else {
          accepting = false;
          var lv = seq.length;
          var nb = setBest("simon", lv - 1);
          hud.setMsg("おしい！レベル " + lv + " で間違えた " + bestText("simon", "") + (nb ? " 新記録！" : ""));
          hud.setScore("ゲームオーバー");
          sndBad();
          startBtn.disabled = false;
          startBtn.textContent = "もう一度";
          started = false;
        }
      });
      pads.push(b);
      grid.appendChild(b);
    });
    body.appendChild(grid);
    function flash(i, sound) {
      pads[i].classList.add("lit");
      if (sound) beep(defs[i].freq, 0.25);
      ctx.after(280, function () { pads[i].classList.remove("lit"); });
    }
    function playSeq() {
      accepting = false;
      pos = 0;
      hud.setMsg("よく見ててね…");
      var i = 0;
      function step() {
        if (i >= seq.length) {
          hud.setMsg("順番に押してね");
          accepting = true;
          return;
        }
        flash(seq[i], true);
        i++;
        ctx.after(560, step);
      }
      ctx.after(500, step);
    }
    function nextLevel() {
      seq.push(rnd(4));
      hud.setScore("レベル " + seq.length);
      playSeq();
    }
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "14px";
    var startBtn = btn("スタート", "", function () {
      if (started) return;
      started = true;
      startBtn.disabled = true;
      seq = [];
      hud.setScore("レベル 1");
      nextLevel();
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    hud.setMsg("スタートを押してね " + bestText("simon", ""));
  });

  /* 30. ぴったりタイマー */
  reg(30, "頭脳系", "clock", "ぴったりタイマー", "10.00秒ぴったりで止めよう。5秒たつと数字が見えなくなるよ。", function (body, ctx) {
    var hud = mkHud(body);
    var disp = el("div", "gm-big", "0.00");
    disp.style.fontSize = "3.4rem";
    disp.style.fontVariantNumeric = "tabular-nums";
    body.appendChild(disp);
    var running = false, startAt = 0, tickId = null;
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var mainBtn = btn("スタート", "", function () {
      if (!running) {
        running = true;
        startAt = Date.now();
        mainBtn.textContent = "ストップ";
        hud.setMsg("10.00秒で止めてね");
        tickId = ctx.every(31, function () {
          var t = (Date.now() - startAt) / 1000;
          disp.textContent = t < 5 ? t.toFixed(2) : "？？.？？";
        });
      } else {
        running = false;
        ctx.stopTimer(tickId);
        var t = (Date.now() - startAt) / 1000;
        var diff = Math.abs(t - 10);
        disp.textContent = t.toFixed(2);
        var d2 = Math.round(diff * 100) / 100;
        var nb = setBest("pittari", d2, true);
        var rank = diff <= 0.1 ? "すごい！ぴったり賞！" : diff <= 0.3 ? "おしい！あと少し" : diff <= 1 ? "なかなか良い勘" : "まだまだこれから";
        hud.setScore("誤差 " + d2 + " 秒　" + rank);
        hud.setMsg(bestText("pittari", "秒") + (nb ? " 新記録！" : ""));
        if (diff <= 0.3) sndGood(); else beep(660, 0.12);
        mainBtn.textContent = "もう一度";
      }
    });
    row.appendChild(mainBtn);
    body.appendChild(row);
    hud.setMsg("スタートを押してね " + bestText("pittari", "秒"));
  });

  /* ============================================================
     定番系
     ============================================================ */

  /* 31. 15パズル */
  reg(31, "定番系", "grid", "15パズル", "空きマスの隣の数字を押して動かし、1から15の順番に並べよう。", function (body, ctx) {
    var hud = mkHud(body);
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(4, 1fr)";
    grid.style.maxWidth = "430px";
    grid.style.margin = "0 auto";
    var tiles = [], btns = [], moves = 0, sw = null, done = false;
    for (var i = 0; i < 16; i++) tiles.push(i); /* 0が空き。最初は完成形 */
    function blank() { return tiles.indexOf(0); }
    function neighbors(idx) {
      var r = Math.floor(idx / 4), c = idx % 4, out = [];
      if (r > 0) out.push(idx - 4);
      if (r < 3) out.push(idx + 4);
      if (c > 0) out.push(idx - 1);
      if (c < 3) out.push(idx + 1);
      return out;
    }
    /* 完成形からランダムに動かして混ぜる（必ず解ける） */
    for (var s = 0; s < 140; s++) {
      var b = blank();
      var ns = neighbors(b);
      var t = tiles[b]; var target = pick(ns);
      tiles[b] = tiles[target]; tiles[target] = t;
    }
    function render() {
      tiles.forEach(function (v, idx) {
        var bt = btns[idx];
        bt.textContent = v === 0 ? "" : String(v);
        bt.style.visibility = v === 0 ? "hidden" : "visible";
        bt.classList.toggle("good", v !== 0 && v === idx + 1);
      });
    }
    tiles.forEach(function (_, idx) {
      var b = el("button", "gm-cell", "");
      b.type = "button";
      b.style.minHeight = "64px";
      b.style.fontSize = "1.5rem";
      b.addEventListener("click", function () {
        if (done || tiles[idx] === 0) return;
        var bl = blank();
        if (neighbors(bl).indexOf(idx) < 0) { sndBad(); return; }
        if (!sw) sw = stopwatch(ctx, function (t) { hud.setScore("手数：" + moves + "　タイム：" + fmtTime(t)); });
        tiles[bl] = tiles[idx]; tiles[idx] = 0;
        moves++;
        sndPop();
        render();
        hud.setScore("手数：" + moves);
        var ok = true;
        for (var i = 0; i < 15; i++) if (tiles[i] !== i + 1) ok = false;
        if (ok) {
          done = true;
          var t = sw.now(); sw.stop();
          var nb = setBest("puzzle15", moves, true);
          hud.setMsg("クリア！ " + moves + " 手・" + fmtTime(t) + " " + bestText("puzzle15", "手") + (nb ? " 新記録！" : ""));
          sndGood();
        }
      });
      btns.push(b);
      grid.appendChild(b);
    });
    render();
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    row.appendChild(btn("混ぜ直す", "ghost", function () { ctx.restart(); }));
    body.appendChild(grid);
    body.appendChild(row);
    hud.setScore("手数：0");
    hud.setMsg("数字を押して動かしてね");
  });

  /* 32. スネークゲーム */
  reg(32, "定番系", "snake", "スネークゲーム", "ヘビを動かしてリンゴを食べよう。壁や自分の体にぶつかると終わり。", function (body, ctx) {
    var hud = mkHud(body);
    var cv = el("canvas", "gm-canvas");
    cv.width = 300; cv.height = 300;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    var CELL = 20, N = 15;
    var snake, dir, nextDir, food, score, alive, timerId = null;
    function placeFood() {
      while (true) {
        var f = { x: rnd(N), y: rnd(N) };
        if (!snake.some(function (s) { return s.x === f.x && s.y === f.y; })) { food = f; return; }
      }
    }
    function draw() {
      g.fillStyle = "#f4f9e8";
      g.fillRect(0, 0, 300, 300);
      var fx = food.x * CELL + 10, fy = food.y * CELL + 10;
      g.fillStyle = "#e53935";
      g.beginPath(); g.arc(fx, fy + 1, 7, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#6d4c41"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(fx, fy - 5); g.quadraticCurveTo(fx + 1, fy - 9, fx + 5, fy - 9); g.stroke();
      g.fillStyle = "#43a047";
      g.beginPath(); g.ellipse(fx + 3.5, fy - 7.5, 3.6, 1.9, -0.5, 0, Math.PI * 2); g.fill();
      snake.forEach(function (s, i) {
        g.fillStyle = i === 0 ? "#2e7d32" : "#66bb6a";
        g.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
      });
    }
    function reset() {
      snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
      dir = { x: 1, y: 0 }; nextDir = dir;
      score = 0; alive = false;
      placeFood();
      draw();
      hud.setScore("スコア：0" + bestText("snake", "点"));
    }
    function step() {
      dir = nextDir;
      var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N ||
          snake.some(function (s) { return s.x === head.x && s.y === head.y; })) {
        alive = false;
        ctx.stopTimer(timerId);
        var nb = setBest("snake", score);
        hud.setMsg("ゲームオーバー… スコア " + score + " " + bestText("snake", "点") + (nb && score > 0 ? " 新記録！" : ""));
        sndBad();
        startBtn.disabled = false;
        startBtn.textContent = "もう一度";
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        hud.setScore("スコア：" + score);
        beep(880, 0.08);
        placeFood();
      } else {
        snake.pop();
      }
      draw();
    }
    function setDir(x, y) {
      if (dir.x === -x && dir.y === -y) return; /* 逆向きは禁止 */
      nextDir = { x: x, y: y };
    }
    var dpad = el("div", "gm-dpad");
    var pos = [
      ["", 0, 0], ["↑", 0, -1], ["", 0, 0],
      ["←", -1, 0], ["", 0, 0], ["→", 1, 0],
      ["", 0, 0], ["↓", 0, 1], ["", 0, 0]
    ];
    pos.forEach(function (p) {
      if (!p[0]) { dpad.appendChild(el("span", "sp")); return; }
      dpad.appendChild(btn(p[0], "", function () { setDir(p[1], p[2]); }));
    });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var startBtn = btn("スタート", "", function () {
      if (alive) return;
      reset();
      alive = true;
      startBtn.disabled = true;
      timerId = ctx.every(170, step);
    });
    row.appendChild(startBtn);
    body.appendChild(dpad);
    body.appendChild(row);
    reset();
    hud.setMsg("スタートを押してね。ボタンで方向を変えるよ");
  });

  /* 33. ブロック崩し */
  reg(33, "定番系", "bricks", "ブロック崩し", "バーを左右に動かしてボールを打ち返し、ブロックを全部壊そう。", function (body, ctx) {
    var hud = mkHud(body);
    var cv = el("canvas", "gm-canvas");
    cv.width = 320; cv.height = 420;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    var W = 320, H = 420;
    var paddle = { x: W / 2, w: 78, h: 12, y: H - 26 };
    var ball = { x: W / 2, y: paddle.y - 10, r: 8, vx: 2.6, vy: -3.2 };
    var bricks = [], rows = 5, cols = 6, score = 0, lives = 3, playing = false, launched = false, over = false;
    var bColors = ["#e57373", "#ffb74d", "#fff176", "#81c784", "#64b5f6"];
    function buildBricks() {
      bricks = [];
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        bricks.push({ x: 12 + c * 50, y: 46 + r * 24, w: 46, h: 18, alive: true, color: bColors[r] });
      }
    }
    buildBricks();
    function resetBall() {
      ball.x = paddle.x; ball.y = paddle.y - 10;
      ball.vx = 2.6 * (Math.random() < 0.5 ? -1 : 1); ball.vy = -3.2;
      launched = false;
    }
    function draw() {
      g.clearRect(0, 0, W, H);
      bricks.forEach(function (b) {
        if (!b.alive) return;
        g.fillStyle = b.color;
        g.fillRect(b.x, b.y, b.w, b.h);
        g.strokeStyle = "rgba(0,0,0,.15)";
        g.strokeRect(b.x, b.y, b.w, b.h);
      });
      g.fillStyle = "#5d4037";
      g.fillRect(paddle.x - paddle.w / 2, paddle.y, paddle.w, paddle.h);
      g.beginPath();
      g.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      g.fillStyle = "#d33";
      g.fill();
    }
    draw();
    function movePaddle(clientX) {
      var rect = cv.getBoundingClientRect();
      var x = (clientX - rect.left) * (W / rect.width);
      paddle.x = clamp(x, paddle.w / 2, W - paddle.w / 2);
      if (!launched) ball.x = paddle.x;
    }
    cv.addEventListener("pointermove", function (e) { movePaddle(e.clientX); });
    cv.addEventListener("pointerdown", function (e) {
      movePaddle(e.clientX);
      if (playing && !launched) launched = true;
    });
    ctx.raf(function () {
      if (!playing || over) { draw(); return; }
      if (launched) {
        ball.x += ball.vx; ball.y += ball.vy;
        if (ball.x < ball.r) { ball.x = ball.r; ball.vx *= -1; }
        if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx *= -1; }
        if (ball.y < ball.r) { ball.y = ball.r; ball.vy *= -1; }
        if (ball.vy > 0 && ball.y + ball.r >= paddle.y && ball.y + ball.r <= paddle.y + paddle.h + 6 &&
            ball.x >= paddle.x - paddle.w / 2 - ball.r && ball.x <= paddle.x + paddle.w / 2 + ball.r) {
          var rel = (ball.x - paddle.x) / (paddle.w / 2);
          var sp = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
          var ang = rel * 1.0; /* 最大約57度 */
          ball.vx = sp * Math.sin(ang);
          ball.vy = -Math.abs(sp * Math.cos(ang));
          ball.y = paddle.y - ball.r;
          beep(440, 0.05, "square", 0.06);
        }
        for (var i = 0; i < bricks.length; i++) {
          var b = bricks[i];
          if (!b.alive) continue;
          if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
            b.alive = false;
            ball.vy *= -1;
            score += 10;
            hud.setScore("スコア：" + score + "　残りライフ：" + lives);
            beep(760, 0.05, "square", 0.07);
            break;
          }
        }
        if (bricks.every(function (b) { return !b.alive; })) {
          over = true;
          score += 100;
          var nb = setBest("breakout", score);
          hud.setScore("スコア：" + score);
          hud.setMsg("全部壊した！ " + bestText("breakout", "点") + (nb ? " 新記録！" : ""));
          sndGood();
          startBtn.disabled = false;
          startBtn.textContent = "もう一度";
        }
        if (ball.y - ball.r > H) {
          lives--;
          hud.setScore("スコア：" + score + "　残りライフ：" + lives);
          sndBad();
          if (lives <= 0) {
            over = true;
            var nb2 = setBest("breakout", score);
            hud.setMsg("ゲームオーバー… スコア " + score + " " + bestText("breakout", "点") + (nb2 && score > 0 ? " 新記録！" : ""));
            startBtn.disabled = false;
            startBtn.textContent = "もう一度";
          } else {
            resetBall();
          }
        }
      }
      draw();
    });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var startBtn = btn("スタート", "", function () {
      score = 0; lives = 3; over = false;
      buildBricks();
      paddle.x = W / 2;
      resetBall();
      playing = true;
      launched = false;
      hud.setScore("スコア：0　残りライフ：3");
      hud.setMsg("バーを動かして、タップでボール発射");
      startBtn.disabled = true;
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    hud.setScore("スコア：0　残りライフ：3");
    hud.setMsg("スタートを押してね " + bestText("breakout", "点"));
  });

  /* 34. ピンポン */
  reg(34, "定番系", "pong", "ピンポン", "下のバーを動かして打ち返そう。コンピューターと対戦、先に5点で勝ち。", function (body, ctx) {
    var hud = mkHud(body);
    var cv = el("canvas", "gm-canvas");
    cv.width = 320; cv.height = 420;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    var W = 320, H = 420;
    var pw = 78, ph = 12;
    var player = { x: W / 2 }, cpu = { x: W / 2 };
    var ball = { x: W / 2, y: H / 2, vx: 2.2, vy: 3 };
    var myScore = 0, cpuScore = 0, playing = false, over = false, waitUntil = 0;
    function draw() {
      g.clearRect(0, 0, W, H);
      g.strokeStyle = "#ccc";
      g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
      g.setLineDash([]);
      g.fillStyle = "#2b6cb0";
      g.fillRect(cpu.x - pw / 2, 14, pw, ph);
      g.fillStyle = "#c53030";
      g.fillRect(player.x - pw / 2, H - 14 - ph, pw, ph);
      g.beginPath();
      g.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
      g.fillStyle = "#333";
      g.fill();
      g.font = "800 22px sans-serif";
      g.textAlign = "center";
      g.fillStyle = "#2b6cb0";
      g.fillText(String(cpuScore), W - 26, H / 2 - 12);
      g.fillStyle = "#c53030";
      g.fillText(String(myScore), W - 26, H / 2 + 32);
    }
    function resetBall(dirUp) {
      ball.x = W / 2; ball.y = H / 2;
      ball.vx = 2.2 * (Math.random() < 0.5 ? -1 : 1);
      ball.vy = 3 * (dirUp ? -1 : 1);
      waitUntil = performance.now() + 700;
    }
    function movePaddle(clientX) {
      var rect = cv.getBoundingClientRect();
      var x = (clientX - rect.left) * (W / rect.width);
      player.x = clamp(x, pw / 2, W - pw / 2);
    }
    cv.addEventListener("pointermove", function (e) { movePaddle(e.clientX); });
    cv.addEventListener("pointerdown", function (e) { movePaddle(e.clientX); });
    ctx.raf(function (t) {
      if (playing && !over && t > waitUntil) {
        /* CPU：ボールが上向きのとき追う */
        if (ball.vy < 0) {
          var d = ball.x - cpu.x;
          cpu.x += clamp(d, -2.4, 2.4);
        } else {
          cpu.x += clamp(W / 2 - cpu.x, -1, 1);
        }
        cpu.x = clamp(cpu.x, pw / 2, W - pw / 2);
        ball.x += ball.vx; ball.y += ball.vy;
        if (ball.x < 8) { ball.x = 8; ball.vx *= -1; }
        if (ball.x > W - 8) { ball.x = W - 8; ball.vx *= -1; }
        /* CPUバー（上） */
        if (ball.vy < 0 && ball.y - 8 <= 14 + ph && ball.y - 8 >= 6 && Math.abs(ball.x - cpu.x) <= pw / 2 + 8) {
          ball.vy = Math.abs(ball.vy) * 1.03;
          ball.vx += (ball.x - cpu.x) * 0.04;
          beep(500, 0.05, "square", 0.06);
        }
        /* 自分バー（下） */
        if (ball.vy > 0 && ball.y + 8 >= H - 14 - ph && ball.y + 8 <= H - 6 && Math.abs(ball.x - player.x) <= pw / 2 + 8) {
          ball.vy = -Math.abs(ball.vy) * 1.03;
          ball.vx += (ball.x - player.x) * 0.04;
          ball.vx = clamp(ball.vx, -4.5, 4.5);
          beep(660, 0.05, "square", 0.06);
        }
        if (ball.y < -12) {
          myScore++;
          hud.setScore("あなた " + myScore + " ― " + cpuScore + " コンピューター");
          sndGood();
          if (myScore >= 5) { over = true; hud.setMsg("あなたの勝ち！"); startBtn.disabled = false; startBtn.textContent = "もう一度"; }
          else resetBall(false);
        } else if (ball.y > H + 12) {
          cpuScore++;
          hud.setScore("あなた " + myScore + " ― " + cpuScore + " コンピューター");
          sndBad();
          if (cpuScore >= 5) { over = true; hud.setMsg("コンピューターの勝ち…また挑戦してね"); startBtn.disabled = false; startBtn.textContent = "もう一度"; }
          else resetBall(true);
        }
      }
      draw();
    });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var startBtn = btn("スタート", "", function () {
      myScore = 0; cpuScore = 0; over = false; playing = true;
      player.x = W / 2; cpu.x = W / 2;
      resetBall(Math.random() < 0.5);
      hud.setScore("あなた 0 ― 0 コンピューター");
      hud.setMsg("バーを左右に動かしてね");
      startBtn.disabled = true;
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    draw();
    hud.setScore("あなた 0 ― 0 コンピューター");
    hud.setMsg("スタートを押してね。先に5点で勝ち");
  });

  /* 35. テトリス風ブロック落とし */
  reg(35, "定番系", "blocks", "ブロック落とし", "落ちてくるブロックを並べて、横1列そろえると消えるよ。", function (body, ctx) {
    var hud = mkHud(body);
    var COLS = 10, ROWS = 18, CELL = 18;
    var cv = el("canvas", "gm-canvas");
    cv.width = COLS * CELL; cv.height = ROWS * CELL;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    var SHAPES = [
      { c: "#e57373", m: [[1, 1, 1, 1]] },
      { c: "#ffb74d", m: [[1, 1], [1, 1]] },
      { c: "#e8c832", m: [[0, 1, 0], [1, 1, 1]] },
      { c: "#81c784", m: [[0, 1, 1], [1, 1, 0]] },
      { c: "#64b5f6", m: [[1, 1, 0], [0, 1, 1]] },
      { c: "#ba68c8", m: [[1, 0, 0], [1, 1, 1]] },
      { c: "#f06292", m: [[0, 0, 1], [1, 1, 1]] }
    ];
    var grid, cur, score, lines, playing = false, over = false;
    function newGrid() {
      grid = [];
      for (var r = 0; r < ROWS; r++) { grid.push(new Array(COLS).fill(0)); }
    }
    newGrid();
    function fits(m, px, py) {
      for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        var x = px + c, y = py + r;
        if (x < 0 || x >= COLS || y >= ROWS) return false;
        if (y >= 0 && grid[y][x]) return false;
      }
      return true;
    }
    function spawn() {
      var s = pick(SHAPES);
      cur = { m: s.m.map(function (row) { return row.slice(); }), c: s.c, x: Math.floor((COLS - s.m[0].length) / 2), y: 0 };
      if (!fits(cur.m, cur.x, cur.y)) {
        over = true; playing = false;
        var nb = setBest("blocks", score);
        hud.setMsg("ゲームオーバー… スコア " + score + " " + bestText("blocks", "点") + (nb && score > 0 ? " 新記録！" : ""));
        sndBad();
        startBtn.disabled = false;
        startBtn.textContent = "もう一度";
      }
    }
    function lock() {
      for (var r = 0; r < cur.m.length; r++) for (var c = 0; c < cur.m[r].length; c++) {
        if (cur.m[r][c] && cur.y + r >= 0) grid[cur.y + r][cur.x + c] = cur.c;
      }
      var cleared = 0;
      for (var y = ROWS - 1; y >= 0; y--) {
        if (grid[y].every(function (v) { return v; })) {
          grid.splice(y, 1);
          grid.unshift(new Array(COLS).fill(0));
          cleared++;
          y++;
        }
      }
      if (cleared) {
        lines += cleared;
        score += cleared * 100;
        hud.setScore("スコア：" + score + "　消した列：" + lines);
        sndGood();
      } else {
        beep(300, 0.05, "square", 0.06);
      }
      spawn();
    }
    function stepDown() {
      if (!playing || over) return;
      if (fits(cur.m, cur.x, cur.y + 1)) cur.y++;
      else lock();
      draw();
    }
    function rotate(m) {
      var out = [];
      for (var c = 0; c < m[0].length; c++) {
        var row = [];
        for (var r = m.length - 1; r >= 0; r--) row.push(m[r][c]);
        out.push(row);
      }
      return out;
    }
    function draw() {
      g.fillStyle = "#20242e";
      g.fillRect(0, 0, cv.width, cv.height);
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
        if (grid[r][c]) {
          g.fillStyle = grid[r][c];
          g.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
        } else {
          g.fillStyle = "rgba(255,255,255,.05)";
          g.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
        }
      }
      if (cur && !over) {
        g.fillStyle = cur.c;
        for (var rr = 0; rr < cur.m.length; rr++) for (var cc = 0; cc < cur.m[rr].length; cc++) {
          if (cur.m[rr][cc]) g.fillRect((cur.x + cc) * CELL + 1, (cur.y + rr) * CELL + 1, CELL - 2, CELL - 2);
        }
      }
    }
    draw();
    var ctr = el("div", "gm-dpad");
    ctr.style.gridTemplateColumns = "repeat(4, 76px)";
    ctr.style.gridTemplateRows = "58px";
    [["←", function () { if (playing && fits(cur.m, cur.x - 1, cur.y)) { cur.x--; draw(); } }],
     ["回転", function () {
       if (!playing) return;
       var m2 = rotate(cur.m);
       if (fits(m2, cur.x, cur.y)) cur.m = m2;
       else if (fits(m2, cur.x - 1, cur.y)) { cur.m = m2; cur.x--; }
       else if (fits(m2, cur.x + 1, cur.y)) { cur.m = m2; cur.x++; }
       draw();
     }],
     ["→", function () { if (playing && fits(cur.m, cur.x + 1, cur.y)) { cur.x++; draw(); } }],
     ["落とす", function () {
       if (!playing || over) return;
       while (fits(cur.m, cur.x, cur.y + 1)) cur.y++;
       lock();
       draw();
     }]].forEach(function (p) { ctr.appendChild(btn(p[0], "", p[1])); });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var downBtn = btn("↓ 1つ下げる", "sub", function () { stepDown(); });
    var startBtn = btn("スタート", "", function () {
      newGrid();
      score = 0; lines = 0; over = false; playing = true;
      spawn();
      hud.setScore("スコア：0　消した列：0");
      hud.setMsg("ボタンで動かしてね");
      draw();
      startBtn.disabled = true;
    });
    row.appendChild(downBtn); row.appendChild(startBtn);
    body.appendChild(ctr);
    body.appendChild(row);
    ctx.every(550, function () { if (playing && !over) stepDown(); });
    hud.setScore("スコア：0　消した列：0");
    hud.setMsg("スタートを押してね " + bestText("blocks", "点"));
  });

  /* 36. 地雷探し */
  reg(36, "定番系", "mine", "地雷探し", "地雷を踏まないようにマスを開けよう。数字は周りの地雷の数。旗モードで旗を立てられる。", function (body, ctx) {
    var hud = mkHud(body);
    var N = 8, MINES = 10;
    var grid = el("div", "gm-cells");
    grid.style.gridTemplateColumns = "repeat(8, 1fr)";
    grid.style.maxWidth = "430px";
    grid.style.margin = "0 auto";
    var btns = [], started = false, over = false, flagMode = false;
    var mines = {}, revealed = {}, flags = {}, revealedCount = 0;
    var numColors = ["", "#1e88e5", "#43a047", "#e53935", "#5e35b1", "#ef6c00", "#00897b", "#6d4c41", "#424242"];
    function idx(r, c) { return r * N + c; }
    function neighbors(i) {
      var r = Math.floor(i / N), c = i % N, out = [];
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        var rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < N && cc >= 0 && cc < N) out.push(idx(rr, cc));
      }
      return out;
    }
    function placeMines(safe) {
      var banned = {};
      banned[safe] = true;
      neighbors(safe).forEach(function (i) { banned[i] = true; });
      var placed = 0;
      while (placed < MINES) {
        var i = rnd(N * N);
        if (mines[i] || banned[i]) continue;
        mines[i] = true;
        placed++;
      }
    }
    function countAround(i) {
      return neighbors(i).filter(function (n) { return mines[n]; }).length;
    }
    function reveal(i) {
      if (revealed[i] || flags[i] || over) return;
      if (!started) { placeMines(i); started = true; }
      if (mines[i]) {
        over = true;
        btns[i].innerHTML = icon("mine", "#455a64");
        btns[i].classList.add("bad");
        for (var k in mines) { if (!revealed[k]) btns[k].innerHTML = icon("mine", "#455a64"); }
        hud.setMsg("ドカン…地雷だった。もう一度挑戦してね");
        sndBad();
        return;
      }
      /* 0の周りはまとめて開く */
      var stack = [i];
      while (stack.length) {
        var cur = stack.pop();
        if (revealed[cur] || flags[cur] || mines[cur]) continue;
        revealed[cur] = true;
        revealedCount++;
        var cnt = countAround(cur);
        var b = btns[cur];
        b.disabled = true;
        b.classList.add("good");
        b.textContent = cnt ? String(cnt) : "";
        if (cnt) b.style.color = numColors[cnt];
        if (cnt === 0) neighbors(cur).forEach(function (n) { if (!revealed[n]) stack.push(n); });
      }
      hud.setScore("開けたマス：" + revealedCount + "／" + (N * N - MINES));
      if (revealedCount >= N * N - MINES) {
        over = true;
        hud.setMsg("クリア！地雷を全部よけたよ");
        sndGood();
      }
    }
    function toggleFlag(i) {
      if (revealed[i] || over) return;
      flags[i] = !flags[i];
      btns[i].innerHTML = flags[i] ? icon("flagcell", "#e53935") : "？";
      beep(flags[i] ? 700 : 400, 0.06);
    }
    for (var i = 0; i < N * N; i++) {
      (function (i) {
        var b = el("button", "gm-cell", "？");
        b.type = "button";
        b.style.minHeight = "46px";
        b.style.fontSize = "1.15rem";
        b.style.padding = "2px";
        var pressTimer = null, longPressed = false;
        b.addEventListener("pointerdown", function () {
          longPressed = false;
          pressTimer = setTimeout(function () { longPressed = true; toggleFlag(i); }, 450);
        });
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (evn) {
          b.addEventListener(evn, function () { if (pressTimer) clearTimeout(pressTimer); });
        });
        b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
        b.addEventListener("click", function () {
          if (longPressed) { longPressed = false; return; }
          if (flagMode) toggleFlag(i);
          else reveal(i);
        });
        btns.push(b);
        grid.appendChild(b);
      })(i);
    }
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    var flagBtn = btn("旗モード：オフ", "ghost", function () {
      flagMode = !flagMode;
      flagBtn.textContent = "旗モード：" + (flagMode ? "オン" : "オフ");
      flagBtn.classList.toggle("sub", flagMode);
    });
    row.appendChild(flagBtn);
    row.appendChild(btn("はじめから", "ghost", function () { ctx.restart(); }));
    body.appendChild(grid);
    body.appendChild(row);
    hud.setScore("開けたマス：0／" + (N * N - MINES));
    hud.setMsg("最初のマスは安全だよ。長押しでも旗が立つよ");
  });

  /* 37. 迷路 */
  reg(37, "定番系", "maze", "迷路", "自動で作られる迷路。青い丸を動かしてゴールの旗まで行こう。", function (body, ctx) {
    var hud = mkHud(body);
    var W = 10, H = 10, CELL = 30;
    var cv = el("canvas", "gm-canvas");
    cv.width = W * CELL; cv.height = H * CELL;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    /* walls[r][c] = [上, 右, 下, 左] */
    var walls = [], visited = [];
    for (var r = 0; r < H; r++) {
      walls.push([]); visited.push([]);
      for (var c = 0; c < W; c++) { walls[r].push([true, true, true, true]); visited[r].push(false); }
    }
    var stack = [[0, 0]];
    visited[0][0] = true;
    var DIRS = [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]]; /* dr, dc, 壁, 相手の壁 */
    while (stack.length) {
      var curPos = stack[stack.length - 1];
      var cr = curPos[0], cc = curPos[1];
      var opts = DIRS.filter(function (d) {
        var nr = cr + d[0], nc = cc + d[1];
        return nr >= 0 && nr < H && nc >= 0 && nc < W && !visited[nr][nc];
      });
      if (!opts.length) { stack.pop(); continue; }
      var d = pick(opts);
      var nr2 = cr + d[0], nc2 = cc + d[1];
      walls[cr][cc][d[2]] = false;
      walls[nr2][nc2][d[3]] = false;
      visited[nr2][nc2] = true;
      stack.push([nr2, nc2]);
    }
    var px = 0, py = 0, sw = null, done = false;
    function draw() {
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = "#fffdf4";
      g.fillRect(0, 0, cv.width, cv.height);
      var gx = (W - 1) * CELL, gy = (H - 1) * CELL;
      g.strokeStyle = "#6d4c41"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(gx + 9, gy + 26); g.lineTo(gx + 9, gy + 5); g.stroke();
      for (var fr = 0; fr < 2; fr++) for (var fc = 0; fc < 3; fc++) {
        g.fillStyle = (fr + fc) % 2 ? "#ffffff" : "#333333";
        g.fillRect(gx + 9 + fc * 5, gy + 5 + fr * 5, 5, 5);
      }
      g.strokeStyle = "#999999"; g.lineWidth = 1; g.strokeRect(gx + 9, gy + 5, 15, 10);
      g.strokeStyle = "#5d4037";
      g.lineWidth = 3;
      g.beginPath();
      for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) {
        var x = c * CELL, y = r * CELL, w = walls[r][c];
        if (w[0]) { g.moveTo(x, y); g.lineTo(x + CELL, y); }
        if (w[1]) { g.moveTo(x + CELL, y); g.lineTo(x + CELL, y + CELL); }
        if (w[2]) { g.moveTo(x, y + CELL); g.lineTo(x + CELL, y + CELL); }
        if (w[3]) { g.moveTo(x, y); g.lineTo(x, y + CELL); }
      }
      g.stroke();
      g.beginPath();
      g.arc(px * CELL + CELL / 2, py * CELL + CELL / 2, 10, 0, Math.PI * 2);
      g.fillStyle = "#1e88e5";
      g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
    }
    function move(dr, dc) {
      if (done) return;
      var w = walls[py][px];
      if (dr === -1 && w[0]) return;
      if (dr === 1 && w[2]) return;
      if (dc === -1 && w[3]) return;
      if (dc === 1 && w[1]) return;
      if (!sw) sw = stopwatch(ctx, function (t) { hud.setMsg("タイム：" + fmtTime(t)); });
      px += dc; py += dr;
      sndPop();
      draw();
      if (px === W - 1 && py === H - 1) {
        done = true;
        var t = sw.now(); sw.stop();
        var nb = setBest("maze", Math.round(t * 10) / 10, true);
        hud.setScore("ゴール！ " + fmtTime(t));
        hud.setMsg(bestText("maze", "秒") + (nb ? " 新記録！" : ""));
        sndGood();
      }
    }
    draw();
    var dpad = el("div", "gm-dpad");
    [["", 0, 0], ["↑", -1, 0], ["", 0, 0], ["←", 0, -1], ["", 0, 0], ["→", 0, 1], ["", 0, 0], ["↓", 1, 0], ["", 0, 0]].forEach(function (p) {
      if (!p[0]) { dpad.appendChild(el("span", "sp")); return; }
      dpad.appendChild(btn(p[0], "", function () { move(p[1], p[2]); }));
    });
    body.appendChild(dpad);
    var tx = null, ty = null;
    cv.addEventListener("touchstart", function (e) {
      var t = e.touches[0];
      tx = t.clientX; ty = t.clientY;
    }, { passive: true });
    cv.addEventListener("touchend", function (e) {
      if (tx == null) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - tx, dy = t.clientY - ty;
      tx = ty = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(0, dx > 0 ? 1 : -1);
      else move(dy > 0 ? 1 : -1, 0);
    }, { passive: true });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "10px";
    row.appendChild(btn("新しい迷路", "ghost", function () { ctx.restart(); }));
    body.appendChild(row);
    hud.setMsg("ボタンかスワイプで動かしてね " + bestText("maze", "秒"));
  });

  /* 38. 絵のスライドパズル */
  reg(38, "定番系", "picture", "絵のスライドパズル", "風景の絵を9つに分けたスライドパズル。空きの隣を押して動かし、絵を完成させよう。", function (body, ctx) {
    var hud = mkHud(body);
    var SIZE = 270, T = 90;
    /* 見本の絵を裏で描く */
    var off = document.createElement("canvas");
    off.width = SIZE; off.height = SIZE;
    var o = off.getContext("2d");
    var grad = o.createLinearGradient(0, 0, 0, SIZE);
    grad.addColorStop(0, "#7ec8f7"); grad.addColorStop(0.62, "#d8f1fd"); grad.addColorStop(0.62, "#8fce6e"); grad.addColorStop(1, "#5da244");
    o.fillStyle = grad; o.fillRect(0, 0, SIZE, SIZE);
    o.fillStyle = "#ffd83b";
    o.beginPath(); o.arc(228, 46, 24, 0, Math.PI * 2); o.fill();
    o.strokeStyle = "#f2b705"; o.lineWidth = 3;
    for (var ri = 0; ri < 8; ri++) {
      var a = ri * Math.PI / 4;
      o.beginPath();
      o.moveTo(228 + Math.cos(a) * 30, 46 + Math.sin(a) * 30);
      o.lineTo(228 + Math.cos(a) * 40, 46 + Math.sin(a) * 40);
      o.stroke();
    }
    o.fillStyle = "#ffffff";
    [[60, 44], [120, 30], [40, 90]].forEach(function (p) {
      o.beginPath();
      o.ellipse(p[0], p[1], 26, 12, 0, 0, Math.PI * 2);
      o.ellipse(p[0] + 18, p[1] + 3, 18, 9, 0, 0, Math.PI * 2);
      o.fill();
    });
    o.fillStyle = "#7a9a5b";
    o.beginPath(); o.moveTo(0, 168); o.lineTo(80, 96); o.lineTo(160, 168); o.closePath(); o.fill();
    o.fillStyle = "#5b84a8";
    o.beginPath(); o.moveTo(120, 168); o.lineTo(200, 92); o.lineTo(270, 160); o.lineTo(270, 168); o.closePath(); o.fill();
    o.fillStyle = "#ffffff";
    o.beginPath(); o.moveTo(188, 104); o.lineTo(200, 92); o.lineTo(212, 104); o.lineTo(204, 110); o.lineTo(196, 110); o.closePath(); o.fill();
    /* 小さな家 */
    o.fillStyle = "#fff4d6"; o.fillRect(28, 196, 52, 40);
    o.fillStyle = "#d94f3d";
    o.beginPath(); o.moveTo(20, 198); o.lineTo(54, 172); o.lineTo(88, 198); o.closePath(); o.fill();
    o.fillStyle = "#6d4c41"; o.fillRect(46, 212, 16, 24);
    /* 川 */
    o.strokeStyle = "#4aa3e8"; o.lineWidth = 13; o.lineCap = "round";
    o.beginPath(); o.moveTo(150, 270); o.quadraticCurveTo(180, 226, 214, 196); o.stroke();

    var topRow = el("div", "");
    topRow.style.display = "flex";
    topRow.style.gap = "14px";
    topRow.style.flexWrap = "wrap";
    topRow.style.justifyContent = "center";
    topRow.style.alignItems = "flex-start";
    var cv = el("canvas", "gm-canvas");
    cv.width = SIZE; cv.height = SIZE;
    topRow.appendChild(cv);
    var refWrap = el("div", "gm-center");
    var refCv = el("canvas", "gm-canvas");
    refCv.width = 90; refCv.height = 90;
    refCv.getContext("2d").drawImage(off, 0, 0, 90, 90);
    refWrap.appendChild(refCv);
    refWrap.appendChild(el("div", "gm-msg", "見本"));
    topRow.appendChild(refWrap);
    body.appendChild(topRow);
    var g = cv.getContext("2d");
    var tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0], moves = 0, done = false;
    function blankIdx() { return tiles.indexOf(0); }
    function adj(i) {
      var r = Math.floor(i / 3), c = i % 3, out = [];
      if (r > 0) out.push(i - 3);
      if (r < 2) out.push(i + 3);
      if (c > 0) out.push(i - 1);
      if (c < 2) out.push(i + 1);
      return out;
    }
    for (var s = 0; s < 90; s++) {
      var b = blankIdx(), t = pick(adj(b));
      tiles[b] = tiles[t]; tiles[t] = 0;
    }
    function draw() {
      for (var i = 0; i < 9; i++) {
        var dx = (i % 3) * T, dy = Math.floor(i / 3) * T, v = tiles[i];
        if (v === 0) {
          g.fillStyle = "#e8e2d2";
          g.fillRect(dx, dy, T, T);
        } else {
          var sx = ((v - 1) % 3) * T, sy = Math.floor((v - 1) / 3) * T;
          g.drawImage(off, sx, sy, T, T, dx, dy, T, T);
          g.fillStyle = "rgba(0,0,0,.35)";
          g.font = "700 13px sans-serif";
          g.textAlign = "left";
          g.fillText(String(v), dx + 5, dy + 17);
        }
        g.strokeStyle = "#fff";
        g.lineWidth = 2;
        g.strokeRect(dx + 1, dy + 1, T - 2, T - 2);
      }
    }
    draw();
    cv.addEventListener("pointerdown", function (e) {
      if (done) return;
      var rect = cv.getBoundingClientRect();
      var x = (e.clientX - rect.left) * (SIZE / rect.width);
      var y = (e.clientY - rect.top) * (SIZE / rect.height);
      var idx = Math.floor(y / T) * 3 + Math.floor(x / T);
      var bl = blankIdx();
      if (adj(bl).indexOf(idx) < 0) { sndBad(); return; }
      tiles[bl] = tiles[idx]; tiles[idx] = 0;
      moves++;
      sndPop();
      draw();
      hud.setScore("手数：" + moves);
      var ok = true;
      for (var i = 0; i < 8; i++) if (tiles[i] !== i + 1) ok = false;
      if (ok) {
        done = true;
        hud.setMsg("絵が完成した！ " + moves + " 手");
        sndGood();
      }
    });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    row.appendChild(btn("混ぜ直す", "ghost", function () { ctx.restart(); }));
    body.appendChild(row);
    hud.setScore("手数：0");
    hud.setMsg("タイルを押して動かしてね。隅の小さい数字が元の場所の目印");
  });

  /* 39. おはじき */
  reg(39, "定番系", "disc", "おはじき", "赤いおはじきを引っ張ってはじき、相手のおはじきを輪の外に出そう。5回はじける。", function (body, ctx) {
    var hud = mkHud(body);
    var cv = el("canvas", "gm-canvas");
    cv.width = 320; cv.height = 320;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    var CX = 160, CY = 160, RING = 138;
    var START = { x: 160, y: 252 };
    var pieces = [], flicks = 0, outCount = 0, over = false;
    function mkPiece(x, y, r, color, isPlayer) {
      return { x: x, y: y, vx: 0, vy: 0, r: r, color: color, isPlayer: isPlayer, out: false };
    }
    function resetPieces() {
      pieces = [
        mkPiece(START.x, START.y, 14, "#e53935", true),
        mkPiece(110, 110, 12, "#1e88e5", false),
        mkPiece(205, 92, 12, "#43a047", false),
        mkPiece(168, 150, 12, "#fb8c00", false)
      ];
    }
    resetPieces();
    function allStopped() {
      return pieces.every(function (p) { return p.out || (Math.abs(p.vx) < 0.06 && Math.abs(p.vy) < 0.06); });
    }
    function draw(aimVec) {
      g.clearRect(0, 0, 320, 320);
      g.fillStyle = "#f7ead2";
      g.fillRect(0, 0, 320, 320);
      g.beginPath();
      g.arc(CX, CY, RING, 0, Math.PI * 2);
      g.strokeStyle = "#8a5a3b";
      g.lineWidth = 4;
      g.stroke();
      if (aimVec) {
        var pl = pieces[0];
        g.beginPath();
        g.moveTo(pl.x, pl.y);
        g.lineTo(pl.x + aimVec.x, pl.y + aimVec.y);
        g.strokeStyle = "rgba(229,57,53,.7)";
        g.lineWidth = 3;
        g.stroke();
      }
      pieces.forEach(function (p) {
        if (p.out) return;
        g.beginPath();
        g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        g.fillStyle = p.color;
        g.fill();
        g.strokeStyle = "rgba(255,255,255,.85)";
        g.lineWidth = 2;
        g.stroke();
        g.beginPath();
        g.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.28, 0, Math.PI * 2);
        g.fillStyle = "rgba(255,255,255,.55)";
        g.fill();
      });
    }
    draw(null);
    var dragging = false, dragPos = null;
    function toLocal(e) {
      var rect = cv.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (320 / rect.width),
        y: (e.clientY - rect.top) * (320 / rect.height)
      };
    }
    cv.addEventListener("pointerdown", function (e) {
      if (over || !allStopped()) return;
      var p = toLocal(e), pl = pieces[0];
      var d = Math.hypot(p.x - pl.x, p.y - pl.y);
      if (d > 70) return;
      dragging = true;
      dragPos = p;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 取れなくても遊べる */ }
    });
    cv.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dragPos = toLocal(e);
      var pl = pieces[0];
      draw({ x: (pl.x - dragPos.x) * 1.6, y: (pl.y - dragPos.y) * 1.6 });
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      var pl = pieces[0];
      var vx = (pl.x - dragPos.x) * 0.11, vy = (pl.y - dragPos.y) * 0.11;
      var sp = Math.hypot(vx, vy);
      var MAX = 11;
      if (sp > MAX) { vx = vx / sp * MAX; vy = vy / sp * MAX; sp = MAX; }
      draw(null);
      if (sp < 1.2) return; /* 弱すぎたら打ち直し */
      pl.vx = vx; pl.vy = vy;
      flicks++;
      hud.setScore("はじいた回数：" + flicks + "／5　外に出した：" + outCount + "／3");
      beep(500, 0.07, "square", 0.08);
    }
    cv.addEventListener("pointerup", endDrag);
    cv.addEventListener("pointercancel", endDrag);
    ctx.raf(function () {
      var moving = false;
      pieces.forEach(function (p) {
        if (p.out) return;
        if (Math.abs(p.vx) > 0.02 || Math.abs(p.vy) > 0.02) {
          moving = true;
          p.x += p.vx; p.y += p.vy;
          p.vx *= 0.985; p.vy *= 0.985;
          if (Math.abs(p.vx) < 0.05) p.vx = 0;
          if (Math.abs(p.vy) < 0.05) p.vy = 0;
          /* キャンバスの端で跳ね返る */
          if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx) * 0.8; }
          if (p.x > 320 - p.r) { p.x = 320 - p.r; p.vx = -Math.abs(p.vx) * 0.8; }
          if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy) * 0.8; }
          if (p.y > 320 - p.r) { p.y = 320 - p.r; p.vy = -Math.abs(p.vy) * 0.8; }
        }
      });
      /* おはじき同士の衝突（同じ重さとして跳ね返る） */
      for (var i = 0; i < pieces.length; i++) for (var j = i + 1; j < pieces.length; j++) {
        var a = pieces[i], b = pieces[j];
        if (a.out || b.out) continue;
        var dx = b.x - a.x, dy = b.y - a.y;
        var dist = Math.hypot(dx, dy), min = a.r + b.r;
        if (dist > 0 && dist < min) {
          var nx = dx / dist, ny = dy / dist;
          var rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) {
            a.vx += rel * nx; a.vy += rel * ny;
            b.vx -= rel * nx; b.vy -= rel * ny;
            beep(900, 0.05, "square", 0.07);
          }
          var push = (min - dist) / 2;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
          moving = true;
        }
      }
      /* 輪の外に出た判定 */
      pieces.forEach(function (p) {
        if (p.out || p.isPlayer) return;
        var d = Math.hypot(p.x - CX, p.y - CY);
        if (d > RING + p.r * 0.4) {
          p.out = true;
          outCount++;
          hud.setScore("はじいた回数：" + flicks + "／5　外に出した：" + outCount + "／3");
          sndGood();
        }
      });
      if (!dragging) draw(null);
      if (!over && flicks > 0 && allStopped() && !dragging) {
        var pl = pieces[0];
        var pd = Math.hypot(pl.x - CX, pl.y - CY);
        if (pd > RING + pl.r * 0.4) {
          pl.x = START.x; pl.y = START.y; pl.vx = 0; pl.vy = 0;
          hud.setMsg("赤も外に出ちゃった。真ん中下に戻したよ");
          draw(null);
        }
        if (outCount >= 3) {
          over = true;
          var nb = setBest("ohajiki", 6 - flicks);
          hud.setMsg("全部出した！ " + flicks + " 回ではじけた" + (nb ? "（少ない回数の記録更新）" : ""));
          sndGood();
        } else if (flicks >= 5) {
          over = true;
          hud.setMsg("おわり。外に出したのは " + outCount + "／3");
          if (outCount > 0) sndGood();
        }
      }
    });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    row.appendChild(btn("はじめから", "ghost", function () { ctx.restart(); }));
    body.appendChild(row);
    hud.setScore("はじいた回数：0／5　外に出した：0／3");
    hud.setMsg("赤いおはじきを引っ張って、離すとはじけるよ");
  });

  /* ============================================================
     遊び系
     ============================================================ */

  /* 40. 旗あげゲーム */
  reg(40, "遊び系", "flag", "旗あげゲーム", "指示の通りに赤と白の旗を上げ下げしよう。「あげないで」に気をつけて。だんだん速くなるよ。", function (body, ctx) {
    var hud = mkHud(body);
    var box = el("div", "gm-flagbox");
    function mkFlag(name, color) {
      var wrap = el("div", "gm-flag");
      var pole = el("div", "pole");
      var label = el("div", "", name + "：さがっている");
      var fill = name === "赤旗" ? "#e53935" : "#ffffff";
      pole.innerHTML = flagSvg(fill, false);
      wrap.appendChild(pole); wrap.appendChild(label);
      wrap.style.color = color;
      box.appendChild(wrap);
      return { pole: pole, label: label, up: false, name: name, fill: fill };
    }
    var red = mkFlag("赤旗", "#c53030");
    var white = mkFlag("白旗", "#555");
    body.appendChild(box);
    var inst = el("div", "gm-big", "スタートを押してね");
    body.appendChild(inst);
    var btnRow = el("div", "btn-row");
    btnRow.style.justifyContent = "center";
    btnRow.style.marginTop = "12px";
    function flagBtn(f) {
      var b = btn(f.name + "をあげる", "", function () {
        f.up = !f.up;
        f.pole.innerHTML = flagSvg(f.fill, f.up);
        f.pole.style.transform = f.up ? "translateY(-12px)" : "";
        f.label.textContent = f.name + "：" + (f.up ? "あがっている" : "さがっている");
        b.textContent = f.name + "を" + (f.up ? "さげる" : "あげる");
        sndPop();
      });
      return b;
    }
    btnRow.appendChild(flagBtn(red));
    btnRow.appendChild(flagBtn(white));
    body.appendChild(btnRow);
    var score = 0, playing = false, req = null, deadline = 0, limit = 3000, timerId = null;
    function newRound() {
      var kinds = [
        { t: "赤あげて", r: true, w: null, setR: true },
        { t: "赤さげて", r: false, w: null, setR: true },
        { t: "白あげて", r: null, w: true, setR: false },
        { t: "白さげて", r: null, w: false, setR: false },
        { t: "赤あげないで", r: red.up, w: null, setR: true },
        { t: "赤さげないで", r: red.up, w: null, setR: true },
        { t: "白あげないで", r: null, w: white.up, setR: false },
        { t: "白さげないで", r: null, w: white.up, setR: false },
        { t: "赤と白あげて", r: true, w: true, setR: true },
        { t: "赤と白さげて", r: false, w: false, setR: true }
      ];
      var k = pick(kinds);
      req = { red: k.r, white: k.w };
      inst.textContent = k.t + "！";
      beep(700, 0.1);
      deadline = Date.now() + limit;
    }
    function judge() {
      var okR = req.red == null || req.red === red.up;
      var okW = req.white == null || req.white === white.up;
      if (okR && okW) {
        score++;
        hud.setScore("スコア：" + score);
        sndGood();
        limit = Math.max(1300, limit - 120);
        newRound();
      } else {
        playing = false;
        ctx.stopTimer(timerId);
        inst.textContent = "おわり！";
        var nb = setBest("flag", score);
        hud.setMsg("スコア " + score + " " + bestText("flag", "点") + (nb && score > 0 ? " 新記録！" : ""));
        sndBad();
        startBtn.disabled = false;
        startBtn.textContent = "もう一度";
      }
    }
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "10px";
    var startBtn = btn("スタート", "", function () {
      if (playing) return;
      playing = true; score = 0; limit = 3000;
      red.up = false; white.up = false;
      red.pole.innerHTML = flagSvg(red.fill, false); white.pole.innerHTML = flagSvg(white.fill, false);
      red.label.textContent = "赤旗：さがっている";
      white.label.textContent = "白旗：さがっている";
      hud.setScore("スコア：0");
      startBtn.disabled = true;
      newRound();
      timerId = ctx.every(100, function () {
        if (!playing) return;
        var left = deadline - Date.now();
        hud.setMsg("残り " + Math.max(0, left / 1000).toFixed(1) + " 秒");
        if (left <= 0) judge();
      });
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    hud.setMsg(bestText("flag", "点"));
  });

  /* 41. じゃんけん */
  reg(41, "遊び系", "rock", "じゃんけん", "コンピューターとじゃんけん。連勝記録に挑戦！", function (body, ctx) {
    var hud = mkHud(body);
    var disp = el("div", "gm-big");
    disp.innerHTML = icon("rock") + " " + icon("scissors") + " " + icon("paper");
    disp.style.fontSize = "3.4rem";
    body.appendChild(disp);
    var hands = [
      { e: "rock", name: "グー" },
      { e: "scissors", name: "チョキ" },
      { e: "paper", name: "パー" }
    ];
    var wins = 0, losses = 0, draws = 0, streak = 0;
    var row = el("div", "gm-choices");
    hands.forEach(function (h, i) {
      var hb = btn("", "", function () {
        var cpu = rnd(3);
        disp.innerHTML = "あなた " + icon(h.e) + "　相手 " + icon(hands[cpu].e);
        var res = (i - cpu + 3) % 3; /* 0:あいこ 1:負け 2:勝ち（グーはチョキに勝つ並び） */
        if (res === 0) {
          draws++;
          hud.setMsg("あいこ！");
          beep(600, 0.1);
        } else if (res === 2) {
          wins++; streak++;
          var nb = setBest("janken", streak);
          hud.setMsg("勝ち！ " + streak + " 連勝中" + (nb ? " 新記録！" : ""));
          sndGood();
        } else {
          losses++; streak = 0;
          hud.setMsg("負け…");
          sndBad();
        }
        hud.setScore(wins + " 勝 " + losses + " 敗 " + draws + " 分　連勝 " + streak + " " + bestText("janken", "連勝"));
      });
      hb.innerHTML = icon(h.e) + " " + h.name;
      row.appendChild(hb);
    });
    body.appendChild(row);
    hud.setScore("0 勝 0 敗 0 分　連勝 0 " + bestText("janken", "連勝"));
    hud.setMsg("手を選んでね");
  });

  /* 42. あっち向いてホイ */
  reg(42, "遊び系", "paper", "あっち向いてホイ", "じゃんけんで勝ったら指を指す番、負けたら顔を向ける番。先に3点で勝ち。", function (body, ctx) {
    var hud = mkHud(body);
    var disp = el("div", "gm-big", "じゃんけんから始めるよ");
    disp.style.fontSize = "1.7rem";
    body.appendChild(disp);
    var area = el("div", "gm-choices");
    body.appendChild(area);
    var myPt = 0, cpuPt = 0, over = false;
    var dirs = ["↑ 上", "↓ 下", "← 左", "→ 右"];
    function scoreText() { hud.setScore("あなた " + myPt + " ― " + cpuPt + " コンピューター"); }
    function checkEnd() {
      if (myPt >= 3) { over = true; disp.textContent = "あなたの勝ち！"; sndGood(); return true; }
      if (cpuPt >= 3) { over = true; disp.textContent = "コンピューターの勝ち…"; sndBad(); return true; }
      return false;
    }
    function jankenPhase() {
      if (checkEnd()) {
        area.innerHTML = "";
        area.appendChild(btn("もう一度", "", function () { ctx.restart(); }));
        return;
      }
      disp.textContent = "じゃんけん…";
      area.innerHTML = "";
      [["rock", "グー", 0], ["scissors", "チョキ", 1], ["paper", "パー", 2]].forEach(function (p) {
        var jb = btn("", "", function () {
          var cpu = rnd(3);
          var hands = ["rock", "scissors", "paper"];
          var res = (p[2] - cpu + 3) % 3;
          if (res === 0) {
            disp.innerHTML = "あなた " + icon(hands[p[2]]) + "　相手 " + icon(hands[cpu]) + "　あいこ！もう一度";
            beep(600, 0.1);
            jankenPhase();
          } else if (res === 2) {
            disp.textContent = "勝ち！あっち向いて…指す方向を選んで";
            dirPhase(true);
          } else {
            disp.textContent = "負け…あっち向いて…顔の方向を選んで";
            dirPhase(false);
          }
        });
        jb.innerHTML = icon(p[0]) + " " + p[1];
        area.appendChild(jb);
      });
    }
    function dirPhase(attack) {
      area.innerHTML = "";
      dirs.forEach(function (d, di) {
        area.appendChild(btn(d, "", function () {
          var cpuDir = rnd(4);
          if (attack) {
            disp.textContent = "あなたは " + dirs[di] + " を指した。相手は " + dirs[cpuDir] + " を向いた";
            if (di === cpuDir) { myPt++; hud.setMsg("当たった！あなたの点"); sndGood(); }
            else { hud.setMsg("外れた…"); sndBad(); }
          } else {
            disp.textContent = "相手は " + dirs[cpuDir] + " を指した。あなたは " + dirs[di] + " を向いた";
            if (di === cpuDir) { cpuPt++; hud.setMsg("見られちゃった…相手の点"); sndBad(); }
            else { hud.setMsg("よけた！"); sndGood(); }
          }
          scoreText();
          area.innerHTML = "";
          area.appendChild(btn("次へ", "sub", jankenPhase));
        }));
      });
    }
    scoreText();
    jankenPhase();
  });

  /* 44. 早押しクイズ */
  reg(44, "遊び系", "bell", "早押しクイズ", "2人対戦。合図が出たら自分のボタンを早く押した人が答えられる。先に5点で勝ち。", function (body, ctx) {
    var hud = mkHud(body);
    var qEl = el("div", "gm-big");
    qEl.style.fontSize = "1.5rem";
    qEl.style.minHeight = "3em";
    body.appendChild(qEl);
    var buzzRow = el("div", "");
    buzzRow.style.display = "flex";
    buzzRow.style.gap = "14px";
    buzzRow.style.marginTop = "10px";
    var buzzA = btn("青の人", "", function () { buzz(0); });
    buzzA.style.flex = "1";
    buzzA.style.minHeight = "110px";
    buzzA.style.fontSize = "1.5rem";
    buzzA.style.background = "#1e88e5";
    var buzzB = btn("赤の人", "", function () { buzz(1); });
    buzzB.style.flex = "1";
    buzzB.style.minHeight = "110px";
    buzzB.style.fontSize = "1.5rem";
    buzzB.style.background = "#e53935";
    buzzRow.appendChild(buzzA); buzzRow.appendChild(buzzB);
    body.appendChild(buzzRow);
    var chEl = el("div", "gm-choices");
    body.appendChild(chEl);
    var pool = shuffle([
      mkq("日本で一番高い山は？", ["富士山", "阿蘇山", "槍ヶ岳"], "富士山"),
      mkq("1週間は何日？", ["7日", "6日", "8日"], "7日"),
      mkq("信号で「止まれ」は何色？", ["赤", "青", "黄"], "赤"),
      mkq("水が沸騰するのは何度？", ["100度", "50度", "80度"], "100度"),
      mkq("地球の周りを回っているのは？", ["月", "太陽", "火星"], "月"),
      mkq("春に咲く日本の花といえば？", ["桜", "ひまわり", "コスモス"], "桜"),
      mkq("1年は何ヶ月？", ["12ヶ月", "10ヶ月", "24ヶ月"], "12ヶ月"),
      mkq("普通の車のタイヤは何本？", ["4本", "2本", "6本"], "4本"),
      mkq("犬が鳴く声は？", ["ワン", "ニャー", "モー"], "ワン"),
      mkq("日本の首都は？", ["東京", "大阪", "京都"], "東京"),
      mkq("雨のあと空に出ることがあるのは？", ["虹", "雪", "雷だけ"], "虹"),
      mkq("1日は何時間？", ["24時間", "12時間", "48時間"], "24時間")
    ]);
    var pts = [0, 0], qi = -1, state = "idle", answerer = -1, secondChance = false, over = false;
    var names = ["青の人", "赤の人"];
    function scoreText() { hud.setScore("青 " + pts[0] + " 点 ― 赤 " + pts[1] + " 点"); }
    function nextRound() {
      if (over) return;
      qi++;
      if (qi >= pool.length) { pool = shuffle(pool); qi = 0; }
      var q = pool[qi];
      qEl.textContent = q.q;
      chEl.innerHTML = "";
      state = "wait";
      answerer = -1;
      secondChance = false;
      hud.setMsg("合図を待って…");
      ctx.after(800 + rnd(1200), function () {
        if (state !== "wait" || over) return;
        state = "live";
        hud.setMsg("ピンポーン！早押し！");
        beep(1180, 0.18);
      });
    }
    function buzz(p) {
      if (over) return;
      if (state === "wait") {
        /* お手つき：相手が答える */
        state = "answer";
        answerer = 1 - p;
        hud.setMsg(names[p] + "、お手つき！ " + names[answerer] + " が答えてね");
        sndBad();
        showChoices();
      } else if (state === "live") {
        state = "answer";
        answerer = p;
        hud.setMsg(names[p] + " が押した！答えてね");
        sndGood();
        showChoices();
      }
    }
    function showChoices() {
      var q = pool[qi];
      chEl.innerHTML = "";
      q.choices.forEach(function (c, ci) {
        chEl.appendChild(btn(c, "", function () {
          chEl.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          if (ci === q.ans) {
            pts[answerer]++;
            scoreText();
            hud.setMsg("○ " + names[answerer] + " 正解！");
            sndGood();
            afterAnswer();
          } else {
            hud.setMsg("× 残念…");
            sndBad();
            if (!secondChance) {
              secondChance = true;
              answerer = 1 - answerer;
              hud.setMsg(names[answerer] + "、チャンス！答えてね");
              ctx.after(600, showChoices);
            } else {
              hud.setMsg("正解は「" + q.choices[q.ans] + "」でした");
              afterAnswer();
            }
          }
        }));
      });
    }
    function afterAnswer() {
      if (pts[0] >= 5 || pts[1] >= 5) {
        over = true;
        state = "done";
        qEl.textContent = names[pts[0] >= 5 ? 0 : 1] + " の勝ち！";
        chEl.innerHTML = "";
        chEl.appendChild(btn("もう一度", "", function () { ctx.restart(); }));
        sndGood();
        return;
      }
      ctx.after(1300, nextRound);
    }
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var startBtn = btn("スタート", "", function () {
      startBtn.disabled = true;
      nextRound();
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    scoreText();
    hud.setMsg("2人で遊んでね。スタートを押すと問題が出るよ");
  });

  /* 45. お絵かき */
  reg(45, "遊び系", "pencil", "お絵かき", "自由にお絵かきしよう。色と太さが選べるよ。", function (body, ctx) {
    var cv = el("canvas", "gm-canvas");
    cv.width = 340; cv.height = 320;
    body.appendChild(cv);
    var g = cv.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, cv.width, cv.height);
    g.lineCap = "round";
    g.lineJoin = "round";
    var color = "#e53935", width = 7, erasing = false;
    var palette = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ec407a", "#212121"];
    var prow = el("div", "");
    prow.style.display = "flex";
    prow.style.gap = "8px";
    prow.style.flexWrap = "wrap";
    prow.style.marginTop = "12px";
    prow.style.alignItems = "center";
    palette.forEach(function (c) {
      var s = el("button", "gm-swatch", "");
      s.type = "button";
      s.style.width = "44px"; s.style.height = "44px";
      s.style.background = c;
      if (c === color) s.classList.add("sel");
      s.addEventListener("click", function () {
        color = c; erasing = false;
        prow.querySelectorAll(".gm-swatch").forEach(function (x) { x.classList.remove("sel"); });
        s.classList.add("sel");
        beep(600, 0.05);
      });
      prow.appendChild(s);
    });
    body.appendChild(prow);
    var row = el("div", "btn-row");
    row.style.marginTop = "12px";
    [["細い", 3], ["ふつう", 7], ["太い", 14]].forEach(function (p, i) {
      row.appendChild(btn(p[0], i === 1 ? "" : "ghost", function () { width = p[1]; erasing = false; }));
    });
    row.appendChild(btn("消しゴム", "ghost", function () { erasing = true; }));
    row.appendChild(btn("全部消す", "ghost", function () {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, cv.width, cv.height);
      sndBad();
    }));
    body.appendChild(row);
    var drawing = false, last = null;
    function pos(e) {
      var rect = cv.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (cv.width / rect.width),
        y: (e.clientY - rect.top) * (cv.height / rect.height)
      };
    }
    cv.addEventListener("pointerdown", function (e) {
      drawing = true;
      last = pos(e);
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 無視 */ }
      g.beginPath();
      g.fillStyle = erasing ? "#ffffff" : color;
      g.arc(last.x, last.y, (erasing ? 16 : width) / 2, 0, Math.PI * 2);
      g.fill();
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing) return;
      var p = pos(e);
      g.beginPath();
      g.strokeStyle = erasing ? "#ffffff" : color;
      g.lineWidth = erasing ? 22 : width;
      g.moveTo(last.x, last.y);
      g.lineTo(p.x, p.y);
      g.stroke();
      last = p;
    });
    ["pointerup", "pointercancel"].forEach(function (evn) {
      cv.addEventListener(evn, function () { drawing = false; });
    });
  });

  /* 46. ぬりえ */
  reg(46, "遊び系", "palette", "ぬりえ", "色を選んで、絵の部分をタップすると塗れるよ。", function (body, ctx) {
    var hud = mkHud(body);
    var SCENES = {
      "さかな": "<svg viewBox='0 0 300 220' style='width:100%;max-width:430px;display:block;margin:0 auto'>" +
        "<path class='nr' d='M235 110 L288 66 L288 154 Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path class='nr' d='M38 110 Q105 28 205 62 Q245 78 240 110 Q245 142 205 158 Q105 192 38 110Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path class='nr' d='M138 58 Q160 34 190 50 Q168 68 148 70Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path class='nr' d='M150 168 Q170 190 195 178 Q172 158 158 156Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='88' cy='100' r='11' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path d='M10 196 Q40 184 70 196 T130 196' fill='none' stroke='#4aa3e8' stroke-width='4'/>" +
        "<path d='M170 200 Q200 188 230 200 T290 200' fill='none' stroke='#4aa3e8' stroke-width='4'/></svg>",
      "はな": "<svg viewBox='0 0 300 240' style='width:100%;max-width:380px;display:block;margin:0 auto'>" +
        "<path class='nr' d='M146 128 L154 128 L152 236 L148 236Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path class='nr' d='M150 192 Q108 172 92 198 Q118 220 150 204Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path class='nr' d='M150 176 Q192 156 208 182 Q182 204 150 188Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='150' cy='46' r='24' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='112' cy='66' r='24' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='122' cy='106' r='24' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='178' cy='106' r='24' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='188' cy='66' r='24' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='150' cy='80' r='19' fill='#ffffff' stroke='#555' stroke-width='3'/></svg>",
      "くるま": "<svg viewBox='0 0 300 220' style='width:100%;max-width:460px;display:block;margin:0 auto'>" +
        "<path class='nr' d='M72 138 L102 92 L198 92 L228 138Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path class='nr' d='M108 100 L146 100 L146 132 L90 132Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<path class='nr' d='M156 100 L192 100 L212 132 L156 132Z' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<rect class='nr' x='24' y='138' width='252' height='46' rx='10' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='82' cy='186' r='23' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='218' cy='186' r='23' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='82' cy='186' r='9' fill='#ffffff' stroke='#555' stroke-width='3'/>" +
        "<circle class='nr' cx='218' cy='186' r='9' fill='#ffffff' stroke='#555' stroke-width='3'/></svg>"
    };
    var stage = el("div", "");
    body.appendChild(stage);
    var color = "#e53935";
    function loadScene(name) {
      stage.innerHTML = SCENES[name];
      stage.querySelectorAll(".nr").forEach(function (p) {
        p.style.cursor = "pointer";
        p.addEventListener("click", function () {
          p.setAttribute("fill", color);
          sndPop();
        });
      });
    }
    var srow = el("div", "btn-row");
    srow.style.marginTop = "12px";
    Object.keys(SCENES).forEach(function (name, i) {
      srow.appendChild(btn(name, i === 0 ? "" : "ghost", function () { loadScene(name); }));
    });
    body.appendChild(srow);
    var palette = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ec407a", "#4fc3f7", "#6d4c41", "#ffffff"];
    var prow = el("div", "");
    prow.style.display = "flex";
    prow.style.gap = "8px";
    prow.style.flexWrap = "wrap";
    prow.style.marginTop = "10px";
    palette.forEach(function (c) {
      var s = el("button", "gm-swatch", "");
      s.type = "button";
      s.style.background = c;
      if (c === color) s.classList.add("sel");
      s.addEventListener("click", function () {
        color = c;
        prow.querySelectorAll(".gm-swatch").forEach(function (x) { x.classList.remove("sel"); });
        s.classList.add("sel");
      });
      prow.appendChild(s);
    });
    body.appendChild(prow);
    loadScene("さかな");
    hud.setMsg("色を選んで、絵をタップしてね");
  });

  /* 47. ピアノ鍵盤 */
  reg(47, "遊び系", "piano", "ピアノ鍵盤", "鍵盤を押すと音が出るよ。押している間、鳴り続ける。", function (body, ctx) {
    var hud = mkHud(body);
    var wrap = el("div", "gm-piano");
    body.appendChild(wrap);
    var whites = [
      { n: "ド", f: 261.63 }, { n: "レ", f: 293.66 }, { n: "ミ", f: 329.63 },
      { n: "ファ", f: 349.23 }, { n: "ソ", f: 392.00 }, { n: "ラ", f: 440.00 },
      { n: "シ", f: 493.88 }, { n: "ド", f: 523.25 }
    ];
    var blacks = [
      { after: 0, f: 277.18 }, { after: 1, f: 311.13 }, { after: 3, f: 369.99 },
      { after: 4, f: 415.30 }, { after: 5, f: 466.16 }
    ];
    var stops = {};
    function bindKey(elm, freq, key) {
      function on(e) {
        e.preventDefault();
        if (stops[key]) return;
        elm.classList.add("lit");
        stops[key] = toneOn(freq);
      }
      function off() {
        if (stops[key]) { stops[key](); delete stops[key]; }
        elm.classList.remove("lit");
      }
      elm.addEventListener("pointerdown", on);
      elm.addEventListener("pointerup", off);
      elm.addEventListener("pointerleave", off);
      elm.addEventListener("pointercancel", off);
    }
    whites.forEach(function (w, i) {
      var k = el("div", "gm-wkey", w.n);
      k.style.left = (i * 12.5) + "%";
      k.style.width = "12.5%";
      wrap.appendChild(k);
      bindKey(k, w.f, "w" + i);
    });
    blacks.forEach(function (b) {
      var k = el("div", "gm-bkey", "");
      k.style.left = ((b.after + 1) * 12.5 - 4) + "%";
      k.style.width = "8%";
      wrap.appendChild(k);
      bindKey(k, b.f, "b" + b.after);
    });
    ctx.onCleanup(function () {
      Object.keys(stops).forEach(function (k) { try { stops[k](); } catch (e) { /* 無視 */ } });
    });
    hud.setMsg("好きな鍵盤を押してね");
  });

  /* 48. 太鼓リズムタップ */
  reg(48, "遊び系", "drum", "太鼓リズムタップ", "右から流れてくる●が太鼓に重なった瞬間に、太鼓を叩こう。24個。", function (body, ctx) {
    var hud = mkHud(body);
    var area = mkArea(body);
    area.style.height = "170px";
    area.style.background = "linear-gradient(180deg,#fdf3d8,#fbe8c0)";
    var drum = el("button", "gm-target");
    drum.innerHTML = icon("drum", "#c62828");
    drum.type = "button";
    drum.style.fontSize = "4.2rem";
    drum.style.left = "8px";
    drum.style.top = "50%";
    drum.style.transform = "translateY(-50%)";
    drum.style.zIndex = "3";
    area.appendChild(drum);
    var zone = el("div", "");
    zone.style.cssText = "position:absolute;left:52px;top:8px;bottom:8px;width:4px;background:rgba(200,60,60,.55);border-radius:2px";
    area.appendChild(zone);
    var ZONE_X = 54;
    var notes = [], spawned = 0, finished = 0, score = 0, combo = 0, maxCombo = 0, playing = false;
    var TOTAL = 24;
    function spawn() {
      var W = area.clientWidth || 320;
      var n = el("div", "gm-note", "●");
      n.style.color = pick(["#e53935", "#1e88e5", "#43a047", "#fb8c00"]);
      n.style.left = W + 30 + "px";
      area.appendChild(n);
      notes.push({ el: n, x: W + 30 });
    }
    function hit() {
      if (!playing) return;
      var bestI = -1, bestD = 1e9;
      notes.forEach(function (n, i) {
        var d = Math.abs(n.x - ZONE_X);
        if (d < bestD) { bestD = d; bestI = i; }
      });
      beep(180, 0.15, "sine", 0.3);
      drum.style.transform = "translateY(-50%) scale(1.18)";
      ctx.after(90, function () { drum.style.transform = "translateY(-50%)"; });
      if (bestI < 0) return;
      if (bestD <= 30) {
        score += 100; combo++;
        hud.setMsg("すごい！");
        notes[bestI].el.textContent = "◎";
        removeNote(bestI, true);
      } else if (bestD <= 58) {
        score += 50; combo++;
        hud.setMsg("いい！");
        removeNote(bestI, true);
      } else {
        hud.setMsg("まだ早い／遅い…");
      }
      if (combo > maxCombo) maxCombo = combo;
      hud.setScore("スコア：" + score + "　コンボ " + combo);
    }
    function removeNote(i, hitIt) {
      var n = notes[i];
      if (n.el.parentNode) n.el.parentNode.removeChild(n.el);
      notes.splice(i, 1);
      finished++;
      if (hitIt) sndPop();
      checkEnd();
    }
    function checkEnd() {
      if (playing && spawned >= TOTAL && notes.length === 0) {
        playing = false;
        var nb = setBest("taiko", score);
        hud.setScore("スコア：" + score + "　最大コンボ " + maxCombo);
        hud.setMsg("おわり！ " + bestText("taiko", "点") + (nb && score > 0 ? " 新記録！" : ""));
        sndGood();
        startBtn.disabled = false;
        startBtn.textContent = "もう一度";
      }
    }
    drum.addEventListener("pointerdown", function (e) { e.preventDefault(); hit(); });
    var row = el("div", "btn-row");
    row.style.justifyContent = "center";
    row.style.marginTop = "12px";
    var startBtn = btn("スタート", "", function () {
      if (playing) return;
      playing = true;
      notes.forEach(function (n) { if (n.el.parentNode) n.el.parentNode.removeChild(n.el); });
      notes = []; spawned = 0; finished = 0; score = 0; combo = 0; maxCombo = 0;
      hud.setScore("スコア：0　コンボ 0");
      hud.setMsg("●が赤い線に重なったら太鼓を叩いてね");
      startBtn.disabled = true;
      ctx.every(780, function () {
        if (playing && spawned < TOTAL) { spawn(); spawned++; }
      });
      ctx.every(30, function () {
        if (!playing) return;
        var W = area.clientWidth || 320;
        var speed = (W + 80) / 2.3 * 0.03;
        for (var i = notes.length - 1; i >= 0; i--) {
          var n = notes[i];
          n.x -= speed;
          n.el.style.left = n.x + "px";
          if (n.x < -36) {
            combo = 0;
            hud.setMsg("ミス…");
            hud.setScore("スコア：" + score + "　コンボ 0");
            removeNote(i, false);
          }
        }
      });
    });
    row.appendChild(startBtn);
    body.appendChild(row);
    hud.setScore("スコア：0　コンボ 0");
    hud.setMsg("スタートを押してね " + bestText("taiko", "点"));
  });

  /* 49. 色まぜ実験 */
  reg(49, "遊び系", "rainbow", "色まぜ実験", "2つの色を選ぶと、混ぜた色と名前が出るよ。", function (body, ctx) {
    var hud = mkHud(body);
    var COLORS = [
      { n: "赤", hex: "#e53935", rgb: [229, 57, 53] },
      { n: "青", hex: "#1e88e5", rgb: [30, 136, 229] },
      { n: "黄", hex: "#fdd835", rgb: [253, 216, 53] },
      { n: "白", hex: "#ffffff", rgb: [255, 255, 255] },
      { n: "黒", hex: "#212121", rgb: [33, 33, 33] },
      { n: "緑", hex: "#43a047", rgb: [67, 160, 71] },
      { n: "オレンジ", hex: "#fb8c00", rgb: [251, 140, 0] },
      { n: "紫", hex: "#8e24aa", rgb: [142, 36, 170] },
      { n: "ピンク", hex: "#ec407a", rgb: [236, 64, 122] },
      { n: "水色", hex: "#4fc3f7", rgb: [79, 195, 247] }
    ];
    var NAMES = {
      "赤|黄": "オレンジ色", "青|黄": "緑色", "赤|青": "紫色", "赤|白": "ピンク色",
      "青|白": "水色", "黄|白": "クリーム色", "白|黒": "灰色", "赤|緑": "茶色",
      "青|緑": "青緑色", "緑|黄": "黄緑色", "赤|黒": "えんじ色", "青|黒": "紺色",
      "緑|黒": "深緑色", "白|緑": "うす緑色", "白|紫": "うす紫色", "オレンジ|白": "うすオレンジ色",
      "ピンク|白": "うすピンク色", "水色|白": "とてもうすい水色", "紫|赤": "赤紫色", "紫|青": "青紫色"
    };
    var sel = [COLORS[0], COLORS[1]];
    function mixName(a, b) {
      if (a.n === b.n) return a.n + "のまま";
      var key = [a.n, b.n].sort().join("|");
      return NAMES[key] || a.n + "と" + b.n + "の間の色";
    }
    var result = el("div", "gm-center");
    var circle = el("div", "");
    circle.style.cssText = "width:120px;height:120px;border-radius:50%;border:3px solid var(--border);margin:6px auto";
    var nameEl = el("div", "gm-big", "");
    result.appendChild(circle);
    result.appendChild(nameEl);
    function update() {
      var a = sel[0], b = sel[1];
      var rgb = a.rgb.map(function (v, i) { return Math.round((v + b.rgb[i]) / 2); });
      circle.style.background = "rgb(" + rgb.join(",") + ")";
      nameEl.textContent = a.n + " ＋ " + b.n + " ＝ " + mixName(a, b);
    }
    function mkRow(label, idx) {
      var wrap = el("div", "");
      wrap.appendChild(el("div", "gm-msg", label));
      var rowEl = el("div", "");
      rowEl.style.display = "flex";
      rowEl.style.gap = "8px";
      rowEl.style.flexWrap = "wrap";
      rowEl.style.margin = "6px 0 12px";
      COLORS.forEach(function (c) {
        var s = el("button", "gm-swatch", "");
        s.type = "button";
        s.style.width = "46px"; s.style.height = "46px";
        s.style.background = c.hex;
        s.title = c.n;
        if (sel[idx] === c) s.classList.add("sel");
        s.addEventListener("click", function () {
          sel[idx] = c;
          rowEl.querySelectorAll(".gm-swatch").forEach(function (x) { x.classList.remove("sel"); });
          s.classList.add("sel");
          update();
          sndPop();
        });
        rowEl.appendChild(s);
      });
      wrap.appendChild(rowEl);
      return wrap;
    }
    body.appendChild(mkRow("1色目", 0));
    body.appendChild(mkRow("2色目", 1));
    body.appendChild(result);
    var table = el("div", "");
    table.style.marginTop = "16px";
    table.appendChild(el("div", "gm-msg", "組み合わせの例"));
    var ul = el("ul", "gm-log");
    [["赤", "黄", "オレンジ色"], ["青", "黄", "緑色"], ["赤", "青", "紫色"], ["赤", "白", "ピンク色"],
     ["青", "白", "水色"], ["白", "黒", "灰色"], ["赤", "緑", "茶色"], ["青", "黒", "紺色"],
     ["緑", "黄", "黄緑色"], ["黄", "白", "クリーム色"]].forEach(function (t) {
      ul.appendChild(el("li", "", t[0] + " ＋ " + t[1] + " ＝ " + t[2]));
    });
    table.appendChild(ul);
    body.appendChild(table);
    update();
    hud.setMsg("色を選んで混ぜてみてね");
  });

  /* ============================================================
     一覧の生成・戻るボタン・タブを離れたら後片付け
     ============================================================ */
  var backBtn = $("gameBackBtn");
  if (backBtn) backBtn.addEventListener("click", closeGame);
  var origShowTab = window.showTab;
  if (typeof origShowTab === "function") {
    window.showTab = function (id) {
      if (id !== "game") closeGame();
      origShowTab(id);
    };
  }
  buildHome();
})();
