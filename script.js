/* ============================================================
   PORTUGAL UNLOCKED — application engine
   ============================================================ */
"use strict";

const $  = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => [...c.querySelectorAll(s)];

/* ---------- state ---------- */
const state = {
  region: "all",
  tag: "all",
  lang: "en",
  favs: JSON.parse(localStorage.getItem("pu_favs") || "[]"),
  styles: new Set(["hidden"]),
  days: 7,
  sound: false
};

const saveFavs = () => {
  localStorage.setItem("pu_favs", JSON.stringify(state.favs));
  $("#favCount").textContent = state.favs.length;
};

/* ============================================================
   i18n — EN / PT
   ============================================================ */
const I18N = {
  pt: {
    "nav.map":"Atlas", "nav.cities":"Cidades", "nav.featured":"Destaque", "nav.food":"Gastronomia",
    "nav.journey":"Roteiros", "nav.time":"No Tempo",
    "hero.eyebrow":"Um arquivo de viagem vivo · fundado na borda do mapa",
    "hero.title":"Descobre Portugal<br/><span>Para Lá dos Postais</span>",
    "hero.sub":"Explora todas as cidades portuguesas através da cultura, gastronomia, história, paisagens e lugares escondidos — num arquivo de viagem vivo.",
    "hero.go":"Explorar", "hero.try":"Tenta:",
    "hero.cta1":"Começar a Explorar", "hero.cta2":"Criar o Meu Roteiro", "hero.cta3":"Lugares Escondidos", "hero.cta4":"Comer Como um Local",
    "map.kicker":"O Atlas Interativo", "map.title":"Um país. Todas as camadas.",
    "map.lede":"Do satélite à rua. Escolhe uma região, aterra numa cidade, abre o seu dossier completo.",
    "map.reset":"↩ Vista nacional",
    "map.empty":"Percorre o território. Clica numa luz para abrir o dossier de uma cidade.",
    "cities.kicker":"A Base de Dados de Cidades", "cities.title":"Cada cidade. Em arquivo.",
    "cities.lede":"De capitais de granito a aldeias de duzentas almas — filtra o país inteiro por região ou pelo que te move.",
    "fcr.kicker":"Destino em Destaque · Beira Interior", "fcr.tag":"O Tesouro da Fronteira",
    "fcr.open":"Abrir o dossier completo", "fcr.why":"Porquê Visitar", "fcr.see":"A Não Perder",
    "fcr.hidden":"Experiências Escondidas", "fcr.eat":"Comer — a mesa da fronteira",
    "fcr.then":"Camada de Património — Antes vs Agora", "fcr.drag":"Arrasta a linha através de sete séculos.",
    "food.kicker":"O Arquivo Gastronómico", "food.title":"A maior mesa pesquisável de Portugal",
    "food.lede":"Cada prato com origem, história, onde provar e o que servir ao lado.",
    "food.taste":"Diz-me do que gostas →",
    "eng.kicker":"O Motor de Experiências", "eng.title":"Constrói o meu roteiro",
    "eng.lede":"Escolhe como viajas e por quanto tempo. O arquivo monta uma rota personalizada, dia a dia.",
    "eng.days":"Duração", "eng.go":"Gerar o meu roteiro",
    "modes.kicker":"Modos de Descoberta", "modes.title":"Sete portas de entrada no país",
    "time.kicker":"Secção Especial", "time.title":"Portugal Através do Tempo",
    "time.lede":"Vinte e dois séculos numa linha. Escolhe uma era; o arquivo abre-a.",
    "finale.title":"A Tua Próxima História Portuguesa<br/>Começa Aqui", "finale.cta":"Explorar Portugal",
    "footer.line":"Base de dados completa · Arquivo cultural · Explorador gastronómico · Plataforma de inteligência de viagem",
    "fav.title":"A Minha Coleção", "fav.hint":"Os teus lugares e sabores guardados — o diário de uma viagem futura.",
    "ai.title":"Concierge do Atlas", "ai.sub":"treinado em todas as páginas deste arquivo",
    "search.ph":"Para onde queres ir?", "ai.ph":"Pergunta-me tudo sobre Portugal…"
  },
  en: {} /* originals live in the markup */
};
const EN_CACHE = {};

function applyLang(lang) {
  state.lang = lang;
  document.body.dataset.lang = lang;
  $("#langToggle").textContent = lang === "en" ? "PT" : "EN";
  $$("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (!(key in EN_CACHE)) EN_CACHE[key] = el.innerHTML;
    if (lang === "pt" && I18N.pt[key]) el.innerHTML = I18N.pt[key];
    else el.innerHTML = EN_CACHE[key];
  });
  $("#searchInput").placeholder = lang === "pt" ? I18N.pt["search.ph"] : "Where do you want to go?";
  $("#conciergeText").placeholder = lang === "pt" ? I18N.pt["ai.ph"] : "Ask me anything about Portugal…";
}
$("#langToggle").addEventListener("click", () => applyLang(state.lang === "en" ? "pt" : "en"));

/* ============================================================
   NAV + ambience
   ============================================================ */
window.addEventListener("scroll", () => {
  $("#nav").classList.toggle("is-scrolled", scrollY > 40);
  /* dynamic light transition: dusk mode deeper in the page */
  const depth = scrollY / (document.body.scrollHeight - innerHeight || 1);
  document.body.classList.toggle("dusk", depth > 0.45);
}, { passive: true });

/* reveal on scroll */
const revealer = new IntersectionObserver(es =>
  es.forEach(e => e.isIntersecting && e.target.classList.add("is-in")),
  { threshold: 0.12 });
$$(".section__head, .fcol, .modecard, .tastematch, .engine, .timeline__card, .feature__title").forEach(el => {
  el.classList.add("reveal"); revealer.observe(el);
});

/* ============================================================
   HERO — scene rotation + counters
   ============================================================ */
