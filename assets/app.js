(() => {
  const TRIP = window.TRIP;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const fmt = new Intl.NumberFormat("ru-RU");
  const phpToRub = TRIP.meta.phpToRub;

  let map = null;
  let budgetChart = null;
  let radarChart = null;
  let globe = null;
  let poiLayer = null;
  const routeGroups = {};
  let currentRoute = "base";
  let myPlanRoute = "base";
  let routeMessage = "";
  const POI = window.POI_META || {};
  const BASE_PLAN = TRIP.basePlan;
  const MANILA_IDS = new Set(["manila", "manila2"]);
  const ISLAND_NIGHTS_TOTAL = 13;
  const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  const DOW = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  let selected = loadSelection();
  let routeDraft = loadRouteDraft();
  let customPlan = loadCustomPlan();
  if (customPlan) {
    currentRoute = "custom";
    myPlanRoute = "custom";
  }

  function loadSelection() {
    try {
      const raw = JSON.parse(localStorage.getItem("ph2027-selected") || "{}");
      if (raw && Object.keys(raw).length) return raw;
    } catch {}
    try {
      if (window.name.startsWith("ph2027-selected:")) {
        const raw = JSON.parse(window.name.slice("ph2027-selected:".length));
        if (raw && typeof raw === "object") return raw;
      }
    } catch {}
    return {};
  }

  function saveSelection() {
    const raw = JSON.stringify(selected);
    try { localStorage.setItem("ph2027-selected", raw); } catch {}
    window.name = `ph2027-selected:${raw}`;
  }

  /* ---------- route draft / custom plan ---------- */
  function defaultDraft() {
    const nights = {};
    (BASE_PLAN?.stops || []).forEach(s => {
      if (!MANILA_IDS.has(s.id)) nights[s.id] = s.nights;
    });
    return { ids: Object.keys(nights), nights };
  }

  function normalizeDraft(raw) {
    const nights = {};
    const ids = [];
    (TRIP.islandOrder || []).forEach(id => {
      const n = Math.max(0, Math.min(9, Math.round(Number(raw?.nights?.[id] || 0))));
      if (n > 0 && (raw?.ids || []).includes(id)) {
        ids.push(id);
        nights[id] = n;
      }
    });
    if (!ids.length) return defaultDraft();
    return { ids, nights };
  }

  function loadRouteDraft() {
    try {
      const raw = JSON.parse(localStorage.getItem("ph2027-route-draft") || "null");
      if (raw && Array.isArray(raw.ids) && raw.nights) return normalizeDraft(raw);
      const applied = JSON.parse(localStorage.getItem("ph2027-route") || "null");
      if (applied?.applied && Array.isArray(applied.ids) && applied.nights) return normalizeDraft(applied);
    } catch {}
    return defaultDraft();
  }

  function loadCustomPlan() {
    try {
      const raw = JSON.parse(localStorage.getItem("ph2027-route") || "null");
      if (raw?.applied && Array.isArray(raw.ids) && raw.nights) {
        return buildCustomPlan(raw.ids, raw.nights);
      }
    } catch {}
    return null;
  }

  function saveRouteDraft() {
    try { localStorage.setItem("ph2027-route-draft", JSON.stringify(routeDraft)); } catch {}
  }

  function saveCustomPlan(plan) {
    try {
      localStorage.setItem("ph2027-route", JSON.stringify({
        applied: true, ids: plan.ids, nights: plan.nights
      }));
    } catch {}
  }

  function clearCustomPlan() {
    try { localStorage.removeItem("ph2027-route"); } catch {}
  }

  function dateAt(offset) {
    return new Date(2027, 1, 7 + offset);
  }

  function fmtDate(d) {
    return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  }

  function fmtRange(startOffset, nights) {
    const a = dateAt(startOffset);
    const b = dateAt(startOffset + Math.max(0, nights - 1));
    if (nights <= 1) return fmtDate(a);
    return `${fmtDate(a)}–${fmtDate(b)}`;
  }

  function islandById(id) {
    return TRIP.islands.find(i => i.id === id) || null;
  }

  function islandShort(id) {
    const island = islandById(id);
    if (!island) return id;
    return island.name.replace(" / Панглао", "").replace("Себу-юг", "Себу");
  }

  function coordsFor(id) {
    if (id === "manila" || id === "manila2") return [14.5995, 120.9842];
    return islandById(id)?.coords || [0, 0];
  }

  function connectionFor(a, b) {
    const conns = TRIP.connections || {};
    const direct = conns[`${a}|${b}`];
    if (direct) {
      return {
        ...direct,
        from: islandShort(a),
        to: islandShort(b),
        fromCoords: direct.fromCoords || coordsFor(a),
        toCoords: direct.toCoords || coordsFor(b),
        via: direct.via || null
      };
    }
    const reverse = conns[`${b}|${a}`];
    if (reverse) {
      return {
        ...reverse,
        from: islandShort(a),
        to: islandShort(b),
        fromCoords: reverse.toCoords || coordsFor(a),
        toCoords: reverse.fromCoords || coordsFor(b),
        via: reverse.via || null
      };
    }
    return {
      from: islandShort(a),
      to: islandShort(b),
      mode: "flight",
      operator: "через Себу/Манилу",
      duration: "уточнить",
      price: "—",
      status: "уточнить",
      fromCoords: coordsFor(a),
      toCoords: coordsFor(b),
      note: "Прямого сегмента нет в базе — проверить на 12Go и у авиакомпании. Лучше не ставить в один день с длинным трансфером."
    };
  }

  function pickActivities(island, count) {
    const musts = (island.highlights || []).filter(a => a.type === "must");
    const rest = (island.highlights || []).filter(a => a.type !== "must" && a.name !== island.beachDay?.name);
    const offbeat = island.offbeat || [];
    const pool = [...musts, ...rest, ...offbeat];
    const out = [];
    const used = new Set();
    for (let i = 0; i < count; i++) {
      let pick = null;
      if (i === 1 && island.beachDay) pick = island.beachDay;
      if (!pick) pick = pool.find(a => !used.has(a.name)) || null;
      if (!pick && island.beachDay && !used.has(island.beachDay.name)) pick = island.beachDay;
      if (!pick) {
        out.push({
          name: "Свободный день",
          desc: `Пляж рядом с базой, кафе, рынок и ранний ужин. Никаких обязательных туров — день на восстановление.`,
          pop: 1, cost: 1, uniq: 2, type: "beachday"
        });
      } else {
        used.add(pick.name);
        out.push(pick);
      }
    }
    return out;
  }

  function buildCustomPlan(ids, nights) {
    const ordered = (TRIP.islandOrder || []).filter(id => ids.includes(id) && Number(nights[id]) > 0);
    const total = ordered.reduce((s, id) => s + Number(nights[id] || 0), 0);
    if (!ordered.length || total !== ISLAND_NIGHTS_TOTAL) return null;

    const stops = [{
      id: "manila", name: "Манила", coords: [14.5995, 120.9842], type: "city",
      color: "#fbbf24", nights: 1, days: "7 фев", note: "Прилёт 08:05 · ночь в гостинице"
    }];
    const days = [{
      date: "7 фев", dow: "вс", place: "Манила", type: "arrival",
      title: "Прилёт TK264 08:05",
      desc: "Паспортный контроль, трансфер, отдых. Вечером — короткая прогулка и ужин. Ночь в Маниле."
    }];
    const legs = [];
    let cursor = 1;
    let prevId = "manila";

    ordered.forEach((id, idx) => {
      const island = islandById(id);
      const n = Number(nights[id]);
      const leg = connectionFor(prevId, id);
      legs.push(leg);
      stops.push({
        id,
        name: island?.name || id,
        coords: island?.coords || coordsFor(id),
        type: island?.mapType || "beach",
        color: island?.color || "#22d3ee",
        nights: n,
        days: fmtRange(cursor, n),
        note: `${n} ноч. · ${island?.beachDay?.beach || "пляж и day trips"}`
      });

      const transferTitle = leg.mode === "ferry"
        ? `Паром ${leg.from} → ${leg.to}`
        : `Перелёт ${leg.from} → ${leg.to}`;
      days.push({
        date: fmtDate(dateAt(cursor)),
        dow: DOW[dateAt(cursor).getDay()],
        place: islandShort(id),
        type: "transfer",
        title: transferTitle,
        desc: `${leg.operator}, ${leg.duration}. ${leg.note} День переезда — без туров, вечером заселение и отдых.`
      });

      const fullDays = Math.max(0, n - 1);
      const acts = pickActivities(island, fullDays);
      for (let j = 0; j < fullDays; j++) {
        const a = acts[j];
        const d = dateAt(cursor + 1 + j);
        days.push({
          date: fmtDate(d),
          dow: DOW[d.getDay()],
          place: islandShort(id),
          type: "activity",
          title: a?.name || "Свободный день",
          desc: `${a?.desc || "Пляж рядом с базой и ранний ужин."} Вечером — возвращение на базу, без второго тура.`
        });
      }
      cursor += n;
      prevId = id;
    });

    const back = connectionFor(prevId, "manila");
    legs.push(back);
    const backDate = dateAt(cursor);
    days.push({
      date: fmtDate(backDate),
      dow: DOW[backDate.getDay()],
      place: "Манила",
      type: "transfer",
      title: `${back.from} → Манила`,
      desc: `${back.operator}, ${back.duration}. ${back.note} Заселение в Makati/BGC/Pasay, вечером — прогулка и ужин.`
    });
    const depDate = dateAt(cursor + 1);
    days.push({
      date: fmtDate(depDate),
      dow: DOW[depDate.getDay()],
      place: "Манила",
      type: "departure",
      title: "День в Маниле + вылет 21:35",
      desc: "Intramuros/Binondo утром, шопинг днём, аэропорт к 18:30. Ночь перед вылетом — в гостинице, без переездов."
    });
    stops.push({
      id: "manila2", name: "Манила", coords: [14.5995, 120.9842], type: "city",
      color: "#fbbf24", nights: 1, days: fmtRange(cursor, 1), note: "День, вечер и ночь перед вылетом"
    });

    return { ids: ordered, nights: Object.fromEntries(ordered.map(id => [id, Number(nights[id])])), stops, legs, days, total };
  }

  function planForRoute(name = currentRoute) {
    if (name === "custom" && customPlan) return customPlan;
    if (name === "compromise") return { stops: TRIP.stops, legs: TRIP.legs, days: TRIP.days, title: "6 остановок" };
    if (name === "katya") return { stops: routeGroups.katya?._stops || TRIP.stops, legs: routeGroups.katya?._legs || TRIP.legs, days: TRIP.days, title: "План Кати" };
    if (name === "misha") return { stops: routeGroups.misha?._stops || TRIP.stops, legs: routeGroups.misha?._legs || TRIP.legs, days: TRIP.days, title: "Активный" };
    return { stops: BASE_PLAN.stops, legs: BASE_PLAN.legs, days: BASE_PLAN.dayPlan, title: BASE_PLAN.title };
  }

  function daysFor(name = myPlanRoute) {
    if (name === "custom" && customPlan) return customPlan.days;
    if (name === "compromise") return TRIP.days;
    return BASE_PLAN.dayPlan;
  }

  function poiKey(islandId, name) {
    return `${islandId}|${name}`;
  }

  function poiMeta(islandId, name) {
    return POI[islandId]?.[name] || null;
  }

  function isSelected(key) {
    return !!selected[key];
  }

  function togglePoi(key) {
    if (selected[key]) delete selected[key];
    else selected[key] = true;
    saveSelection();
    syncSelectionUI();
    renderMyPlan();
  }

  function syncSelectionUI() {
    $$("[data-poi-select]").forEach(cb => {
      const key = cb.dataset.poiSelect;
      cb.checked = isSelected(key);
      cb.closest(".attraction")?.classList.toggle("selected", cb.checked);
      cb.closest(".beach-day-banner")?.classList.toggle("selected", cb.checked);
    });
    $$("[data-poi-toggle]").forEach(btn => {
      const key = btn.dataset.poiToggle;
      btn.textContent = isSelected(key) ? "Убрать" : "В план";
      btn.classList.toggle("active", isSelected(key));
    });
  }

  function initSelectionHandlers() {
    document.addEventListener("change", e => {
      const cb = e.target.closest("input[data-poi-select]");
      if (!cb) return;
      togglePoi(cb.dataset.poiSelect);
    });
    document.addEventListener("click", e => {
      const remove = e.target.closest("[data-poi-remove]");
      if (remove) {
        const key = remove.dataset.poiRemove;
        if (selected[key]) delete selected[key];
        saveSelection();
        syncSelectionUI();
        renderMyPlan();
        return;
      }
      const btn = e.target.closest("[data-poi-toggle]");
      if (!btn) return;
      togglePoi(btn.dataset.poiToggle);
    });
    $("#clearSelection")?.addEventListener("click", () => {
      selected = {};
      try { localStorage.removeItem("ph2027-selected"); } catch {}
      saveSelection();
      syncSelectionUI();
      renderMyPlan();
    });
    $("#myPlanRoute")?.addEventListener("change", e => {
      myPlanRoute = e.target.value;
      renderMyPlan();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initSelectionHandlers();
    initRouteBuilder();
    renderRouteBuilder();
    renderIslands();
    renderMyPlan();
    renderCalendar();
    renderLogistics();
    renderBudgetScenarios();
    renderComparisonCards();
    renderChecklist();
    renderSources();
    renderOverviewRoute();
    initMap();
    initGlobe();
    initCountdown();
    initPrint();
    initBudgetCalculator();
    if (window.lucide) lucide.createIcons();
  });

  /* ---------- tabs ---------- */
  function initTabs() {
    $$(".nav-btn[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => activateTab(btn.dataset.tab));
    });
    $$(".island-tab").forEach(btn => {
      btn.addEventListener("click", () => activateIsland(btn.dataset.island));
    });
    $$(".memo-tab").forEach(btn => {
      btn.addEventListener("click", () => activateMemo(btn.dataset.memo));
    });
    $$("[data-goto]").forEach(el => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        activateTab(el.dataset.goto);
      });
    });
    const fromHash = () => {
      const hash = location.hash.replace("#", "");
      if (hash && $(`#panel-${hash}`)) activateTab(hash);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    window.__phTabsReady = true;
  }

  function activateTab(id) {
    $$(".nav-btn[data-tab]").forEach(b => {
      const on = b.dataset.tab === id;
      b.classList.toggle("active", on);
      if (on) b.scrollIntoView({ block: "nearest", inline: "center" });
    });
    $$(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `panel-${id}`));
    try { history.replaceState(null, "", `#${id}`); } catch {}
    if (id === "map" && map) setTimeout(() => { map.invalidateSize(); fitRoute(); }, 120);
    if (id === "budget") setTimeout(initBudgetChart, 100);
    if (id === "compare") setTimeout(initRadarChart, 100);
    if (id === "myplan") renderMyPlan();
    if (id === "islands") renderRouteBuilder();
    if (id === "calendar") renderCalendar();
    if (id === "logistics") renderLogistics();
    if (id === "overview" && globe) setTimeout(() => resizeGlobe(), 120);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function activateIsland(id) {
    $$(".island-tab").forEach(b => b.classList.toggle("active", b.dataset.island === id));
    $$(".island-panel").forEach(p => p.classList.toggle("active", p.id === `island-${id}`));
  }

  function activateMemo(id) {
    $$(".memo-tab").forEach(b => b.classList.toggle("active", b.dataset.memo === id));
    $$(".memo-panel").forEach(p => p.classList.toggle("active", p.id === `memo-${id}`));
    try { history.replaceState(null, "", `#${id}`); } catch {}
  }

  /* ---------- coefficient helpers ---------- */
  function coef(kind, value, label) {
    if (!value) return "";
    const cls = kind === "pop" ? `pop-${value}` : kind === "cost" ? `cost-${value}` : "uniq";
    const text = kind === "pop" ? `P${value}` : kind === "cost" ? `₱${value}` : `★${value}`;
    const icon = kind === "pop" ? "users" : kind === "cost" ? "coins" : "sparkles";
    return `<span class="coef ${cls}" title="${label}: ${value}/5"><i data-lucide="${icon}" class="w-2.5 h-2.5"></i>${text}</span>`;
  }

  function attractionCard(a, extraClass = "", islandId = "") {
    const meta = poiMeta(islandId, a.name);
    const key = poiKey(islandId, a.name);
    const selectable = meta && meta.c && !meta.skip;
    const active = selectable && isSelected(key);
    const photo = meta?.p;
    const wiki = meta?.w;
    const price = meta?.price;
    return `<article class="attraction ${extraClass} ${active ? "selected" : ""}" data-poi-card="${key}">
      ${photo ? `<figure class="attraction-photo"><img src="${photo}" alt="${a.name}" loading="lazy" decoding="async"><figcaption>Фото: Wikimedia Commons</figcaption></figure>` : ""}
      <div class="flex items-start justify-between gap-3">
        <h4>${a.type === "beachday" ? `<span class="beach-pill"><i data-lucide="sun" class="w-3 h-3"></i> отдых</span> ` : ""}${a.name}</h4>
        <div class="flex flex-wrap gap-1 justify-end">${coef("pop", a.pop, "Попсовость")}${coef("cost", a.cost, "Дорого")}${coef("uniq", a.uniq, "Уникальность")}</div>
      </div>
      <p>${a.desc}</p>
      ${a.safe ? `<p class="mt-2 text-[11px] text-amber-200/80"><i data-lucide="shield-alert" class="inline w-3 h-3 mr-1"></i>${a.safe}</p>` : ""}
      <div class="attraction-actions">
        ${selectable ? `<label class="poi-check"><input type="checkbox" data-poi-select="${key}" ${active ? "checked" : ""}><span>В план</span></label>` : `<span class="poi-off">${meta?.skip ? "не рекомендую" : "справочно"}</span>`}
        ${price != null ? `<span class="poi-price">${price === 0 ? "бесплатно" : `≈ ${fmt.format(price)} PHP`}</span>` : ""}
        ${wiki ? `<a href="${wiki}" target="_blank" rel="noopener noreferrer" class="poi-wiki">Wikipedia ↗</a>` : ""}
      </div>
    </article>`;
  }

  function beachDayBanner(island) {
    const a = island.beachDay;
    if (!a) return "";
    const meta = poiMeta(island.id, a.name);
    const key = poiKey(island.id, a.name);
    const active = isSelected(key);
    return `<div class="beach-day-banner ${active ? "selected" : ""}">
      ${meta?.p ? `<figure class="beach-day-photo"><img src="${meta.p}" alt="${a.beach}" loading="lazy" decoding="async"><figcaption>Фото: Wikimedia Commons</figcaption></figure>` : ""}
      <div class="beach-day-copy">
        <span class="badge badge-cyan"><i data-lucide="sun" class="w-3 h-3"></i> пляжный день</span>
        <h4>${a.name} · ${a.beach}</h4>
        <p>${a.desc}</p>
        <div class="beach-day-actions">
          <label class="poi-check"><input type="checkbox" data-poi-select="${key}" ${active ? "checked" : ""}><span>В план</span></label>
          <span class="poi-price">бесплатно</span>
          ${meta?.w ? `<a href="${meta.w}" target="_blank" rel="noopener noreferrer" class="poi-wiki">Wikipedia ↗</a>` : ""}
        </div>
      </div>
    </div>`;
  }

  /* ---------- islands ---------- */
  function renderIslands() {
    const tabs = $("#islandTabs");
    const panels = $("#islandPanels");
    if (!tabs || !panels) return;
    tabs.innerHTML = "";
    panels.innerHTML = "";

    TRIP.islands.forEach((island, idx) => {
      const tab = document.createElement("button");
      tab.className = `island-tab ${idx === 0 ? "active" : ""}`;
      tab.dataset.island = island.id;
      tab.textContent = island.name;
      tabs.appendChild(tab);

      const panel = document.createElement("section");
      panel.className = `island-panel ${idx === 0 ? "active" : ""}`;
      panel.id = `island-${island.id}`;
      panel.innerHTML = `
        <div class="island-hero">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div class="section-kicker">${island.kicker}</div>
              <h2>${island.name}</h2>
              <p>${island.summary}</p>
            </div>
            <div class="flex flex-col items-end gap-2">
              <span class="badge badge-cyan">${island.days}</span>
              <div class="flex flex-wrap gap-1 justify-end">
                ${coef("pop", island.pop, "Попсовость")}
                ${coef("cost", island.cost, "Дорого")}
                ${coef("uniq", island.uniq, "Уникальность")}
              </div>
              <button class="btn-ghost !py-2 !px-3" data-island-map="${island.id}"><i data-lucide="map-pin" class="w-3.5 h-3.5"></i> На карту</button>
              <button class="btn-ghost !py-2 !px-3 ${routeDraft.ids.includes(island.id) ? "active" : ""}" data-route-island-toggle="${island.id}">
                <i data-lucide="${routeDraft.ids.includes(island.id) ? "minus-circle" : "plus-circle"}" class="w-3.5 h-3.5"></i>
                ${routeDraft.ids.includes(island.id) ? "Убрать из маршрута" : "В маршрут"}
              </button>
            </div>
          </div>
        </div>

        <div class="grid lg:grid-cols-3 gap-4 mt-4">
          <div class="card"><div class="icon-box mb-3"><i data-lucide="compass"></i></div><h3>Зачем сюда</h3><p>${island.why}</p></div>
          <div class="card"><div class="icon-box mb-3"><i data-lucide="bed-double"></i></div><h3>Где жить</h3><p>${island.base}</p></div>
          <div class="card"><div class="icon-box mb-3"><i data-lucide="utensils"></i></div><h3>Еда и напитки</h3><p>${island.eat}</p></div>
        </div>

        <div class="mt-6">
          <div class="flex items-end justify-between gap-4 mb-3">
            <div><div class="section-kicker">Что делать</div><h3 class="text-xl font-extrabold tracking-tight">Главное и не очень попсовое</h3></div>
            <div class="text-[11px] muted hidden md:block">P — попсовость · ₱ — дорого · ★ — уникальность</div>
          </div>
          ${island.beachDay ? `<div class="mb-3">${beachDayBanner(island)}</div>` : ""}
          <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            ${island.highlights.map(a => attractionCard(a, "", island.id)).join("")}
          </div>
        </div>

        <div class="grid lg:grid-cols-2 gap-5 mt-6">
          <div>
            <div class="section-kicker mb-3">Off the beaten path</div>
            <div class="grid gap-3">${island.offbeat.map(a => attractionCard(a, "offbeat", island.id)).join("")}</div>
          </div>
          <div>
            <div class="section-kicker mb-3">Атмосферное / заброшенное — безопасно</div>
            <div class="grid gap-3">${island.abandoned.map(a => attractionCard(a, "abandoned", island.id)).join("")}</div>
            <div class="note note-rose mt-3"><b>Правило:</b> только днём, только с разрешения/гидом, без ценностей, не лезть на unstable конструкции. Если uncomfortable — уходите.</div>
          </div>
        </div>

        <div class="card mt-4">
          <div class="flex items-center gap-2 mb-2"><i data-lucide="bike" class="w-4 h-4 text-cyan-300"></i><h3 class="m-0">Байк / транспорт</h3></div>
          <p>${island.bike}</p>
        </div>
      `;
      panels.appendChild(panel);
    });

    $$(".island-tab").forEach(btn => {
      btn.addEventListener("click", () => activateIsland(btn.dataset.island));
    });
    $$("[data-island-map]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.islandMap;
        const stop = TRIP.stops.find(s => s.id === id) || TRIP.basePlan?.stops?.find(s => s.id === id);
        activateTab("map");
        if (map && stop) setTimeout(() => map.flyTo(stop.coords, 10, { duration: 1.3 }), 350);
      });
    });
    if (window.lucide) lucide.createIcons();
  }

  /* ---------- overview route summary ---------- */
  function renderOverviewRoute() {
    const plan = planForRoute(currentRoute);
    const stops = plan.stops || [];
    const legs = plan.legs || [];
    const strip = $("#routeStrip");
    if (strip) {
      strip.innerHTML = stops.map((s, i) => `
        <div class="route-chip">
          <div class="n" style="color:${s.color || "#22d3ee"}">${String(i + 1).padStart(2, "0")} · ${s.name}</div>
          <b>${s.days || ""}</b>
          <span>${s.note || ""}</span>
        </div>`).join('<div class="route-arrow">→</div>');
    }
    const pills = $("#routePills");
    if (pills) {
      const manilaNights = stops.filter(s => MANILA_IDS.has(s.id)).reduce((n, s) => n + (s.nights || 0), 0);
      const islandStops = stops.filter(s => !MANILA_IDS.has(s.id));
      pills.innerHTML = [
        `<span class="badge">Манила · ${manilaNights || 2}</span>`,
        ...islandStops.map(s => `<span class="badge">${s.name.replace(" / Панглао", "")} · ${s.nights}</span>`)
      ].join("");
    }
    const bases = stops.filter(s => !MANILA_IDS.has(s.id)).length;
    const bEl = $("#statBases");
    const lEl = $("#statLegs");
    if (bEl) bEl.textContent = bases;
    if (lEl) lEl.textContent = legs.length;
    const chip = $("#globeRouteChip");
    if (chip) chip.textContent = `${bases} базы · ${legs.length} переездов`;
  }

  /* ---------- route builder ---------- */
  function draftTotal() {
    return routeDraft.ids.reduce((s, id) => s + Number(routeDraft.nights[id] || 0), 0);
  }

  function sameNights(a, b) {
    const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    for (const k of keys) if (Number(a?.[k] || 0) !== Number(b?.[k] || 0)) return false;
    return true;
  }

  function activePresetId() {
    const p = (TRIP.routePresets || []).find(x => sameNights(x.nights, routeDraft.nights));
    return p?.id || null;
  }

  function initRouteBuilder() {
    const root = $("#routeBuilder");
    if (!root) return;
    root.addEventListener("click", e => {
      const preset = e.target.closest("[data-route-preset]");
      if (preset) {
        const p = (TRIP.routePresets || []).find(x => x.id === preset.dataset.routePreset);
        if (!p) return;
        routeDraft = { ids: TRIP.islandOrder.filter(id => p.nights[id]), nights: { ...p.nights } };
        routeMessage = `Выбран пресет «${p.name}». Применяю…`;
        saveRouteDraft();
        applyRouteDraft();
        return;
      }
      const add = e.target.closest("[data-route-add]");
      if (add) { toggleDraftIsland(add.dataset.routeAdd); return; }
      const remove = e.target.closest("[data-route-remove]");
      if (remove) { toggleDraftIsland(remove.dataset.routeRemove); return; }
      const dec = e.target.closest("[data-route-dec]");
      if (dec) {
        const id = dec.dataset.routeDec;
        routeDraft.nights[id] = Math.max(1, Number(routeDraft.nights[id] || 1) - 1);
        routeMessage = "";
        saveRouteDraft();
        renderRouteBuilder();
        return;
      }
      const inc = e.target.closest("[data-route-inc]");
      if (inc) {
        const id = inc.dataset.routeInc;
        routeDraft.nights[id] = Math.min(9, Number(routeDraft.nights[id] || 1) + 1);
        routeMessage = "";
        saveRouteDraft();
        renderRouteBuilder();
        return;
      }
      if (e.target.closest("[data-route-auto]")) { distributeNights(); return; }
      if (e.target.closest("[data-route-apply]")) { applyRouteDraft(); return; }
      if (e.target.closest("[data-route-reset]")) { resetToBase(); return; }
    });
    root.addEventListener("change", e => {
      const cb = e.target.closest("input[data-route-toggle]");
      if (!cb) return;
      toggleDraftIsland(cb.dataset.routeToggle);
    });
    document.addEventListener("click", e => {
      const btn = e.target.closest("[data-route-island-toggle]");
      if (!btn) return;
      const id = btn.dataset.routeIslandToggle;
      if (routeDraft.ids.includes(id)) removeIslandAndRebalance(id);
      else addIslandAndRebalance(id);
    });
  }

  function toggleDraftIsland(id) {
    const on = routeDraft.ids.includes(id);
    if (on) {
      routeDraft.ids = routeDraft.ids.filter(x => x !== id);
      delete routeDraft.nights[id];
      routeMessage = "";
    } else {
      if (routeDraft.ids.length >= 4) {
        routeMessage = "Максимум 4 базы. Сначала уберите один остров — иначе снова получится гонка с чемоданами.";
        renderRouteBuilder();
        return;
      }
      routeDraft.ids = TRIP.islandOrder.filter(x => [...routeDraft.ids, id].includes(x));
      routeDraft.nights[id] = Math.max(1, routeDraft.nights[id] || 1);
      routeMessage = "";
    }
    saveRouteDraft();
    renderRouteBuilder();
    syncIslandRouteButtons();
  }

  function distributeNights() {
    const ids = routeDraft.ids.length ? routeDraft.ids : defaultDraft().ids;
    const base = Math.floor(ISLAND_NIGHTS_TOTAL / ids.length);
    let rest = ISLAND_NIGHTS_TOTAL % ids.length;
    const nights = {};
    ids.forEach(id => {
      nights[id] = base + (rest > 0 ? 1 : 0);
      if (rest > 0) rest--;
    });
    routeDraft = { ids, nights };
    routeMessage = "Ночи распределены поровну. Можно поправить вручную.";
    saveRouteDraft();
    renderRouteBuilder();
    syncIslandRouteButtons();
  }

  function addIslandAndRebalance(id) {
    if (routeDraft.ids.length >= 4) {
      routeMessage = "Максимум 4 базы. Сначала уберите один остров — иначе снова получится гонка с чемоданами.";
      renderRouteBuilder();
      return;
    }
    if (routeDraft.ids.includes(id)) return;
    const before = draftTotal();
    const addNights = 3;
    routeDraft.ids = TRIP.islandOrder.filter(x => [...routeDraft.ids, id].includes(x));
    routeDraft.nights[id] = addNights;
    let extra = before + addNights - ISLAND_NIGHTS_TOTAL;
    while (extra > 0) {
      const others = routeDraft.ids.filter(x => x !== id);
      const target = others.reduce((a, b) => Number(routeDraft.nights[a] || 0) >= Number(routeDraft.nights[b] || 0) ? a : b, others[0]);
      if (!target || Number(routeDraft.nights[target] || 0) <= 2) break;
      routeDraft.nights[target] = Number(routeDraft.nights[target]) - 1;
      extra--;
    }
    routeMessage = `«${islandShort(id)}» добавлен в маршрут: ${routeDraft.nights[id]} ноч., остальные ночи перераспределены.`;
    saveRouteDraft();
    renderRouteBuilder();
    syncIslandRouteButtons();
    applyRouteDraft();
  }

  function removeIslandAndRebalance(id) {
    if (routeDraft.ids.length <= 2) {
      routeMessage = "Оставьте хотя бы 2 базы: иначе это уже не маршрут, а один отель на все 13 ночей. Если правда хочется — уберите остров в конструкторе.";
      renderRouteBuilder();
      return;
    }
    const freed = Number(routeDraft.nights[id] || 0);
    routeDraft.ids = routeDraft.ids.filter(x => x !== id);
    delete routeDraft.nights[id];
    if (routeDraft.ids.length && freed > 0) {
      let left = freed;
      while (left > 0) {
        const target = routeDraft.ids.reduce((a, b) => Number(routeDraft.nights[a] || 0) <= Number(routeDraft.nights[b] || 0) ? a : b);
        routeDraft.nights[target] = Number(routeDraft.nights[target] || 0) + 1;
        left--;
      }
    }
    routeMessage = `«${islandShort(id)}» убран из маршрута. Ночи перераспределены между оставшимися базами.`;
    saveRouteDraft();
    renderRouteBuilder();
    syncIslandRouteButtons();
    applyRouteDraft();
  }

  function applyRouteDraft() {
    const plan = buildCustomPlan(routeDraft.ids, routeDraft.nights);
    if (!plan) {
      routeMessage = `Нужно ровно ${ISLAND_NIGHTS_TOTAL} ночей на островах. Сейчас ${draftTotal()}. Нажмите «Разложить ночи» или поправьте вручную.`;
      renderRouteBuilder();
      return;
    }
    customPlan = plan;
    myPlanRoute = "custom";
    saveRouteDraft();
    saveCustomPlan(plan);
    ensureCustomOption();
    currentRoute = "custom";
    const mySel = $("#myPlanRoute");
    if (mySel) mySel.value = "custom";
    if (map) {
      upsertCustomRoute();
      setRoute("custom");
    }
    renderOverviewRoute();
    renderCalendar();
    renderMyPlan();
    renderLogistics();
    renderRouteBuilder();
    updateGlobeRoute();
    syncIslandRouteButtons();
  }

  function resetToBase() {
    customPlan = null;
    clearCustomPlan();
    routeDraft = defaultDraft();
    saveRouteDraft();
    routeMessage = "Вернулись к рекомендуемым 4 базам: Бохол 5, Себу-юг 3, Эль-Нидо 3, Корон 2.";
    myPlanRoute = "base";
    currentRoute = "base";
    const mySel = $("#myPlanRoute");
    if (mySel) mySel.value = "base";
    ensureCustomOption();
    if (map) {
      if (routeGroups.custom) {
        map.removeLayer(routeGroups.custom);
        delete routeGroups.custom;
      }
      setRoute("base");
    }
    renderOverviewRoute();
    renderCalendar();
    renderMyPlan();
    renderLogistics();
    renderRouteBuilder();
    updateGlobeRoute();
    syncIslandRouteButtons();
  }

  function syncIslandRouteButtons() {
    $$("[data-route-island-toggle]").forEach(btn => {
      const id = btn.dataset.routeIslandToggle;
      const on = routeDraft.ids.includes(id);
      btn.classList.toggle("active", on);
      btn.innerHTML = `<i data-lucide="${on ? "minus-circle" : "plus-circle"}" class="w-3.5 h-3.5"></i>${on ? "Убрать из маршрута" : "В маршрут"}`;
    });
    if (window.lucide) lucide.createIcons();
  }

  function renderRouteBuilder() {
    const root = $("#routeBuilder");
    if (!root) return;
    routeDraft.ids = TRIP.islandOrder.filter(id => routeDraft.ids.includes(id));
    const total = draftTotal();
    const remaining = ISLAND_NIGHTS_TOTAL - total;
    const count = routeDraft.ids.length;
    const canApply = total === ISLAND_NIGHTS_TOTAL && count >= 2 && count <= 4;
    const active = activePresetId();
    const applied = customPlan && currentRoute === "custom" && sameNights(customPlan.nights, routeDraft.nights);

    root.innerHTML = `
      <div class="route-builder-head">
        <div>
          <div class="section-kicker">Конструктор маршрута</div>
          <h3 class="text-xl font-extrabold tracking-tight mt-1">3–4 островные базы + Манила</h3>
          <p class="muted text-[12px] mt-1 max-w-[72ch]">Выберите острова и ночи. Манила — день, вечер и ночь в гостинице перед вылетом; остальное время живёте на 3–4 базах и возвращаетесь туда к вечеру.</p>
        </div>
        <div class="route-builder-score">
          <b>${count} ${count === 1 ? "база" : "базы"}</b>
          <span class="${remaining === 0 ? "ok" : "warn"}">${total} / ${ISLAND_NIGHTS_TOTAL} ночей</span>
        </div>
      </div>
      <div class="route-presets">
        ${(TRIP.routePresets || []).map(p => `
          <button class="route-preset ${active === p.id ? "active" : ""}" data-route-preset="${p.id}">
            <b>${p.name}</b>
            <span>${p.badge}</span>
            <i>${Object.entries(p.nights).map(([id, n]) => `${islandShort(id)} ${n}`).join(" · ")}</i>
          </button>`).join("")}
      </div>
      <div class="route-island-grid">
        ${TRIP.islandOrder.map(id => {
          const island = islandById(id);
          const on = routeDraft.ids.includes(id);
          const n = Number(routeDraft.nights[id] || 0);
          return `<div class="route-island ${on ? "on" : ""}">
            <div class="route-island-top">
              <label class="route-check"><input type="checkbox" data-route-toggle="${id}" ${on ? "checked" : ""}><span>${island?.name || id}</span></label>
              ${on ? `<button class="route-x" data-route-remove="${id}" title="Убрать из маршрута">×</button>` : `<button class="route-add" data-route-add="${id}" title="Добавить в маршрут">+</button>`}
            </div>
            <div class="route-island-sub">${island?.kicker || ""}</div>
            <div class="route-island-beach">${island?.beachDay ? `Пляж: ${island.beachDay.beach}` : "Без пляжного дня"}</div>
            ${on ? `<div class="route-stepper">
              <button data-route-dec="${id}" aria-label="Меньше ночей">−</button>
              <span><b>${n}</b> ноч.</span>
              <button data-route-inc="${id}" aria-label="Больше ночей">+</button>
            </div>` : `<div class="route-island-off">не в маршруте</div>`}
          </div>`;
        }).join("")}
      </div>
      <div class="route-builder-foot">
        <div class="route-remaining ${remaining === 0 ? "ok" : "warn"}">
          ${remaining === 0 ? "Ночи распределены — можно применять." : remaining > 0 ? `Осталось ${remaining} ноч. — добавьте базам.` : `Перебор на ${-remaining} ноч. — уберите.`}
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn-ghost !py-2 !px-3" data-route-auto>Разложить ночи</button>
          <button class="btn-primary !py-2 !px-3" data-route-apply ${canApply ? "" : "disabled"}>Применить маршрут</button>
          <button class="btn-ghost !py-2 !px-3" data-route-reset>Сбросить к 4 базам</button>
        </div>
      </div>
      <div class="text-[10px] muted mt-2">${applied ? "Этот маршрут уже активен на карте, в календаре и логистике." : "Это черновик. Нажмите «Применить маршрут», чтобы обновить карту, календарь и логистику."}</div>
      ${routeMessage ? `<div class="note ${/Оставьте|Максимум|Нужно ровно|Перебор/.test(routeMessage) ? "note-rose" : "note-cyan"} mt-2 text-[11px]">${routeMessage}</div>` : ""}
    `;
    if (window.lucide) lucide.createIcons();
    syncIslandRouteButtons();
  }

  /* ---------- my plan / selection ---------- */
  const dayIsland = {
    "Манила": "manila",
    "Бохол": "bohol",
    "Бохол / Панглао": "bohol",
    "Камигин": "camiguin",
    "Сикихор": "siquijor",
    "Себу-юг": "cebu",
    "Себу": "cebu",
    "Эль-Нидо": "elnido",
    "Корон": "coron"
  };

  function priceFor(a) {
    const m = poiMeta(a.islandId, a.name);
    if (m?.price != null) return m.price;
    const map = { 1: 100, 2: 400, 3: 900, 4: 1800, 5: 3000 };
    return map[a.cost] || 0;
  }

  function selectedItems() {
    const out = [];
    const seen = new Set();
    for (const island of TRIP.islands) {
      for (const group of ["beachDay", "highlights", "offbeat", "abandoned"]) {
        const list = group === "beachDay" ? (island.beachDay ? [island.beachDay] : []) : (island[group] || []);
        for (const a of list) {
          const key = poiKey(island.id, a.name);
          if (seen.has(key) || !isSelected(key)) continue;
          const meta = poiMeta(island.id, a.name);
          if (!meta || meta.skip) continue;
          seen.add(key);
          out.push({ key, island, a, meta, group, price: priceFor({ ...a, islandId: island.id }) });
        }
      }
    }
    return out;
  }

  function avg(nums) {
    if (!nums.length) return 0;
    return Math.round((nums.reduce((s, n) => s + n, 0) / nums.length) * 10) / 10;
  }

  function renderMyPlan() {
    const stats = $("#myPlanStats");
    const list = $("#myPlanList");
    const cal = $("#myPlanCalendar");
    const count = $("#myPlanCount");
    if (!stats || !list || !cal) return;

    const items = selectedItems();
    const days = daysFor(myPlanRoute);
    const totalPhp = items.reduce((s, x) => s + x.price, 0);
    const totalRub = Math.round(totalPhp * phpToRub);
    const pop = avg(items.map(x => x.a.pop).filter(Boolean));
    const uniq = avg(items.map(x => x.a.uniq).filter(Boolean));
    const costAvg = avg(items.map(x => x.a.cost).filter(Boolean));

    if (count) count.textContent = items.length;
    stats.innerHTML = `
      <div class="stat"><b>${items.length}</b><span>мест выбрано</span></div>
      <div class="stat"><b>${fmt.format(totalPhp)} ₱</b><span>≈ ${fmt.format(totalRub)} ₽ на человека</span></div>
      <div class="stat"><b>${pop || "—"}</b><span>средняя попсовость /5</span></div>
      <div class="stat"><b>${uniq || "—"}</b><span>средняя уникальность /5</span></div>
    `;

    if (!items.length) {
      list.innerHTML = `<div class="empty-plan"><b>Пока пусто.</b><p>Откройте «Острова» или карту, нажмите «В план» у мест, которые хотите увидеть. Стоимость и календарь соберутся сами.</p></div>`;
      cal.innerHTML = `<div class="empty-plan"><b>Календарь ждёт выбора.</b><p>Добавьте 3–5 мест — и здесь появится день-за-днём: что влезает, что нет и сколько это очень грубо стоит.</p></div>`;
      return;
    }

    const grouped = {};
    items.forEach(x => {
      (grouped[x.island.id] ||= []).push(x);
    });
    list.innerHTML = Object.entries(grouped).map(([islandId, arr]) => {
      const island = TRIP.islands.find(i => i.id === islandId);
      return `<div class="mypoi-group">
        <div class="mypoi-group-head"><span>${island?.name || islandId}</span><span>${arr.length}</span></div>
        ${arr.map(x => `<div class="mypoi-item">
          <div><b>${x.a.name}</b><div class="mypoi-tags">${coef("pop", x.a.pop, "Попсовость")}${coef("cost", x.a.cost, "Дорого")}${coef("uniq", x.a.uniq, "Уникальность")}</div></div>
          <div class="mypoi-price">${x.price === 0 ? "бесплатно" : `≈ ${fmt.format(x.price)} PHP`}</div>
          <button class="mypoi-remove" data-poi-remove="${x.key}" title="Убрать">×</button>
        </div>`).join("")}
      </div>`;
    }).join("");

    const activityDays = days
      .map((d, i) => ({ d, i, island: dayIsland[d.place] }))
      .filter(x => (x.d.type === "activity" || (x.d.type === "departure" && x.island === "manila")) && x.island);
    const daysByIsland = {};
    activityDays.forEach(({ i, island }) => {
      (daysByIsland[island] ||= []).push(i);
    });
    const used = new Set();
    const dayItems = {};
    const isHeavy = x => x.meta.heavy || x.a.cost >= 4;
    Object.entries(grouped).forEach(([island, arr]) => {
      const dayIdxs = daysByIsland[island] || [];
      if (!dayIdxs.length) return;
      let cursor = 0;
      arr.forEach(item => {
        for (let attempt = 0; attempt < dayIdxs.length * 3; attempt++) {
          const di = dayIdxs[cursor % dayIdxs.length];
          cursor++;
          const cur = dayItems[di] || [];
          if (!cur.length) {
            dayItems[di] = [item];
            used.add(item.key);
            break;
          }
          if (isHeavy(item) || cur.some(isHeavy)) continue;
          const cap = days[di]?.type === "departure" ? 1 : 2;
          if (cur.length < cap) {
            cur.push(item);
            dayItems[di] = cur;
            used.add(item.key);
            break;
          }
        }
      });
    });
    const leftover = items.filter(x => !used.has(x.key));

    cal.innerHTML = `
      <div class="plan-cal">
        ${days.map((d, i) => {
          const picked = dayItems[i] || [];
          const typeLabel = { transfer: "переезд", activity: "активность", arrival: "прилёт", departure: "вылет" }[d.type] || d.type;
          return `<div class="plan-day ${picked.length ? "has-picks" : ""}">
            <div class="plan-day-date"><b>${d.date}</b><span>${d.place}</span></div>
            <div class="plan-day-body">
              <div class="plan-day-top"><span class="day-type type-${d.type}">${typeLabel}</span><span class="plan-day-title">${d.title}</span></div>
              ${picked.length ? `<div class="plan-picks">${picked.map(x => `<span class="plan-pick">${x.a.name} <i>${x.price === 0 ? "бесплатно" : `≈ ${fmt.format(x.price)} ₱`}</i></span>`).join("")}</div>` : `<div class="plan-empty">${d.type === "activity" ? "свободно / пляж" : "без активностей"}</div>`}
            </div>
          </div>`;
        }).join("")}
      </div>
      ${leftover.length ? `<div class="note note-rose mt-3 text-[11px]"><b>Не влезло в дни острова:</b> ${leftover.map(x => x.a.name).join(", ")}. Добавьте ночь, уберите пункт или перенесите на свободный вечер.</div>` : `<div class="note note-cyan mt-3 text-[11px]">Всё выбранное распределено по дням. Это черновик: проверьте силы и время на переезды.</div>`}
      <div class="text-[10px] muted mt-3">Оценка: ${fmt.format(totalPhp)} PHP ≈ ${fmt.format(totalRub)} ₽ на человека. Средняя «дорого» — ${costAvg || "—"}/5. Без еды, транспорта и снаряжения.</div>
    `;
    if (window.lucide) lucide.createIcons();
  }

  /* ---------- calendar ---------- */
  function renderCalendar() {
    const root = $("#timeline");
    if (!root) return;
    const days = currentRoute === "custom" && customPlan
      ? customPlan.days
      : currentRoute === "compromise"
        ? TRIP.days
        : BASE_PLAN.dayPlan;
    root.innerHTML = days.map(d => {
      const typeLabel = { transfer: "переезд", activity: "активность", arrival: "прилёт", departure: "вылет" }[d.type] || d.type;
      return `<article class="day-card">
        <div><div class="day-date">${d.date}</div><div class="day-dow">${d.dow || ""}</div></div>
        <div><h4>${d.place} · ${d.title}</h4><p>${d.desc || ""}</p></div>
        <span class="day-type type-${d.type}">${typeLabel}</span>
      </article>`;
    }).join("");
  }

  /* ---------- logistics ---------- */
  function renderLogistics() {
    const tbody = $("#legsBody");
    if (!tbody) return;
    const legs = planForRoute(currentRoute).legs || TRIP.legs;
    tbody.innerHTML = legs.map((l, i) => {
      const modeLabel = l.mode === "flight" ? "самолёт" : l.mode === "ferry" ? "паром" : "дорога";
      const icon = l.mode === "flight" ? "plane" : l.mode === "ferry" ? "ship" : "car";
      const status = l.status || "уточнить";
      const statusCls = status.includes("проверено") ? "status-ok" : status.includes("уточнить") ? "status-check" : "status-bad";
      return `<tr data-mode="${l.mode || "road"}">
        <td><div class="flex items-center gap-2"><span class="mode mode-${l.mode || "road"}"><i data-lucide="${icon}" class="w-3.5 h-3.5"></i></span><b>${l.from} → ${l.to}</b></div><div class="text-[11px] muted mt-1">${l.note || ""}</div></td>
        <td>${modeLabel}</td>
        <td>${l.operator || "—"}</td>
        <td>${l.duration || "—"}</td>
        <td>${l.price || "—"}</td>
        <td>${l.booking || "12Go / сайт перевозчика"}</td>
        <td><span class="status ${statusCls}">${status}</span></td>
      </tr>`;
    }).join("");

    if (!tbody.dataset.bound) {
      $$("[data-leg-filter]").forEach(btn => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.legFilter;
          $$("[data-leg-filter]").forEach(b => b.classList.toggle("active", b === btn));
          $$("#legsBody tr").forEach(tr => {
            tr.style.display = mode === "all" || tr.dataset.mode === mode ? "" : "none";
          });
        });
      });
      tbody.dataset.bound = "1";
    }
    if (window.lucide) lucide.createIcons();
  }

  /* ---------- budget ---------- */
  function renderBudgetScenarios() {
    const root = $("#budgetScenarios");
    if (!root) return;
    const colorMap = { emerald: "badge-emerald", cyan: "badge-cyan", violet: "badge-violet" };
    root.innerHTML = TRIP.budget.scenarios.map(s => `
      <div class="card hover-glow">
        <div class="flex items-center justify-between gap-3">
          <span class="badge ${colorMap[s.color] || "badge-cyan"}">${s.name}</span>
          <i data-lucide="wallet" class="w-4 h-4 text-zinc-500"></i>
        </div>
        <div class="text-2xl font-black tracking-tight mt-4 money">${s.range}</div>
        <p class="mt-2 text-[12px]">${s.desc}</p>
        <div class="text-[10px] muted mt-2">на человека, без международных билетов</div>
      </div>
    `).join("");
  }

  function initBudgetCalculator() {
    const ids = ["hotel", "food", "activities", "flights", "ferries", "smallPlane", "buffer"];
    const defaults = TRIP.budget.defaults;
    ids.forEach(id => {
      const input = $(`#calc-${id}`);
      if (!input) return;
      input.value = defaults[id];
      input.addEventListener("input", updateBudget);
    });
    updateBudget();
  }

  function updateBudget() {
    const v = {};
    ["hotel", "food", "activities", "flights", "ferries", "smallPlane", "buffer"].forEach(id => {
      v[id] = Number($(`#calc-${id}`)?.value || 0);
    });
    const hotelPP = (v.hotel * 15) / 2;
    const foodPP = v.food * 15;
    const perPersonPhp = hotelPP + foodPP + v.activities + v.flights + v.ferries + v.smallPlane + v.buffer;
    const perPersonRub = perPersonPhp * phpToRub;
    const perCoupleRub = perPersonRub * 2;

    $$("[data-out]").forEach(out => {
      const key = out.dataset.out;
      if (v[key] != null) out.textContent = fmt.format(v[key]);
    });

    const total = $("#calcTotal");
    const couple = $("#calcCouple");
    const breakdown = $("#calcBreakdown");
    if (total) total.textContent = `${fmt.format(Math.round(perPersonRub))} ₽`;
    if (couple) couple.textContent = `${fmt.format(Math.round(perCoupleRub))} ₽`;
    if (breakdown) {
      breakdown.innerHTML = `
        <div class="flex justify-between"><span>Жильё (15 ночей / 2)</span><b>${fmt.format(Math.round(hotelPP * phpToRub))} ₽</b></div>
        <div class="flex justify-between"><span>Еда и напитки</span><b>${fmt.format(Math.round(foodPP * phpToRub))} ₽</b></div>
        <div class="flex justify-between"><span>Туры, каньонинг, байк</span><b>${fmt.format(Math.round(v.activities * phpToRub))} ₽</b></div>
        <div class="flex justify-between"><span>Домашние перелёты</span><b>${fmt.format(Math.round(v.flights * phpToRub))} ₽</b></div>
        <div class="flex justify-between"><span>Паромы/трансферы</span><b>${fmt.format(Math.round(v.ferries * phpToRub))} ₽</b></div>
        <div class="flex justify-between"><span>Авиа: багаж и запас</span><b>${fmt.format(Math.round(v.smallPlane * phpToRub))} ₽</b></div>
        <div class="flex justify-between"><span>Буфер</span><b>${fmt.format(Math.round(v.buffer * phpToRub))} ₽</b></div>
      `;
    }
    if (budgetChart) {
      budgetChart.data.datasets[0].data = [
        Math.round(hotelPP * phpToRub),
        Math.round(foodPP * phpToRub),
        Math.round(v.activities * phpToRub),
        Math.round(v.flights * phpToRub),
        Math.round(v.ferries * phpToRub),
        Math.round(v.smallPlane * phpToRub),
        Math.round(v.buffer * phpToRub)
      ];
      budgetChart.update("none");
    }
  }

  function initBudgetChart() {
    const canvas = $("#budgetChart");
    if (!canvas || budgetChart || typeof Chart === "undefined") return;
    const d = TRIP.budget.defaults;
    const data = [
      Math.round((d.hotel * 15 / 2) * phpToRub),
      Math.round(d.food * 15 * phpToRub),
      Math.round(d.activities * phpToRub),
      Math.round(d.flights * phpToRub),
      Math.round(d.ferries * phpToRub),
      Math.round(d.smallPlane * phpToRub),
      Math.round(d.buffer * phpToRub)
    ];
    Chart.defaults.color = "#a1a1aa";
    Chart.defaults.borderColor = "rgba(255,255,255,.08)";
    Chart.defaults.font.family = "Inter, sans-serif";
    budgetChart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: ["Жильё", "Еда", "Туры/байк", "Перелёты", "Паромы", "Багаж/запас", "Буфер"],
        datasets: [{
          data,
          backgroundColor: ["#22d3ee", "#34d399", "#c084fc", "#818cf8", "#38bdf8", "#fbbf24", "#71717a"],
          borderColor: "#09090b",
          borderWidth: 3,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "64%",
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 10, boxHeight: 10, padding: 14, font: { size: 11 } } },
          tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${fmt.format(ctx.parsed)} ₽` } }
        }
      }
    });
  }

  /* ---------- comparison ---------- */
  function renderComparisonCards() {
    const root = $("#compareCards");
    if (!root) return;
    const plans = [
      { name: "План Кати", tone: "rose", score: "2/5 · риск", points: ["Бохол 4, Корон 5, Эль-Нидо 5", "Возврат через Себу", "10 ночей в Палаване", "Последний день — два рейса"], verdict: "Максимум Палавана, но последний день идёт назад по карте. Это главный риск, а не «плохие дни»." },
      { name: "4 базы · Бохол + Палаван", tone: "emerald", score: "5/5 логистика", points: ["Бохол 5, Себу-юг 3", "Эль-Нидо 3, Корон 2", "4 островные базы", "Минус Камигин"], verdict: "Рекомендуемый вариант: меньше чемоданов и переездов, но сохранены Бохол, каньонинг и оба места Палавана. Цена — вулкан и White Island.", win: true },
      { name: "6 остановок · старый", tone: "cyan", score: "4/5 логистика", points: ["Бохол 3, Камигин 3, Себу 2", "Эль-Нидо 3, Корон 2", "Манила 2 ночи + полный день", "Линейный маршрут"], verdict: "Баланс пляжей и приключений. Сохраняет и Камигин, и Палаван, но это шесть отелей и больше переездов." },
      { name: "Активный", tone: "violet", score: "3/5 логистика", points: ["Камигин 4, Себу-юг 3", "Бохол 2, Эль-Нидо 2", "Корон 2, Манила 1+1", "Больше байка/гор, меньше пляжей"], verdict: "Если хочется больше вулкана и каньонинга. Не «лучше», просто другой акцент." }
    ];
    root.innerHTML = plans.map(p => `
      <div class="compare-card ${p.win ? "win" : ""}">
        <div class="flex items-center justify-between gap-2">
          <h3>${p.name}</h3>
          <span class="badge badge-${p.tone}">${p.score}</span>
        </div>
        <ul class="mt-3 space-y-1.5 text-[12px] text-zinc-300">
          ${p.points.map(x => `<li class="flex gap-2"><span class="text-cyan-300">•</span>${x}</li>`).join("")}
        </ul>
        <p class="mt-3 text-[12px] muted">${p.verdict}</p>
      </div>
    `).join("");

    const baseRoot = $("#basePlanCard");
    if (baseRoot && TRIP.basePlan) {
      const b = TRIP.basePlan;
      baseRoot.innerHTML = `
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="section-kicker">Рекомендуемый маршрут</div>
            <h3 class="text-xl font-extrabold tracking-tight mt-1">${b.title} · <span class="text-emerald-300">${b.tagline}</span></h3>
            <p class="muted text-[12px] mt-1">${b.nights}</p>
          </div>
          <span class="badge badge-emerald">меньше переездов</span>
        </div>
        <div class="grid lg:grid-cols-3 gap-3 mt-4">
          <div class="table-wrap lg:col-span-2">
            <table class="data">
              <thead><tr><th>Даты</th><th>Где</th><th>Ночей</th><th>Чем заняться</th></tr></thead>
              <tbody>${b.days.map(d => `<tr><td>${d.date}</td><td><b>${d.place}</b></td><td>${d.nights}</td><td class="text-[11.5px] muted">${d.note}</td></tr>`).join("")}</tbody>
            </table>
          </div>
          <div class="grid gap-2">
            <div class="card !p-4"><b class="text-emerald-300">Плюсы</b><ul class="mt-2 text-[12px] text-zinc-300 space-y-1 list-disc pl-4">${b.pros.map(x => `<li>${x}</li>`).join("")}</ul></div>
            <div class="card !p-4"><b class="text-amber-300">Чем платим</b><ul class="mt-2 text-[12px] text-zinc-300 space-y-1 list-disc pl-4">${b.cons.map(x => `<li>${x}</li>`).join("")}</ul></div>
          </div>
        </div>
      `;
    }
  }

  function initRadarChart() {
    const canvas = $("#compareChart");
    if (!canvas || radarChart || typeof Chart === "undefined") return;
    radarChart = new Chart(canvas, {
      type: "radar",
      data: {
        labels: TRIP.comparison.labels,
        datasets: [
          { label: "План Кати", data: TRIP.comparison.katya, borderColor: "#fb7185", backgroundColor: "rgba(251,113,133,.10)", pointBackgroundColor: "#fb7185", borderWidth: 2 },
          { label: "4 базы", data: TRIP.comparison.base, borderColor: "#34d399", backgroundColor: "rgba(52,211,153,.08)", pointBackgroundColor: "#34d399", borderWidth: 2 },
          { label: "6 остановок", data: TRIP.comparison.compromise, borderColor: "#22d3ee", backgroundColor: "rgba(34,211,238,.14)", pointBackgroundColor: "#22d3ee", borderWidth: 2 },
          { label: "Активный", data: TRIP.comparison.misha, borderColor: "#c084fc", backgroundColor: "rgba(192,132,252,.08)", pointBackgroundColor: "#c084fc", borderWidth: 2 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { boxWidth: 10, boxHeight: 10, font: { size: 11 } } } },
        scales: {
          r: {
            min: 0, max: 5, ticks: { stepSize: 1, display: false },
            grid: { color: "rgba(255,255,255,.09)" },
            angleLines: { color: "rgba(255,255,255,.09)" },
            pointLabels: { color: "#d4d4d8", font: { size: 11 } }
          }
        }
      }
    });
  }

  /* ---------- checklist ---------- */
  function renderChecklist() {
    const root = $("#checklist");
    if (!root) return;
    const saved = JSON.parse(localStorage.getItem("ph2027-checklist") || "{}");
    root.innerHTML = TRIP.checklist.map((item, i) => {
      const checked = saved[i] ? "checked" : "";
      return `<label class="check-item ${checked ? "done" : ""}">
        <input type="checkbox" data-check="${i}" ${checked}>
        <div class="min-w-0">
          <div class="text-[12.5px] font-semibold">${item.text}</div>
          <div class="text-[10px] muted mt-0.5">${item.group}${item.critical ? " · критично" : ""}</div>
        </div>
      </label>`;
    }).join("");
    root.addEventListener("change", e => {
      const cb = e.target.closest("input[data-check]");
      if (!cb) return;
      const idx = cb.dataset.check;
      const state = JSON.parse(localStorage.getItem("ph2027-checklist") || "{}");
      state[idx] = cb.checked;
      localStorage.setItem("ph2027-checklist", JSON.stringify(state));
      cb.closest(".check-item").classList.toggle("done", cb.checked);
      updateChecklistProgress();
    });
    $("#resetChecklist")?.addEventListener("click", () => {
      localStorage.removeItem("ph2027-checklist");
      $$("#checklist input[data-check]").forEach(cb => { cb.checked = false; cb.closest(".check-item").classList.remove("done"); });
      updateChecklistProgress();
    });
    updateChecklistProgress();
  }

  function updateChecklistProgress() {
    const boxes = $$("#checklist input[data-check]");
    const done = boxes.filter(b => b.checked).length;
    const pct = boxes.length ? Math.round(done / boxes.length * 100) : 0;
    const bar = $("#checklistBar");
    const text = $("#checklistText");
    if (bar) bar.style.width = `${pct}%`;
    if (text) text.textContent = `${done} из ${boxes.length} · ${pct}%`;
  }

  /* ---------- sources ---------- */
  function renderSources() {
    const root = $("#sources");
    if (!root || !TRIP.sources) return;
    root.innerHTML = TRIP.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label} ↗</a>`).join("");
  }

  /* ---------- map ---------- */
  function initMap() {
    const el = $("#map");
    if (!el || typeof L === "undefined") return;

    map = L.map(el, { zoomControl: true, scrollWheelZoom: true }).setView([11.4, 122.3], 6);
    const dark = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics', maxZoom: 19
    }).addTo(map);
    const light = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
      attribution: 'Tiles &copy; Esri', maxZoom: 19
    });
    map.createPane("labelsPane");
    map.getPane("labelsPane").style.zIndex = 250;
    map.getPane("labelsPane").style.pointerEvents = "none";
    const labels = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
      attribution: 'Labels &copy; Esri', maxZoom: 19, pane: "labelsPane"
    }).addTo(map);
    L.control.layers({ "Спутник": dark, "Схема": light }).addTo(map);
    map.on("baselayerchange", e => {
      if (e.layer === light) map.removeLayer(labels);
      else labels.addTo(map);
    });

    buildRouteGroup("compromise", TRIP.stops, TRIP.legs, false);
    buildRouteGroup("base", BASE_PLAN.stops, BASE_PLAN.legs, false);
    if (customPlan) buildRouteGroup("custom", customPlan.stops, customPlan.legs, false);
    buildRouteGroup("katya", [
      { id: "manila", name: "Манила", coords: [14.5995, 120.9842], type: "city", color: "#fbbf24", nights: 2, days: "7, 21–22 фев", note: "Старт/финиш" },
      { id: "bohol", name: "Бохол / Панглао", coords: [9.5583, 123.775], type: "beach", color: "#22d3ee", nights: 4, days: "7–11 фев", note: "4 ночи" },
      { id: "cebu-transit", name: "Себу (транзит)", coords: [10.3075, 123.9794], type: "city", color: "#f59e0b", nights: 0, days: "11 фев", note: "Пересадка" },
      { id: "coron", name: "Корон", coords: [12.0, 120.2], type: "lagoon", color: "#818cf8", nights: 5, days: "11–16 фев", note: "5 ночей" },
      { id: "elnido", name: "Эль-Нидо", coords: [11.1949, 119.401], type: "lagoon", color: "#38bdf8", nights: 5, days: "16–21 фев", note: "5 ночей" },
      { id: "manila2", name: "Манила", coords: [14.5995, 120.9842], type: "city", color: "#fbbf24", nights: 1, days: "21–22 фев", note: "1 ночь" }
    ], [
      { from: "Манила", to: "Бохол", mode: "flight", fromCoords: [14.5086, 121.0198], toCoords: [9.5583, 123.775], duration: "1 ч 20", operator: "Cebu Pacific/PAL" },
      { from: "Бохол", to: "Себу", mode: "ferry", fromCoords: [9.65, 123.85], toCoords: [10.3075, 123.9794], duration: "2 ч", operator: "OceanJet" },
      { from: "Себу", to: "Корон", mode: "flight", fromCoords: [10.3075, 123.9794], toCoords: [12.1167, 119.9333], duration: "1 ч 15", operator: "Cebgo/PAL" },
      { from: "Корон", to: "Эль-Нидо", mode: "flight", fromCoords: [12.1167, 119.9333], toCoords: [11.1949, 119.401], duration: "40 мин", operator: "Cebgo" },
      { from: "Эль-Нидо", to: "Себу", mode: "flight", fromCoords: [11.1949, 119.401], toCoords: [10.3075, 123.9794], duration: "1 ч 50", operator: "Cebgo", highlight: true },
      { from: "Себу", to: "Манила", mode: "flight", fromCoords: [10.3075, 123.9794], toCoords: [14.5086, 121.0198], duration: "1 ч 20", operator: "Cebgo/PAL", highlight: true }
    ], false);

    buildRouteGroup("misha", [
      { id: "manila", name: "Манила", coords: [14.5995, 120.9842], type: "city", color: "#fbbf24", nights: 1, days: "7 фев", note: "Старт" },
      { id: "cebu", name: "Себу-юг", coords: [9.9333, 123.4], type: "canyon", color: "#34d399", nights: 3, days: "8–10 фев", note: "Каньонинг" },
      { id: "camiguin", name: "Камигин", coords: [9.25, 124.7167], type: "volcano", color: "#c084fc", nights: 4, days: "11–14 фев", note: "Байк" },
      { id: "bohol", name: "Бохол", coords: [9.5583, 123.775], type: "beach", color: "#22d3ee", nights: 2, days: "15–16 фев", note: "Пляжи" },
      { id: "elnido", name: "Эль-Нидо", coords: [11.1949, 119.401], type: "lagoon", color: "#38bdf8", nights: 2, days: "17–18 фев", note: "Лагуны" },
      { id: "coron", name: "Корон", coords: [12.0, 120.2], type: "lagoon", color: "#818cf8", nights: 2, days: "19–20 фев", note: "Рэки" },
      { id: "manila2", name: "Манила", coords: [14.5995, 120.9842], type: "city", color: "#fbbf24", nights: 1, days: "21 фев", note: "Финиш" }
    ], [
      { from: "Манила", to: "Себу", mode: "flight", fromCoords: [14.5086, 121.0198], toCoords: [10.3075, 123.9794], duration: "1 ч 20", operator: "Cebgo/PAL" },
      { from: "Себу", to: "Камигин", mode: "flight", fromCoords: [10.3075, 123.9794], toCoords: [9.2536, 124.7075], duration: "1 ч", operator: "Cebgo" },
      { from: "Камигин", to: "Бохол", mode: "ferry", fromCoords: [9.2167, 124.7333], toCoords: [9.65, 124.3667], duration: "4,5 ч", operator: "Super Shuttle" },
      { from: "Бохол", to: "Эль-Нидо", mode: "flight", fromCoords: [9.5583, 123.775], toCoords: [11.1949, 119.401], duration: "1 ч 50", operator: "Cebgo" },
      { from: "Эль-Нидо", to: "Корон", mode: "flight", fromCoords: [11.1949, 119.401], toCoords: [12.1167, 119.9333], duration: "40 мин", operator: "Cebgo" },
      { from: "Корон", to: "Манила", mode: "flight", fromCoords: [12.1167, 119.9333], toCoords: [14.5086, 121.0198], via: [10.3075, 123.9794], duration: "5 ч 40", operator: "PAL/Cebgo via Cebu" }
    ], false);

    ensureCustomOption();
    setRoute(customPlan ? "custom" : "base");
    renderMapSidebar();
    initPoiLayer();

    $("#routeSelect")?.addEventListener("change", e => setRoute(e.target.value));
    $("#playRoute")?.addEventListener("click", playRoute);
    $("#filterFlights")?.addEventListener("change", applyModeFilters);
    $("#filterFerries")?.addEventListener("change", applyModeFilters);
    $("#filterPOI")?.addEventListener("change", togglePoiLayer);
    $("#katyaOverlay")?.addEventListener("change", updateKatyaOverlay);
    $("#katyaOpacity")?.addEventListener("input", updateKatyaOverlay);

    setTimeout(() => map.invalidateSize(), 200);
  }

  function buildRouteGroup(name, stops, legs, visible) {
    const group = L.layerGroup();
    const markers = [];
    stops.forEach((s, i) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="marker-pin ${s.type}"><span>${i + 1}</span></div>`,
        iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -30]
      });
      const marker = L.marker(s.coords, { icon }).addTo(group);
      marker.bindPopup(`<h4>${s.name}</h4><div class="muted">${s.days || ""}${s.nights ? ` · ${s.nights} ноч.` : ""}</div><p>${s.note || ""}</p>`);
      marker._stop = s;
      markers.push(marker);
    });
    legs.forEach(l => {
      const color = l.highlight ? "#fb7185" : l.mode === "flight" ? "#a5b4fc" : l.mode === "ferry" ? "#67e8f9" : "#fcd34d";
      const line = L.polyline(l.via ? [l.fromCoords, l.via, l.toCoords] : [l.fromCoords, l.toCoords], {
        color, weight: l.highlight ? 4 : l.mode === "ferry" ? 3 : 2.5,
        dashArray: l.highlight ? "7 7" : l.mode === "ferry" ? "10 8" : "2 8",
        opacity: l.highlight ? 0.95 : 0.9
      }).addTo(group);
      line._mode = l.mode;
      line.bindTooltip(`${l.highlight ? "ВОЗВРАТ НАЗАД · " : ""}${l.from} → ${l.to}${l.via ? " через Себу" : ""} · ${l.mode === "flight" ? "самолёт" : "паром"} · ${l.duration}`, { sticky: true });
    });
    group._markers = markers;
    group._legs = legs;
    group._stops = stops;
    routeGroups[name] = group;
    if (visible) group.addTo(map);
  }

  function initPoiLayer() {
    if (!map || !window.POI_META) return;
    poiLayer = L.layerGroup();
    const seen = new Set();
    TRIP.islands.forEach(island => {
      ["beachDay", "highlights", "offbeat", "abandoned"].forEach(group => {
        const list = group === "beachDay" ? (island.beachDay ? [island.beachDay] : []) : (island[group] || []);
        list.forEach(a => {
          const meta = poiMeta(island.id, a.name);
          if (!meta?.c || meta.skip) return;
          const key = poiKey(island.id, a.name);
          if (seen.has(key)) return;
          seen.add(key);
          const color = group === "beachDay" ? "#facc15" : group === "highlights" ? "#67e8f9" : group === "offbeat" ? "#34d399" : "#fbbf24";
          const marker = L.circleMarker(meta.c, {
            radius: 6, color: "#f8fafc", weight: 1.5, fillColor: color, fillOpacity: 0.95
          });
          marker.bindTooltip(a.name, { direction: "top", offset: [0, -5], className: "poi-tooltip" });
          marker.bindPopup(poiPopup(island, a, group, meta), { maxWidth: 280, minWidth: 230 });
          marker.on("popupopen", () => { if (window.lucide) lucide.createIcons(); });
          marker.addTo(poiLayer);
        });
      });
    });
    if ($("#filterPOI")?.checked ?? true) poiLayer.addTo(map);
  }

  function poiPopup(island, a, group, meta) {
    const key = poiKey(island.id, a.name);
    const label = group === "beachDay" ? "пляжный день" : group === "highlights" ? "must-see" : group === "offbeat" ? "offbeat" : "атмосферное";
    const price = meta.price != null ? `≈ ${fmt.format(meta.price)} PHP` : "цена по месту";
    return `<div class="poi-pop">
      ${meta.p ? `<img class="poi-pop-img" src="${meta.p}" alt="${a.name}" loading="lazy">` : ""}
      <div class="poi-pop-kicker">${island.name} · ${label}</div>
      <h4>${a.name}</h4>
      <p>${a.desc}</p>
      <div class="poi-pop-coefs">${coef("pop", a.pop, "Попсовость")}${coef("cost", a.cost, "Дорого")}${coef("uniq", a.uniq, "Уникальность")}</div>
      <div class="poi-pop-foot">
        <span>${price}</span>
        <button class="poi-pop-btn ${isSelected(key) ? "active" : ""}" data-poi-toggle="${key}">${isSelected(key) ? "Убрать" : "В план"}</button>
        <a href="${meta.w}" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>
      </div>
    </div>`;
  }

  function togglePoiLayer() {
    if (!map || !poiLayer) return;
    if ($("#filterPOI")?.checked) poiLayer.addTo(map);
    else map.removeLayer(poiLayer);
  }

  function ensureCustomOption() {
    const sel = $("#routeSelect");
    if (!sel) return;
    let opt = sel.querySelector('option[value="custom"]');
    if (customPlan) {
      if (!opt) {
        opt = document.createElement("option");
        opt.value = "custom";
        sel.appendChild(opt);
      }
      const count = customPlan.ids.length;
      opt.textContent = `Мой маршрут · ${count} базы`;
    } else if (opt) {
      opt.remove();
    }
    const my = $("#myPlanRoute option[value='custom']");
    if (my) {
      my.hidden = !customPlan;
      my.disabled = !customPlan;
      if (!customPlan && my.selected) {
        my.selected = false;
        const base = $("#myPlanRoute option[value='base']");
        if (base) base.selected = true;
        myPlanRoute = "base";
      }
    }
    const mySel = $("#myPlanRoute");
    if (mySel && customPlan && myPlanRoute === "custom") mySel.value = "custom";
  }

  function upsertCustomRoute() {
    if (!map || !customPlan) return;
    if (routeGroups.custom) {
      map.removeLayer(routeGroups.custom);
      delete routeGroups.custom;
    }
    buildRouteGroup("custom", customPlan.stops, customPlan.legs, false);
    ensureCustomOption();
  }

  function setRoute(name) {
    if (name === "custom" && !customPlan) name = "base";
    Object.entries(routeGroups).forEach(([key, group]) => {
      if (key === name) group.addTo(map);
      else map.removeLayer(group);
    });
    currentRoute = name;
    const sel = $("#routeSelect");
    if (sel && sel.value !== name) sel.value = name;
    renderMapSidebar();
    fitRoute();
    applyModeFilters();
    updateKatyaOverlay();
    renderCalendar();
    renderLogistics();
    updateGlobeRoute();
  }

  function fitRoute() {
    if (!map) return;
    const group = routeGroups[currentRoute];
    if (!group) return;
    const pts = [];
    group.eachLayer(layer => {
      if (layer.getLatLng) pts.push(layer.getLatLng());
      if (layer.getLatLngs) layer.getLatLngs().forEach(p => pts.push(p));
    });
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.12));
  }

  function applyModeFilters() {
    const flights = $("#filterFlights")?.checked ?? true;
    const ferries = $("#filterFerries")?.checked ?? true;
    const overlayOn = $("#katyaOverlay")?.checked;
    const overlayOpacity = Number($("#katyaOpacity")?.value || 45) / 100;
    Object.entries(routeGroups).forEach(([name, group]) => {
      const base = name === "katya" && currentRoute !== "katya" && overlayOn ? overlayOpacity : 0.9;
      group.eachLayer(layer => {
        if (layer._mode === "flight") layer.setStyle({ opacity: flights ? base : 0 });
        if (layer._mode === "ferry") layer.setStyle({ opacity: ferries ? base : 0 });
      });
    });
  }

  function updateKatyaOverlay() {
    const on = $("#katyaOverlay")?.checked;
    const opacity = Number($("#katyaOpacity")?.value || 45) / 100;
    const group = routeGroups.katya;
    if (!group) return;
    if (on && currentRoute !== "katya") {
      group.addTo(map);
      group.eachLayer(layer => {
        if (layer.setStyle) layer.setStyle({ opacity: opacity });
        if (layer.setOpacity) layer.setOpacity(opacity);
      });
    } else if (!on && currentRoute !== "katya") {
      map.removeLayer(group);
    }
  }

  function renderMapSidebar() {
    const root = $("#mapSidebar");
    if (!root) return;
    const group = routeGroups[currentRoute];
    const stops = group?._stops || TRIP.stops;
    const legs = group?._legs || TRIP.legs;
    root.innerHTML = `
      <div class="text-[10px] uppercase tracking-widest muted px-2 mb-2">Остановки</div>
      ${stops.map((s, i) => `<div class="leg-row" data-fly="${s.coords[0]},${s.coords[1]}" data-zoom="9">
        <div class="flex items-center gap-2"><span class="w-6 h-6 rounded-lg grid place-items-center text-[10px] font-black" style="background:${s.color}22;color:${s.color};border:1px solid ${s.color}55">${i + 1}</span><div><div class="text-[12px] font-bold">${s.name}</div><div class="text-[10px] muted">${s.days} · ${s.nights} ноч.</div></div></div>
      </div>`).join("")}
      <div class="text-[10px] uppercase tracking-widest muted px-2 mt-4 mb-2">Переезды</div>
      ${legs.map(l => `<div class="leg-row" data-bounds="${l.fromCoords[0]},${l.fromCoords[1]},${l.toCoords[0]},${l.toCoords[1]}">
        <div class="flex items-center gap-2"><span class="mode mode-${l.mode}">${l.mode === "flight" ? "✈" : "⛴"}</span><div><div class="text-[11.5px] font-semibold">${l.from} → ${l.to}</div><div class="text-[10px] muted">${l.duration} · ${l.operator}</div></div></div>
      </div>`).join("")}
    `;
    $$("[data-fly]").forEach(row => row.addEventListener("click", () => {
      const [lat, lng] = row.dataset.fly.split(",").map(Number);
      map.flyTo([lat, lng], Number(row.dataset.zoom || 9), { duration: 1.2 });
    }));
    $$("[data-bounds]").forEach(row => row.addEventListener("click", () => {
      const [a, b, c, d] = row.dataset.bounds.split(",").map(Number);
      map.flyToBounds([[a, b], [c, d]], { padding: [40, 40], duration: 1.2 });
    }));
  }

  let routePlaying = false;
  async function playRoute() {
    const group = routeGroups[currentRoute];
    const btn = $("#playRoute");
    if (!group) return;
    if (routePlaying) {
      routePlaying = false;
      return;
    }
    routePlaying = true;
    if (btn) btn.textContent = "Стоп";
    const markers = group._markers || [];
    for (const m of markers) {
      if (!routePlaying) break;
      map.flyTo(m.getLatLng(), 10, { duration: 1.2 });
      m.openPopup();
      await new Promise(r => setTimeout(r, 1100));
    }
    routePlaying = false;
    if (btn) {
      btn.innerHTML = '<i data-lucide="play" class="w-4 h-4"></i> Проиграть';
      if (window.lucide) lucide.createIcons();
    }
  }

  /* ---------- globe ---------- */
  function initGlobe() {
    const el = $("#globeViz");
    if (!el || typeof Globe === "undefined") {
      if (el) el.innerHTML = `<div class="globe-fallback"><div><div class="text-4xl mb-2">🌏</div><div class="font-bold text-zinc-200">3D-глобус не загрузился</div><div class="text-xs mt-1">Маршрут всё равно доступен на карте.</div></div></div>`;
      return;
    }
    try {
      const plan = planForRoute(currentRoute);
      const points = (plan.stops || TRIP.stops).map(s => ({ ...s, lat: s.coords[0], lng: s.coords[1] }));
      const arcs = (plan.legs || TRIP.legs).map(l => ({
        startLat: l.fromCoords[0], startLng: l.fromCoords[1],
        endLat: l.toCoords[0], endLng: l.toCoords[1],
        color: l.mode === "flight" ? ["#a5b4fc", "#67e8f9"] : ["#67e8f9", "#34d399"],
        mode: l.mode
      }));
      globe = Globe()(el)
        .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-night.jpg")
        .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
        .backgroundColor("rgba(0,0,0,0)")
        .showAtmosphere(true)
        .atmosphereColor("#22d3ee")
        .atmosphereAltitude(0.16)
        .pointsData(points)
        .pointLat("lat").pointLng("lng")
        .pointColor("color").pointAltitude(0.022).pointRadius(0.55)
        .pointLabel(d => `${d.name}<br><span style="color:#a1a1aa">${d.days} · ${d.nights} ноч.</span>`)
        .arcsData(arcs)
        .arcStartLat("startLat").arcStartLng("startLng")
        .arcEndLat("endLat").arcEndLng("endLng")
        .arcColor("color")
        .arcDashLength(0.45).arcDashGap(0.25).arcDashAnimateTime(2600)
        .arcStroke(0.7).arcAltitudeAutoScale(0.35);

      globe.pointOfView({ lat: 11.5, lng: 122.5, altitude: 1.45 }, 800);
      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.55;
      globe.controls().enableZoom = true;
      resizeGlobe();
      window.addEventListener("resize", resizeGlobe);
      $("#globeToggle")?.addEventListener("click", () => {
        const c = globe.controls();
        c.autoRotate = !c.autoRotate;
        $("#globeToggle").textContent = c.autoRotate ? "Пауза" : "Вращать";
      });
    } catch (err) {
      console.warn("Globe error", err);
      el.innerHTML = `<div class="globe-fallback"><div><div class="text-4xl mb-2">🌏</div><div class="font-bold text-zinc-200">3D-глобус не загрузился</div><div class="text-xs mt-1">Маршрут всё равно доступен на карте.</div></div></div>`;
    }
  }

  function resizeGlobe() {
    if (!globe) return;
    const el = $("#globeViz");
    if (!el) return;
    globe.width(el.clientWidth).height(el.clientHeight);
  }

  function updateGlobeRoute() {
    if (!globe) return;
    const plan = planForRoute(currentRoute);
    const points = (plan.stops || TRIP.stops).map(s => ({ ...s, lat: s.coords[0], lng: s.coords[1] }));
    const arcs = (plan.legs || TRIP.legs).map(l => ({
      startLat: l.fromCoords[0], startLng: l.fromCoords[1],
      endLat: l.toCoords[0], endLng: l.toCoords[1],
      color: l.mode === "flight" ? ["#a5b4fc", "#67e8f9"] : ["#67e8f9", "#34d399"],
      mode: l.mode
    }));
    globe.pointsData(points).arcsData(arcs);
  }

  /* ---------- countdown / print ---------- */
  function initCountdown() {
    const el = $("#countdown");
    if (!el) return;
    const target = new Date(TRIP.meta.countdown).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) { el.textContent = "Уже на Филиппинах"; return; }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      el.textContent = `${days} дн. ${hours} ч`;
    };
    tick();
    setInterval(tick, 60000);
  }

  function initPrint() {
    $$("[data-print]").forEach(btn => btn.addEventListener("click", () => window.print()));
  }
})();