(() => {
  const scenes = $$("#heroScenes .scene");
  let i = 0;
  setInterval(() => {
    scenes[i].classList.remove("is-active");
    i = (i + 1) % scenes.length;
    scenes[i].classList.add("is-active");
  }, 5200);

  const statsEl = $("#heroStats");
  statsEl.innerHTML = STATS.map(s =>
    `<div class="stat"><b data-target="${s.value}" data-suffix="${s.suffix}">0</b><span>${s.label}</span></div>`).join("");

  const counters = $$(".stat b", statsEl);
  const countUp = el => {
    const target = +el.dataset.target, suffix = el.dataset.suffix || "";
    const t0 = performance.now(), dur = 1800;
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  new IntersectionObserver((es, obs) => es.forEach(e => {
    if (e.isIntersecting) { counters.forEach(countUp); obs.disconnect(); }
  })).observe(statsEl);
})();

/* ============================================================
   SEARCH
   ============================================================ */
const SEARCH_ALIASES = [
  { q: "serra da estrela", ids: ["manteigas","covilha","guarda"] },
  { q: "douro",            ids: ["regua","porto","fcr"] },
  { q: "hidden",           tag: "hidden" },
  { q: "escondid",         tag: "hidden" },
  { q: "village",          tag: "hidden" },
  { q: "aldeia",           tag: "hidden" },
  { q: "surf",             ids: ["nazare","ericeira","sagres"] },
  { q: "beach",            ids: ["lagos","albufeira","portosanto","comporta","figueirafoz"] },
  { q: "praia",            ids: ["lagos","albufeira","portosanto","comporta","figueirafoz"] }
];
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function searchAll(q) {
  q = norm(q.trim());
  if (!q) return [];
  const out = [];
  const seen = new Set();
  const pushCity = (c, why) => { if (!seen.has("c"+c.id)) { seen.add("c"+c.id); out.push({ type:"city", item:c, why }); } };
  const pushFood = (f) => { if (!seen.has("f"+f.id)) { seen.add("f"+f.id); out.push({ type:"food", item:f }); } };

  SEARCH_ALIASES.forEach(a => {
    if (q.includes(a.q)) {
      (a.ids || []).forEach(id => pushCity(CITIES.find(c => c.id === id), "match"));
      if (a.tag) CITIES.filter(c => c.tags.includes(a.tag)).slice(0, 6).forEach(c => pushCity(c, "hidden gem"));
    }
  });
  Object.entries(REGIONS).forEach(([id, r]) => {
    if (norm(r.name).includes(q)) CITIES.filter(c => c.region === id).forEach(c => pushCity(c, r.name));
  });
  CITIES.forEach(c => {
    if (norm(c.name).includes(q) || norm(c.district).includes(q)) pushCity(c);
  });
  FOODS.forEach(f => {
    if (norm(f.name).includes(q) || f.ingredients.some(i => norm(i).includes(q))) pushFood(f);
  });
  return out.slice(0, 9);
}

(() => {
  const input = $("#searchInput"), box = $("#searchResults");
  const render = () => {
    const res = searchAll(input.value);
    if (!res.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = res.map(r => {
      if (r.type === "city") {
        const reg = REGIONS[r.item.region];
        return `<button type="button" class="sr" data-city="${r.item.id}">
          <i class="sr__dot" style="background:${reg.color}"></i><b>${r.item.name}</b><small>${reg.name}</small></button>`;
      }
      return `<button type="button" class="sr" data-food="${r.item.id}">
        <i class="sr__dot" style="background:var(--rose)"></i><b>${r.item.name}</b><small>gastronomy</small></button>`;
    }).join("");
  };
  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  document.addEventListener("click", e => { if (!e.target.closest("#heroSearch")) box.hidden = true; });
  box.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    box.hidden = true; input.value = "";
    if (b.dataset.city) openCity(b.dataset.city);
    if (b.dataset.food) openFood(b.dataset.food);
  });
  $("#heroSearch").addEventListener("submit", e => {
    e.preventDefault();
    const res = searchAll(input.value);
    if (res.length) {
      box.hidden = true;
      res[0].type === "city" ? openCity(res[0].item.id) : openFood(res[0].item.id);
    }
  });
  $("#searchHints").addEventListener("click", e => {
    const b = e.target.closest("button[data-q]"); if (!b) return;
    input.value = b.dataset.q; input.focus(); render();
  });
})();

/* ============================================================
   INTERACTIVE MAP
   ============================================================ */
const VB_HOME = [0, 0, 430, 760];
const proj = (lng, lat) => [(lng + 9.75) * 110, (42.25 - lat) * 135];

const MAINLAND = [
  [-8.87,41.87],[-8.83,41.70],[-8.77,41.38],[-8.69,41.15],[-8.75,40.64],[-8.90,40.15],
  [-9.08,39.60],[-9.38,39.36],[-9.50,38.78],[-9.40,38.70],[-9.10,38.66],[-8.90,38.50],
  [-8.88,37.95],[-8.80,37.55],[-8.99,37.02],[-8.67,37.08],[-7.93,36.97],[-7.40,37.18],
  [-7.45,37.55],[-7.25,38.02],[-6.95,38.22],[-7.05,38.60],[-6.95,38.90],[-7.15,39.20],
  [-7.30,39.40],[-6.90,39.66],[-6.86,40.00],[-6.79,40.36],[-6.80,40.86],[-6.93,41.02],
  [-6.50,41.30],[-6.27,41.50],[-6.19,41.59],[-6.55,41.94],[-7.20,41.98],[-7.90,41.92],
  [-8.20,42.15],[-8.60,42.05]
];
const RIVERS = {
  douro: [[-8.66,41.14],[-8.20,41.10],[-7.79,41.16],[-7.50,41.13],[-7.20,41.10],[-6.93,41.02]],
  tejo:  [[-6.90,39.66],[-7.40,39.55],[-7.90,39.45],[-8.40,39.45],[-8.70,39.20],[-8.95,38.95],[-9.10,38.70]]
};

const mapSvg = $("#ptMap");
let activeDot = null;

function buildMap() {
  const land = MAINLAND.map(([lng,lat], i) => (i ? "L" : "M") + proj(lng,lat).map(n => n.toFixed(1)).join(",")).join(" ") + " Z";
  let html = `<path class="land" d="${land}"/>`;
  Object.values(RIVERS).forEach(pts => {
    html += `<path class="riverline" d="${pts.map(([lng,lat],i)=>(i?"L":"M")+proj(lng,lat).map(n=>n.toFixed(1)).join(",")).join(" ")}"/>`;
  });
  CITIES.filter(c => !["madeira","acores"].includes(c.region)).forEach(c => {
    const [x, y] = proj(c.lng, c.lat);
    const col = REGIONS[c.region].color;
    const r = c.featured ? 6 : (c.pop.length > 6 ? 5 : 3.5);
    html += `<g class="citydot ${c.featured ? "is-featured" : ""}" data-city="${c.id}" data-region="${c.region}">
      <circle class="halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r + 6}" fill="${col}"/>
      <circle class="core" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c.featured ? "#f0cf8a" : col}" stroke="rgba(0,0,0,.4)"/>
      <text x="${(x + r + 5).toFixed(1)}" y="${(y + 3.5).toFixed(1)}">${c.name}</text></g>`;
  });
  mapSvg.innerHTML = html;
  mapSvg.setAttribute("viewBox", VB_HOME.join(" "));
}

let vbAnim = null;
function animateViewBox(target, label) {
  if (label) $("#zoomLabel").textContent = label;
  const from = mapSvg.getAttribute("viewBox").split(" ").map(Number);
  const t0 = performance.now(), dur = 900;
  cancelAnimationFrame(vbAnim);
  const tick = t => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    mapSvg.setAttribute("viewBox", from.map((v, i) => (v + (target[i] - v) * e).toFixed(2)).join(" "));
    if (p < 1) vbAnim = requestAnimationFrame(tick);
  };
  vbAnim = requestAnimationFrame(tick);
  $("#mapReset").hidden = target.join() === VB_HOME.join();
}

function zoomToCity(c) {
  const [x, y] = proj(c.lng, c.lat);
  const w = 150, h = w * (760 / 430);
  animateViewBox([x - w/2, y - h/2, w, h], `${c.name.toUpperCase()} · ${REGIONS[c.region].name.toUpperCase()} · STREET LEVEL`);
}
function zoomToRegion(id) {
  const pts = CITIES.filter(c => c.region === id && !["madeira","acores"].includes(c.region)).map(c => proj(c.lng, c.lat));
  if (!pts.length) return;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  let x0 = Math.min(...xs) - 50, x1 = Math.max(...xs) + 50, y0 = Math.min(...ys) - 50, y1 = Math.max(...ys) + 50;
  let w = x1 - x0, h = y1 - y0;
  const ar = 430 / 760;
  if (w / h > ar) { const nh = w / ar; y0 -= (nh - h) / 2; h = nh; } else { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; }
  animateViewBox([x0, y0, w, h], `${REGIONS[id].name.toUpperCase()} · DISTRICT VIEW`);
}

function showCityPanel(c) {
  const reg = REGIONS[c.region];
  $("#mapPanelEmpty").hidden = true;
  const p = $("#mapPanelCity");
  p.hidden = false;
  p.innerHTML = `
    <div class="cm__region" style="color:${reg.color}">${reg.name} · ${c.district}</div>
    <h3>${c.name}</h3>
    <p class="blurb">${c.blurb}</p>
    <div class="cm__facts">
      <div><b>Population</b><span>${c.pop}</span></div>
      <div><b>Best season</b><span>${c.season}</span></div>
      <div><b>Climate</b><span>${c.climate}</span></div>
      <div><b>Hidden gems</b><span>${c.gems.length} on file</span></div>
    </div>
    <h4 style="font-family:var(--mono);font-size:.62rem;letter-spacing:.26em;text-transform:uppercase;color:var(--atl);margin-bottom:8px">Top places</h4>
    <div class="pill-list">${c.top.slice(0, 4).map(t => `<span>${t}</span>`).join("")}</div>
    <div class="btnrow">
      <button class="btn btn--solar btn--sm" data-open="${c.id}">Open full file</button>
      <button class="btn btn--ghost btn--sm" data-fav="${c.id}">${isFav("city", c.id) ? "♥ Saved" : "♡ Save"}</button>
    </div>`;
  p.querySelector("[data-open]").onclick = () => openCity(c.id);
  p.querySelector("[data-fav]").onclick = e => { toggleFav("city", c.id); e.target.textContent = isFav("city", c.id) ? "♥ Saved" : "♡ Save"; };
}

function selectCityOnMap(c, zoom = true) {
  activeDot?.classList.remove("is-active");
  activeDot = mapSvg.querySelector(`[data-city="${c.id}"]`);
  activeDot?.classList.add("is-active");
  if (zoom && activeDot) zoomToCity(c);
  showCityPanel(c);
}

buildMap();
mapSvg.addEventListener("click", e => {
  const g = e.target.closest(".citydot"); if (!g) return;
  selectCityOnMap(CITIES.find(c => c.id === g.dataset.city));
});
$("#mapReset").addEventListener("click", () => {
  animateViewBox(VB_HOME, "PORTUGAL · NATIONAL VIEW");
  activeDot?.classList.remove("is-active"); activeDot = null;
  $("#mapPanelEmpty").hidden = false; $("#mapPanelCity").hidden = true;
  $$(".island").forEach(b => b.classList.remove("is-active"));
});

/* legend = region selector */
$("#mapLegend").innerHTML = Object.entries(REGIONS)
  .filter(([id]) => !["madeira","acores"].includes(id))
  .map(([id, r]) => `<button data-region="${id}" style="color:inherit"><i style="background:${r.color}"></i>${r.name}</button>`).join("");
$("#mapLegend").addEventListener("click", e => {
  const b = e.target.closest("button[data-region]"); if (!b) return;
  $$("#mapLegend button").forEach(x => x.classList.toggle("is-active", x === b));
  zoomToRegion(b.dataset.region);
});

/* island buttons → show island cities in panel */
$$(".island").forEach(btn => btn.addEventListener("click", () => {
  $$(".island").forEach(b => b.classList.remove("is-active"));
  btn.classList.add("is-active");
  const id = btn.dataset.region, reg = REGIONS[id];
  const cities = CITIES.filter(c => c.region === id);
  $("#zoomLabel").textContent = `${reg.name.toUpperCase()} · ARCHIPELAGO VIEW`;
  $("#mapPanelEmpty").hidden = true;
  const p = $("#mapPanelCity"); p.hidden = false;
  p.innerHTML = `
    <div class="cm__region" style="color:${reg.color}">${reg.name}</div>
    <h3>${reg.name}</h3>
    <p class="blurb">${reg.desc}</p>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px">
      ${cities.map(c => `<button class="btn btn--ghost btn--sm" style="text-align:left" data-open="${c.id}">◈ ${c.name} — <small style="opacity:.65">${c.blurb.slice(0, 52)}…</small></button>`).join("")}
    </div>`;
  $$("[data-open]", p).forEach(b => b.onclick = () => openCity(b.dataset.open));
}));

/* ============================================================
   CITY GRID
   ============================================================ */
function cityArt(c) {
  const col = REGIONS[c.region].color;
  return `background:
    radial-gradient(70% 90% at 70% 0%, ${col}55, transparent 65%),
    radial-gradient(50% 60% at 20% 100%, ${col}33, transparent 70%),
    linear-gradient(160deg, #161c2a, #0b0f17)`;
}

function renderRegionFilters() {
  const el = $("#regionFilters");
  el.innerHTML = `<button data-region="all" class="is-active">All Portugal</button>` +
    Object.entries(REGIONS).map(([id, r]) => `<button data-region="${id}">${r.name}</button>`).join("");
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    state.region = b.dataset.region;
    $$("button", el).forEach(x => x.classList.toggle("is-active", x === b));
    renderCities();
  });
}
function renderTagFilters() {
  const tags = [["all","Everything"],["hidden","◈ Hidden gems"],["food","❋ Food"],["architecture","◭ Architecture"],
    ["history","🏰 History"],["adventure","▲ Adventure"],["family","☼ Family"],["design","◐ Design"],
    ["luxury","✦ Luxury"],["train","🚂 By train"],["seasons","❄ Seasonal"]];
  const el = $("#tagFilters");
  el.innerHTML = tags.map(([id, l]) => `<button data-tag="${id}" class="${id === "all" ? "is-active" : ""}">${l}</button>`).join("");
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    state.tag = b.dataset.tag;
    $$("button", el).forEach(x => x.classList.toggle("is-active", x === b));
    renderCities();
  });
}

function renderCities() {
  const list = CITIES.filter(c =>
    (state.region === "all" || c.region === state.region) &&
    (state.tag === "all" || c.tags.includes(state.tag)));
  $("#cityGrid").innerHTML = list.map(c => `
    <article class="citycard" data-city="${c.id}">
      ${c.featured ? `<span class="citycard__featured">Featured</span>` : ""}
      <button class="fav ${isFav("city", c.id) ? "is-fav" : ""}" data-favcity="${c.id}" aria-label="Save ${c.name}">♥</button>
      <div class="citycard__art"><i style="${cityArt(c)}"></i></div>
      <div class="citycard__body">
        <div class="citycard__region" style="color:${REGIONS[c.region].color}">${REGIONS[c.region].name} · ${c.district}</div>
        <h3>${c.name}</h3>
        <p>${c.blurb}</p>
        <div class="citycard__meta"><span>⌂ ${c.pop}</span><span>☼ ${c.season}</span><span>◈ ${c.gems.length} gems</span></div>
      </div>
    </article>`).join("");
  $("#cityCount").textContent = `${list.length} of ${CITIES.length} places on file`;
}

$("#cityGrid").addEventListener("click", e => {
  const fav = e.target.closest("[data-favcity]");
  if (fav) { toggleFav("city", fav.dataset.favcity); fav.classList.toggle("is-fav"); return; }
  const card = e.target.closest(".citycard");
  if (card) openCity(card.dataset.city);
});

/* ============================================================
   CITY MODAL
   ============================================================ */
function openCity(id) {
  const c = CITIES.find(x => x.id === id); if (!c) return;
  const reg = REGIONS[c.region];
  const cityFoods = FOODS.filter(f => f.region === c.region).slice(0, 4);
  const nearby = CITIES.filter(x => x.id !== c.id && x.region === c.region)
    .map(x => ({ x, d: Math.hypot(x.lat - c.lat, x.lng - c.lng) }))
    .sort((a, b) => a.d - b.d).slice(0, 3).map(o => o.x);

  $("#cityModalSheet").innerHTML = `
    <button class="modal__close" data-close>✕</button>
    <div class="modal__hero"><i style="${cityArt(c)}"></i>
      <div class="cm__region" style="color:${reg.color}">${reg.name} · ${c.district}${c.featured ? " · ★ featured destination" : ""}</div>
      <h3>${c.name}</h3>
    </div>
    <div class="modal__body">
      <div class="cm__facts">
        <div><b>Population</b><span>${c.pop}</span></div>
        <div><b>Best season</b><span>${c.season}</span></div>
        <div><b>Climate</b><span>${c.climate}</span></div>
        <div><b>Region</b><span>${reg.name}</span></div>
      </div>
      <h4>Overview</h4><p>${c.blurb}</p>
      <h4>Historical context</h4><p>${c.history}</p>
      <div class="modal__cols">
        <div><h4>Top places</h4><div class="pill-list">${c.top.map(t => `<span>${t}</span>`).join("")}</div></div>
        <div><h4>Hidden gems</h4><div class="pill-list">${c.gems.map(t => `<span class="gem">${t}</span>`).join("")}</div></div>
      </div>
      <h4>Eat here</h4><div class="pill-list">${c.foods.map(t => `<span class="gold">${t}</span>`).join("")}</div>
      ${cityFoods.length ? `<h4>From the regional food archive</h4><div class="pill-list">
        ${cityFoods.map(f => `<span class="gold" style="cursor:pointer" data-foodlink="${f.id}">❋ ${f.name}</span>`).join("")}</div>` : ""}
      ${nearby.length ? `<h4>Nearby routes</h4><div class="pill-list">
        ${nearby.map(n => `<span style="cursor:pointer" data-citylink="${n.id}">→ ${n.name}</span>`).join("")}</div>` : ""}
      <h4>Stay</h4><p>${stayLine(c)}</p>
      <div class="modal__actions">
        <button class="btn btn--solar btn--sm" data-favbig>${isFav("city", c.id) ? "♥ In my collection" : "♡ Save to my collection"}</button>
        <button class="btn btn--ghost btn--sm" data-locate>⌖ Locate on the atlas</button>
      </div>
    </div>`;
  const modal = $("#cityModal");
  modal.hidden = false; document.body.style.overflow = "hidden";
  $("[data-favbig]", modal).onclick = e => {
    toggleFav("city", c.id);
    e.target.textContent = isFav("city", c.id) ? "♥ In my collection" : "♡ Save to my collection";
    renderCities();
  };
  $("[data-locate]", modal).onclick = () => {
    closeModals();
    $("#map").scrollIntoView({ behavior: "smooth" });
    if (!["madeira","acores"].includes(c.region)) setTimeout(() => selectCityOnMap(c), 600);
    else showCityPanel(c);
  };
  $$("[data-foodlink]", modal).forEach(s => s.onclick = () => openFood(s.dataset.foodlink));
  $$("[data-citylink]", modal).forEach(s => s.onclick = () => openCity(s.dataset.citylink));
}

function stayLine(c) {
  if (c.tags.includes("luxury")) return "Design hotels, wine quintas and pousadas — book the view, not just the room.";
  if (c.tags.includes("hidden")) return "Restored village houses and rural turismo stays — sleep inside the heritage itself.";
  if (c.tags.includes("family")) return "Apart-hotels and beach-side guesthouses with easy walking distances for small legs.";
  return "Boutique guesthouses in the historic centre keep you inside the story after dark.";
}

/* ============================================================
   FOOD DATABASE
   ============================================================ */
const CAT_LABEL = { seafood:"Seafood", meat:"Meat", desserts:"Desserts", wine:"Wine & Spirits", cheese:"Cheese", street:"Street Food", regional:"Regional Dishes" };

function foodFilters() {
  $("#ffRegion").innerHTML += Object.entries(REGIONS).map(([id, r]) => `<option value="${id}">${r.name}</option>`).join("");
  ["ffRegion","ffPrice","ffSeason","ffMichelin","ffLocal"].forEach(id => $("#" + id).addEventListener("change", renderFoods));
  $("#ffIngredient").addEventListener("input", renderFoods);
  $(".tastematch__chips").addEventListener("click", e => {
    const b = e.target.closest("[data-taste]"); if (!b) return;
    b.classList.toggle("is-active");
    renderFoods();
  });
}

function renderFoods() {
  const region = $("#ffRegion").value, price = $("#ffPrice").value, season = $("#ffSeason").value;
  const mich = $("#ffMichelin").checked, local = $("#ffLocal").checked;
  const ing = norm($("#ffIngredient").value.trim());
  const tastes = $$(".tastematch__chips .is-active").map(b => b.dataset.taste);

  const list = FOODS.filter(f =>
    (region === "all" || f.region === region) &&
    (price === "all" || f.price === +price) &&
    (season === "all" || f.season === season || f.season === "all") &&
    (!mich || f.michelin) &&
    (!local || f.local) &&
    (!ing || f.ingredients.some(i => norm(i).includes(ing)) || norm(f.name).includes(ing)) &&
    (!tastes.length || tastes.includes(f.cat)));

  $("#foodGrid").innerHTML = list.map(f => `
    <article class="foodcard" data-food="${f.id}">
      <button class="fav ${isFav("food", f.id) ? "is-fav" : ""}" data-favfood="${f.id}" aria-label="Save ${f.name}">♥</button>
      <div class="foodcard__cat">${CAT_LABEL[f.cat]} · ${REGIONS[f.region].name}</div>
      <h3>${f.name}</h3>
      <p>${f.history}</p>
      <div class="foodcard__foot">
        <span class="price">${"€".repeat(f.price)}</span>
        ${f.michelin ? `<span class="mich">✦ fine dining</span>` : ""}
        ${f.season !== "all" ? `<span>❄ ${f.season}</span>` : ""}
        ${f.local ? `<span>❋ local favourite</span>` : ""}
      </div>
    </article>`).join("");
  $("#foodCount").textContent = `${list.length} of ${FOODS.length} dishes, wines & rituals on file`;
}

$("#foodGrid").addEventListener("click", e => {
  const fav = e.target.closest("[data-favfood]");
  if (fav) { toggleFav("food", fav.dataset.favfood); fav.classList.toggle("is-fav"); return; }
  const card = e.target.closest(".foodcard");
  if (card) openFood(card.dataset.food);
});

function openFood(id) {
  const f = FOODS.find(x => x.id === id); if (!f) return;
  const reg = REGIONS[f.region];
  const regionCities = CITIES.filter(c => c.region === f.region).slice(0, 3);
  $("#foodModalSheet").innerHTML = `
    <button class="modal__close" data-close>✕</button>
    <div class="modal__hero"><i style="background:
        radial-gradient(60% 70% at 70% 10%, ${reg.color}66, transparent 65%),
        radial-gradient(45% 50% at 25% 90%, rgba(212,86,106,.4), transparent 70%),
        linear-gradient(160deg, #1c1410, #0b0f17)"></i>
      <div class="cm__region" style="color:${reg.color}">${CAT_LABEL[f.cat]} · ${reg.name}</div>
      <h3>${f.name}</h3>
    </div>
    <div class="modal__body">
      <div class="cm__facts">
        <div><b>Budget</b><span>${"€".repeat(f.price)}</span></div>
        <div><b>Season</b><span>${f.season === "all" ? "All year" : f.season}</span></div>
        <div><b>Origin</b><span>${f.origin}</span></div>
        <div><b>Status</b><span>${f.michelin ? "✦ On fine-dining menus" : "❋ People's classic"}</span></div>
      </div>
      <h4>History</h4><p>${f.history}</p>
      <h4>Where to try it</h4><div class="pill-list">${f.where.map(w => `<span class="gold">${w}</span>`).join("")}</div>
      <h4>Pair it with</h4><p>${f.pairing}</p>
      <h4>Cultural note</h4><p>${f.note}</p>
      <h4>On the map — explore ${reg.name}</h4>
      <div class="pill-list">${regionCities.map(c => `<span style="cursor:pointer" data-citylink="${c.id}">⌖ ${c.name}</span>`).join("")}</div>
      <div class="modal__actions">
        <button class="btn btn--solar btn--sm" data-favbig>${isFav("food", f.id) ? "♥ In my collection" : "♡ Save this flavour"}</button>
      </div>
    </div>`;
  const modal = $("#foodModal");
  modal.hidden = false; document.body.style.overflow = "hidden";
  $("[data-favbig]", modal).onclick = e => {
    toggleFav("food", f.id);
    e.target.textContent = isFav("food", f.id) ? "♥ In my collection" : "♡ Save this flavour";
    renderFoods();
  };
  $$("[data-citylink]", modal).forEach(s => s.onclick = () => openCity(s.dataset.citylink));
}

/* ============================================================
   MODALS shared
   ============================================================ */
function closeModals() {
  $$(".modal").forEach(m => m.hidden = true);
  document.body.style.overflow = "";
}
document.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModals(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeModals(); $("#favDrawer").hidden = true; $("#concierge").hidden = true; } });

/* ============================================================
   FAVOURITES
   ============================================================ */
function isFav(type, id) { return state.favs.some(f => f.type === type && f.id === id); }
function toggleFav(type, id) {
  const i = state.favs.findIndex(f => f.type === type && f.id === id);
  i >= 0 ? state.favs.splice(i, 1) : state.favs.push({ type, id });
  saveFavs(); renderFavDrawer();
}
function renderFavDrawer() {
  const el = $("#favList");
  if (!state.favs.length) {
    el.innerHTML = `<div class="drawer__empty">Nothing saved yet.<br/>Tap ♥ on any city or dish to start your collection.</div>`;
    return;
  }
  el.innerHTML = state.favs.map(f => {
    const item = f.type === "city" ? CITIES.find(c => c.id === f.id) : FOODS.find(x => x.id === f.id);
    if (!item) return "";
    const sub = f.type === "city" ? REGIONS[item.region].name + " · city" : CAT_LABEL[item.cat] + " · flavour";
    return `<div class="favitem">
      <span style="color:${f.type === "city" ? REGIONS[item.region].color : "var(--rose)"}">${f.type === "city" ? "⌖" : "❋"}</span>
      <div><b>${item.name}</b><small>${sub}</small></div>
      <button data-go="${f.type}:${f.id}" title="Open">→</button>
      <button data-del="${f.type}:${f.id}" title="Remove">✕</button>
    </div>`;
  }).join("");
  $$("[data-go]", el).forEach(b => b.onclick = () => {
    const [t, id] = b.dataset.go.split(":");
    $("#favDrawer").hidden = true;
    t === "city" ? openCity(id) : openFood(id);
  });
  $$("[data-del]", el).forEach(b => b.onclick = () => {
    const [t, id] = b.dataset.del.split(":");
    toggleFav(t, id); renderCities(); renderFoods();
  });
}
$("#favToggle").addEventListener("click", () => { renderFavDrawer(); $("#favDrawer").hidden = !$("#favDrawer").hidden; });
document.addEventListener("click", e => { if (e.target.closest("[data-closefav]")) $("#favDrawer").hidden = true; });

/* ============================================================
   FCR — eat panes, then/now, blossom
   ============================================================ */
const FCR_PANES = {
  oil: { t:"Local olive oil — Riba-Côa green gold", p:"Centenary olive trees on schist terraces give a peppery, low-acidity oil pressed each November. Visit a working lagar, taste the new oil on ember-toasted tiborna bread, and take a dark-glass bottle home.", pills:["November press season","Tiborna ritual","Quinta tastings","DOP Beira interior"] },
  cheese: { t:"Regional cheeses — thistle & mountain milk", p:"This is Queijo da Serra country: raw ewe's milk curdled with wild cardoon thistle, aged in cool granite rooms until the heart turns to amber cream. February's cheese fairs are the connoisseur's pilgrimage.", pills:["Queijo da Serra DOP","Spoon, never knife","February cheese fairs","Requeijão with pumpkin jam"] },
  roast: { t:"Traditional roasts — the wood-oven table", p:"Borrego assado (roast lamb) and cabrito slow-cooked in village bread ovens, ordered a day ahead and served with batatas assadas in the pan juices. Sunday lunch here is an event with its own gravity.", pills:["Borrego assado","Cabrito da Beira","Order a day ahead","Wood-oven potatoes"] },
  wine: { t:"Wines — frontier altitude vintages", p:"High-altitude vineyards between the Douro and the Côa give tense, mineral reds and surprising whites. Small producers around Castelo Rodrigo and Pinhel pour from cellars carved in granite.", pills:["Beira Interior DOC","Altitude reds","Granite cellars","Barca d'Alva river quintas"] },
  almond: { t:"Almond products — the blossom economy", p:"In late February the plateau turns white-pink with almond blossom. The harvest becomes amêndoas cobertas — sugar-coated by hand over three days — plus almond tortas and blossom-season market sweets.", pills:["Amêndoa coberta","Blossom festivals Feb–Mar","Hand-coated for 3 days","Market sweet stalls"] },
  season: { t:"Seasonal cuisine — the plateau calendar", p:"Spring lamb and wild asparagus; summer river fish and tomato rice; autumn game, mushrooms and the olive press; winter cabbage soups, smoked sausages and chestnuts on every corner brazier.", pills:["Spring: lamb & asparagus","Summer: river table","Autumn: game & new oil","Winter: chestnut braziers"] }
};
(() => {
  const pane = $("#fcrEatPane");
  const render = key => {
    const d = FCR_PANES[key];
    pane.innerHTML = `<h4>${d.t}</h4><p>${d.p}</p><div class="pane__row">${d.pills.map(x => `<span>${x}</span>`).join("")}</div>`;
  };
  render("oil");
  $("#fcrEatChips").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$("#fcrEatChips .chip").forEach(x => x.classList.toggle("is-active", x === b));
    render(b.dataset.pane);
  });
  $("#fcrOpen").addEventListener("click", () => openCity("fcr"));

  /* blossom petals */
  const bl = $("#blossom");
  for (let i = 0; i < 26; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDuration = 7 + Math.random() * 9 + "s";
    p.style.animationDelay = -Math.random() * 14 + "s";
    p.style.setProperty("--px", (Math.random() * 160 - 80) + "px");
    p.style.transform = `scale(${.6 + Math.random() * .9})`;
    bl.appendChild(p);
  }

  /* then vs now slider */
  const stage = $("#thenNow"), now = $("#tnNow"), div = $("#tnDivider");
  const setX = clientX => {
    const r = stage.getBoundingClientRect();
    const p = Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100));
    now.style.clipPath = `inset(0 0 0 ${p}%)`;
    div.style.left = p + "%";
  };
  let drag = false;
  stage.addEventListener("pointerdown", e => { drag = true; setX(e.clientX); stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", e => drag && setX(e.clientX));
  stage.addEventListener("pointerup", () => drag = false);
})();

/* ============================================================
   EXPERIENCE ENGINE
   ============================================================ */
(() => {
  const stylesEl = $("#engineStyles");
  stylesEl.innerHTML = TRAVEL_STYLES.map(s =>
    `<button class="stylebtn ${state.styles.has(s.id) ? "is-active" : ""}" data-style="${s.id}">
      <i>${s.icon}</i>${s.name}<small>${s.desc}</small></button>`).join("");
  stylesEl.addEventListener("click", e => {
    const b = e.target.closest("[data-style]"); if (!b) return;
    const id = b.dataset.style;
    state.styles.has(id) ? state.styles.delete(id) : state.styles.add(id);
    if (!state.styles.size) state.styles.add(id); /* keep at least one */
    b.classList.toggle("is-active", state.styles.has(id));
  });
  $("#engineDays").addEventListener("click", e => {
    const b = e.target.closest("[data-days]"); if (!b) return;
    state.days = +b.dataset.days;
    $$("#engineDays button").forEach(x => x.classList.toggle("is-active", x === b));
  });
  $("#engineGo").addEventListener("click", generateItinerary);
})();

function generateItinerary() {
  const styles = [...state.styles];
  const stops = { 3: 2, 7: 4, 14: 7, 30: 11 }[state.days];
  const scored = CITIES.map(c => ({ c, score: c.tags.filter(t => styles.includes(t)).length + (c.featured ? .5 : 0) }))
    .filter(o => o.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, stops * 2);

  /* pick top scorers, then order north → south as a route */
  const route = scored.slice(0, stops).map(o => o.c).sort((a, b) => b.lat - a.lat);
  const perStop = Math.max(1, Math.floor(state.days / route.length));
  let day = 1;

  const styleNames = styles.map(s => TRAVEL_STYLES.find(t => t.id === s).name).join(" + ");
  const el = $("#itinerary");
  el.hidden = false;
  el.innerHTML = `
    <div class="itinerary__head">
      <h3>${state.days} days of ${styleNames}</h3>
      <p>A north-to-south thread through ${route.length} stops — generated from the archive, yours to bend.</p>
    </div>` +
    route.map((c, i) => {
      const span = i === route.length - 1 ? state.days - day + 1 : perStop;
      const label = span > 1 ? `DAY ${day}–${day + span - 1}` : `DAY ${day}`;
      day += span;
      const pick = c.tags.includes("food") ? `Eat: ${c.foods[0]}` : `Taste: ${c.foods[0] || "the local table"}`;
      return `<div class="itistep">
        <div class="itistep__day">${label}</div>
        <div class="itistep__body">
          <h4>${c.name} <button data-open="${c.id}">open file →</button></h4>
          <p>${c.blurb}</p>
          <div class="itistep__pills">
            <span>✦ ${c.top[0]}</span><span>◈ ${c.gems[0]}</span><span>❋ ${pick}</span><span>☼ ${c.season}</span>
          </div>
        </div>
      </div>`;
    }).join("");
  $$("[data-open]", el).forEach(b => b.onclick = () => openCity(b.dataset.open));
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ============================================================
   DISCOVERY MODES
   ============================================================ */
$("#modesGrid").innerHTML = DISCOVERY_MODES.map(m =>
  `<button class="modecard" data-tag="${m.tag}"><i>${m.icon}</i><h3>${m.name}</h3><p>${m.desc}</p></button>`).join("");
$("#modesGrid").addEventListener("click", e => {
  const b = e.target.closest("[data-tag]"); if (!b) return;
  state.tag = b.dataset.tag; state.region = "all";
  $$("#tagFilters button").forEach(x => x.classList.toggle("is-active", x.dataset.tag === state.tag));
  $$("#regionFilters button").forEach(x => x.classList.toggle("is-active", x.dataset.region === "all"));
  renderCities();
  $("#cities").scrollIntoView({ behavior: "smooth" });
});

/* ============================================================
   TIMELINE
   ============================================================ */
(() => {
  const rail = $("#timelineRail"), card = $("#timelineCard");
  rail.innerHTML = ERAS.map((e, i) =>
    `<button class="erabtn ${i === 0 ? "is-active" : ""}" data-era="${e.id}"><i>${e.icon}</i>${e.name}</button>`).join("");
  const render = id => {
    const e = ERAS.find(x => x.id === id);
    card.innerHTML = `
      <div class="era__years">${e.years}</div>
      <h3>${e.icon} ${e.name}</h3>
      <p>${e.text}</p>
      <div class="era__sites">${e.sites.map(s => `<span>⌖ ${s}</span>`).join("")}</div>`;
  };
  render("roman");
  rail.addEventListener("click", ev => {
    const b = ev.target.closest("[data-era]"); if (!b) return;
    $$(".erabtn", rail).forEach(x => x.classList.toggle("is-active", x === b));
    render(b.dataset.era);
  });
})();

/* ============================================================
   ATLAS CONCIERGE — rule-based, trained on the archive
   ============================================================ */
const conciergeLog = $("#conciergeLog");
function aiSay(html, links = []) {
  const div = document.createElement("div");
  div.className = "msg msg--ai";
  div.innerHTML = html + (links.length ? `<div class="msg__links">${links.map(l =>
    `<button data-act="${l.act}">${l.label}</button>`).join("")}</div>` : "");
  conciergeLog.appendChild(div);
  $$("[data-act]", div).forEach(b => b.onclick = () => {
    const [t, id] = b.dataset.act.split(":");
    if (t === "city") openCity(id);
    if (t === "food") openFood(id);
    if (t === "go") { $("#concierge").hidden = true; $(id).scrollIntoView({ behavior: "smooth" }); }
  });
  conciergeLog.scrollTop = conciergeLog.scrollHeight;
}
function userSay(text) {
  const div = document.createElement("div");
  div.className = "msg msg--user";
  div.textContent = text;
  conciergeLog.appendChild(div);
  conciergeLog.scrollTop = conciergeLog.scrollHeight;
}

function conciergeAnswer(q) {
  const n = norm(q);
  /* direct city / food hits */
  const city = CITIES.find(c => n.includes(norm(c.name)));
  if (city) {
    return aiSay(`<b>${city.name}</b> — ${city.blurb} Best season: <b>${city.season}</b>. Don't miss ${city.top[0]} and, quietly, ${city.gems[0].toLowerCase()}.`,
      [{ act: `city:${city.id}`, label: `Open ${city.name} file →` }]);
  }
  const food = FOODS.find(f => n.includes(norm(f.name).split(" ")[0]) && norm(f.name).split(" ")[0].length > 4);
  if (food) {
    return aiSay(`<b>${food.name}</b> — ${food.history} Try it at ${food.where[0]}. Pair: ${food.pairing.toLowerCase()}.`,
      [{ act: `food:${food.id}`, label: "Open the dish file →" }]);
  }
  /* intents */
  const intents = [
    { k:["hidden","secret","escondid","unknown","off the beaten"], r:() => {
      const picks = CITIES.filter(c => c.tags.includes("hidden")).sort(() => .5 - Math.random()).slice(0, 3);
      aiSay(`The archive keeps its best pages quiet. Three from the hidden shelf: <b>${picks.map(p => p.name).join("</b>, <b>")}</b>.`,
        picks.map(p => ({ act: `city:${p.id}`, label: p.name + " →" }))); } },
    { k:["eat","food","comer","hungry","dish","restaurant"], r:() => {
      const picks = FOODS.sort(() => .5 - Math.random()).slice(0, 3);
      aiSay(`Portugal is a table with 800 km of coastline. Start with <b>${picks[0].name}</b> (${REGIONS[picks[0].region].name}), then ${picks[1].name}, then ${picks[2].name} for courage.`,
        picks.map(p => ({ act: `food:${p.id}`, label: p.name + " →" }))); } },
    { k:["beach","praia","swim","sea"], r:() => {
      aiSay(`For golden cliffs: <b>Lagos</b>. For island sand: <b>Porto Santo</b>. For wild Atlantic: <b>Vila Nova de Milfontes</b>.`,
        [{ act:"city:lagos", label:"Lagos →" }, { act:"city:portosanto", label:"Porto Santo →" }, { act:"city:vnmilfontes", label:"Milfontes →" }]); } },
    { k:["surf","wave","onda"], r:() => {
      aiSay(`<b>Nazaré</b> for the 25-metre winter monsters, <b>Ericeira</b> for the World Surfing Reserve, <b>Sagres</b> for the end-of-the-world session.`,
        [{ act:"city:nazare", label:"Nazaré →" }, { act:"city:ericeira", label:"Ericeira →" }, { act:"city:sagres", label:"Sagres →" }]); } },
    { k:["wine","vinho","drink","port "], r:() => {
      aiSay(`Follow the river: <b>Porto</b> for the lodges, <b>Peso da Régua</b> for the terraced source, <b>Monsaraz</b> for amphora wine under dark skies.`,
        [{ act:"food:vinhoporto", label:"Port wine →" }, { act:"city:regua", label:"Douro Valley →" }]); } },
    { k:["family","kids","crianc","children"], r:() => {
      const picks = CITIES.filter(c => c.tags.includes("family")).slice(0, 3);
      aiSay(`With small explorers: <b>${picks.map(p => p.name).join("</b>, <b>")}</b> — castles, boats and beaches with short walking distances.`,
        picks.map(p => ({ act: `city:${p.id}`, label: p.name + " →" }))); } },
    { k:["itinerary","route","plan","roteiro","days","week"], r:() => {
      aiSay(`That's a job for the <b>Experience Engine</b> — pick your travel styles and a duration, and I'll thread the route north to south.`,
        [{ act:"go:#journey", label:"Open the engine →" }]); } },
    { k:["winter","summer","spring","autumn","season","when"], r:() => {
      aiSay(`February: almond blossom on the <b>Riba-Côa plateau</b>. June: sardine smoke in <b>Lisbon</b>. September: harvest in the <b>Douro</b>. Winter: queijo da Serra and big waves in <b>Nazaré</b>.`,
        [{ act:"city:fcr", label:"Blossom country →" }, { act:"city:nazare", label:"Big-wave winter →" }]); } },
    { k:["castle","castelo","history","historic","medieval"], r:() => {
      aiSay(`Nine centuries on file. Start where the country started — <b>Guimarães</b> — then the frontier line: <b>Castelo Rodrigo</b>, <b>Marvão</b>, <b>Monsaraz</b>.`,
        [{ act:"city:guimaraes", label:"Guimarães →" }, { act:"city:fcr", label:"Castelo Rodrigo →" }, { act:"city:marvao", label:"Marvão →" }]); } },
    { k:["island","ilha","azores","acores","madeira"], r:() => {
      aiSay(`Two archipelagos, two moods: <b>Madeira</b> is the eternal-spring garden; the <b>Açores</b> are raw volcano poetry — crater lakes, whales and stew cooked by the earth itself.`,
        [{ act:"city:funchal", label:"Funchal →" }, { act:"city:pontadelgada", label:"Ponta Delgada →" }]); } }
  ];
  for (const it of intents) if (it.k.some(k => n.includes(k))) return it.r();

  aiSay(`The archive holds <b>${CITIES.length} places</b> and <b>${FOODS.length} flavours</b>. Ask me about a city, a craving, a season — or say <i>"hidden"</i>, <i>"surf"</i>, <i>"wine"</i>, <i>"family"</i>, <i>"castles"</i>…`,
    [{ act:"go:#map", label:"Or just open the atlas →" }]);
}

$("#conciergeFab").addEventListener("click", () => {
  const c = $("#concierge");
  c.hidden = !c.hidden;
  if (!c.hidden && !conciergeLog.children.length) {
    aiSay(`Olá! I'm the <b>Atlas Concierge</b> — I've read every page of this archive. Where shall we begin: a city, a craving, or a season?`,
      [{ act:"city:fcr", label:"Surprise me →" }, { act:"go:#journey", label:"Plan a journey →" }]);
  }
});
$("#conciergeClose").addEventListener("click", () => $("#concierge").hidden = true);
$("#conciergeForm").addEventListener("submit", e => {
  e.preventDefault();
  const t = $("#conciergeText").value.trim();
  if (!t) return;
  userSay(t);
  $("#conciergeText").value = "";
  setTimeout(() => conciergeAnswer(t), 450);
});

/* ============================================================
   SOUNDSCAPE — generated Atlantic (no audio files)
   ============================================================ */
let audio = null;
function buildOcean() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { /* brown noise */
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    d[i] = last * 3.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.0;
  const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
  lfo.frequency.value = 0.085; lfoGain.gain.value = 0.06;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(); lfo.start();
  gain.gain.setTargetAtTime(0.12, ctx.currentTime, 1.5);
  return { ctx, gain };
}
$("#soundToggle").addEventListener("click", function () {
  state.sound = !state.sound;
  this.classList.toggle("is-on", state.sound);
  this.textContent = state.sound ? "◉" : "◌";
  if (state.sound) { if (!audio) audio = buildOcean(); else { audio.ctx.resume(); audio.gain.gain.setTargetAtTime(0.12, audio.ctx.currentTime, 1); } }
  else if (audio) audio.gain.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.6);
});

/* ============================================================
   BOOT
   ============================================================ */
renderRegionFilters();
renderTagFilters();
renderCities();
foodFilters();
renderFoods();
saveFavs();
