/* Philippines trip planner · v3 public edition — application logic.
   No build step: reads window.V3_DATA / V3_POI / V3_PHOTO_CREDITS, stores choices in localStorage. */
(function () {
  'use strict';

  const D = window.V3_DATA;
  const POI = window.V3_POI;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const SLOT_NAMES = { morning: 'Утро', day: 'День', evening: 'Вечер', night: 'Ночь' };
  const SLOT_TIMES = { morning: '06–12', day: '12–17', evening: '17–21', night: '21–06' };
  const TYPE_NAMES = { beach: 'Пляж / вода', must: 'Must see', offbeat: 'Необычное', food: 'Еда / город' };
  const GROUP_NAMES = { bohol: 'Бохол / Панглао', coron: 'Корон', elnido: 'Эль-Нидо', portbarton: 'Порт-Бартон', sanvicente: 'Сан-Висенте', camiguin: 'Камигин', cebu: 'Себу-юг', siquijor: 'Сикихор', manila: 'Манила' };
  const ISLAND_LABELS = { bohol: 'Панглао', coron: 'Корон', elnido: 'Палаван', cebu: 'Себу-юг', camiguin: 'Камигин', siquijor: 'Сикихор', manila: 'Манила' };
  const ISLAND_ORDER = ['coron', 'elnido', 'bohol', 'cebu', 'camiguin', 'siquijor', 'manila'];
  const STATE_KEY = 'ph_planner_v3_state';

  const DEFAULT_STATE = {
    order: D.meta.defaultOrder.slice(),
    nights: Object.assign({}, D.meta.defaultNights),
    base: 'elnido',
    activities: {},
    checklist: {},
    islandTab: 'coron'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const saved = JSON.parse(raw);
      const st = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), saved, {
        order: Array.isArray(saved.order) ? saved.order.filter(function (id) { return D.islands[id]; }) : DEFAULT_STATE.order.slice(),
        nights: Object.assign({}, DEFAULT_STATE.nights, saved.nights || {})
      });
      if (!st.order.length) st.order = [];
      return st;
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }
  const state = loadState();

  function saveState() {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtPHP(n) { return Math.round(n).toLocaleString('ru-RU') + ' ₱'; }
  function nightsWord(n) { return n + ' ' + (n === 1 ? 'ночь' : (n >= 2 && n <= 4 ? 'ночи' : 'ночей')); }
  function plural(n, one, few, many) {
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }

  /* ---------------- trip state ---------------- */
  function nightsFor(id) {
    const n = Number(state.nights[id]);
    if (!isFinite(n)) return 0;
    return Math.max(0, Math.min(D.meta.maxNightsPerIsland || 14, Math.round(n)));
  }
  function activeNights(id) {
    return state.order.indexOf(id) !== -1 ? Math.max(1, nightsFor(id)) : 0;
  }
  function tripSegments() {
    return state.order.map(function (id) {
      return { island: id, nights: activeNights(id) };
    }).filter(function (s) { return s.nights > 0; });
  }
  function totalNights() { return tripSegments().reduce(function (sum, s) { return sum + s.nights; }, 0); }
  function currentBase() { return D.palawanBases[state.base] || D.palawanBases.elnido; }
  function placeName(id) {
    if (id === 'elnido') return currentBase().name;
    if (id === 'bohol') return 'Панглао';
    return D.islands[id] ? D.islands[id].short : id;
  }
  function activitiesForIsland(islandId) {
    if (islandId === 'elnido') return currentBase().activities || [];
    const island = D.islands[islandId];
    return (island && island.activities) || [];
  }
  function allActivities() {
    const out = [];
    ISLAND_ORDER.forEach(function (islandId) {
      activitiesForIsland(islandId).forEach(function (a) { out.push(Object.assign({}, a, { island: islandId })); });
    });
    return out;
  }
  function activityById(id) {
    return allActivities().find(function (a) { return a.id === id; }) || null;
  }
  function isActivitySelected(act) {
    if (Object.prototype.hasOwnProperty.call(state.activities, act.id)) return !!state.activities[act.id];
    return !!act.default;
  }

  /* ---------------- plan ---------------- */
  function buildPlan() {
    const segments = tripSegments();
    const days = [];
    let dayNum = 0;
    segments.forEach(function (seg, segIndex) {
      const island = D.islands[seg.island];
      const place = placeName(seg.island);
      const prevPlace = segIndex > 0 ? placeName(segments[segIndex - 1].island) : '';
      for (let i = 0; i < seg.nights; i++) {
        dayNum++;
        const first = i === 0;
        const day = {
          num: dayNum, island: seg.island, place: place,
          title: first ? (segIndex === 0 ? 'Прилёт и первый день' : 'Переезд и первый день') : 'День на острове',
          tags: first ? [segIndex === 0 ? 'arrival' : 'transfer'] : [],
          slots: { morning: [], day: [], evening: [], night: [] },
          localIndex: i, segmentIndex: segIndex
        };
        if (first) {
          const text = segIndex === 0
            ? 'Прилёт и дорога к базе: ' + place
            : 'Переезд: ' + prevPlace + ' → ' + place;
          day.slots.morning.push({ kind: 'note', text: text });
        }
        day.slots.night.push({ kind: 'note', text: 'Ночь: ' + place });
        days.push(day);
      }
    });

    const activities = [];
    segments.forEach(function (seg) {
      activitiesForIsland(seg.island).forEach(function (a) {
        if (isActivitySelected(a)) activities.push(Object.assign({}, a, { island: seg.island }));
      });
    });

    const unassigned = [];
    activities.forEach(function (act) {
      const slots = act.duration === 'full' ? ['morning', 'day']
        : (act.slot === 'evening' ? ['evening'] : [act.slot === 'day' ? 'day' : 'morning']);
      const candidates = days.filter(function (d) {
        if (d.island !== act.island) return false;
        if (act.slot !== 'evening' && (d.tags.indexOf('arrival') !== -1 || d.tags.indexOf('transfer') !== -1)) return false;
        return slots.every(function (slot) { return d.slots[slot].length === 0; });
      });
      const target = candidates.find(function (d) { return d.localIndex > 0; }) || candidates[0];
      if (!target) { unassigned.push(act); return; }
      slots.forEach(function (slot) {
        target.slots[slot].push({ kind: 'activity', text: act.name, act: act });
      });
    });

    return { days: days, activities: activities, unassigned: unassigned, segments: segments, nights: dayNum };
  }

  /* ---------------- shared render bits ---------------- */
  function badge(text, cls) { return '<span class="badge ' + (cls || '') + '">' + esc(text) + '</span>'; }
  function routeFlow(segments, compact) {
    if (!segments.length) return '<p class="p-small">Маршрут пока пуст: добавьте острова в конструкторе.</p>';
    let html = '<div class="route-flow">';
    segments.forEach(function (seg, i) {
      const island = D.islands[seg.island];
      html += '<div class="route-stop"><div class="num">' + String(i + 1).padStart(2, '0') + '</div><b>' + esc(island.name) + '</b><span>' + nightsWord(seg.nights) + (compact ? '' : ' · ' + esc(placeName(seg.island))) + '</span></div>';
      if (i < segments.length - 1) html += '<div class="route-arrow">→</div>';
    });
    html += '</div>';
    return html;
  }
  function hasPhoto(path) { return !!(path && (window.V3_PHOTO_CREDITS || {})[path]); }
  function photoCredit(path) {
    const c = (window.V3_PHOTO_CREDITS || {})[path];
    return c ? (c.short || c.author || 'Wikimedia Commons') : '';
  }
  function photoURL(path) { return path ? esc(path) : ''; }
  function photoBox(path, alt, extraClass) {
    const show = hasPhoto(path);
    return '<div class="poi-photo ' + (extraClass || '') + '">' +
      '<div class="ph-fallback">фото<br>' + esc(alt).slice(0, 40) + '</div>' +
      (show ? '<img src="' + photoURL(path) + '" alt="' + esc(alt) + '" loading="lazy" onerror="this.parentElement.classList.add(\'no-photo\');this.remove()">' : '') +
      (show ? '<span class="photo-credit">' + esc(photoCredit(path)) + '</span>' : '') +
      '</div>';
  }

  /* ---------------- hero side ---------------- */
  function renderHeroSide() {
    const el = $('#hero-side');
    if (!el) return;
    const segs = tripSegments();
    const plan = buildPlan();
    const nights = totalNights();
    const actCost = plan.activities.reduce(function (sum, a) { return sum + (a.price || 0); }, 0);
    el.innerHTML =
      '<div class="hero-route">' +
        '<div class="hero-route-title">Ваш план</div>' +
        '<div class="hero-route-flow">' + (segs.length
          ? segs.map(function (s) { return '<b>' + esc(ISLAND_LABELS[s.island]) + '</b>'; }).join('<i>→</i>')
          : '<span class="p-small">Пока не выбран ни один остров</span>') + '</div>' +
        '<div class="hero-note">' + (nights ? nightsWord(nights) + ' · ' + segs.length + ' ' + plural(segs.length, 'остров', 'острова', 'островов') + ' · ' + plan.activities.length + ' ' + plural(plan.activities.length, 'активность', 'активности', 'активностей') : 'Начните с конструктора ниже') + '</div>' +
      '</div>' +
      '<div class="stat-grid-4">' +
        '<div class="stat-box"><b>' + nights + '</b><span>' + plural(nights, 'ночь', 'ночи', 'ночей') + '</span></div>' +
        '<div class="stat-box"><b>' + segs.length + '</b><span>' + plural(segs.length, 'остров', 'острова', 'островов') + '</span></div>' +
        '<div class="stat-box"><b>' + plan.activities.length + '</b><span>активностей</span></div>' +
        '<div class="stat-box"><b>' + fmtPHP(actCost) + '</b><span>на человека</span></div>' +
      '</div>';
  }

  /* ---------------- plan / builder ---------------- */
  function renderPlan() {
    renderHeroSide();
    const el = $('#plan-content');
    if (!el) return;
    const segs = tripSegments();
    const plan = buildPlan();
    const nights = totalNights();
    const allIslands = ISLAND_ORDER;
    const hidden = allIslands.filter(function (id) { return state.order.indexOf(id) === -1; });

    let html = '<div class="flex-between" style="align-items:flex-end;flex-wrap:wrap">' +
      '<div><div class="section-kicker">Конструктор</div><h2 class="section-title">Соберите свой маршрут</h2>' +
      '<p class="p-small" style="max-width:78ch">Добавляйте острова, меняйте количество ночей и порядок переездов. Календарь, карта и список активностей пересчитываются автоматически. Это не готовый тур, а ваш собственный план.</p></div>' +
      '<div class="flex-wrap">' + badge(nightsWord(nights), 'badge-cyan') + badge(segs.length + ' ' + plural(segs.length, 'остров', 'острова', 'островов'), 'badge-indigo') + '</div>' +
    '</div>';

    html += '<div class="card mt-2"><div class="flex-between" style="align-items:flex-start;flex-wrap:wrap;gap:10px">' +
      '<div><div class="section-kicker">Маршрут</div><h3 class="h3">Острова и ночи</h3></div>' +
      (segs.length ? '<button class="btn-ghost btn-sm" data-goto="calendar">Открыть календарь</button>' : '') +
    '</div>';

    if (!segs.length) {
      html += '<div class="empty-plan"><b>Маршрут пока пуст</b><p>Добавьте хотя бы один остров — и здесь появится план по дням.</p></div>';
    } else {
      html += '<div class="trip-builder mt-2">' + segs.map(function (seg, idx) {
        const island = D.islands[seg.island];
        const activeId = seg.island;
        return '<div class="trip-builder-row">' +
          '<div class="trip-order-btns">' +
            '<button class="trip-mini-btn" data-move-island="' + esc(activeId) + '" data-dir="-1" ' + (idx === 0 ? 'disabled' : '') + ' title="Выше" aria-label="Переместить выше">↑</button>' +
            '<button class="trip-mini-btn" data-move-island="' + esc(activeId) + '" data-dir="1" ' + (idx === segs.length - 1 ? 'disabled' : '') + ' title="Ниже" aria-label="Переместить ниже">↓</button>' +
          '</div>' +
          '<div class="trip-island-name"><b>' + esc(island.name) + '</b><span>' + esc(placeName(activeId)) + '</span></div>' +
          '<div class="trip-nights-stepper">' +
            '<button class="trip-step-btn" data-nights-island="' + esc(activeId) + '" data-delta="-1" ' + (activeNights(activeId) <= 1 ? 'disabled' : '') + ' aria-label="Меньше ночей">−</button>' +
            '<span class="mono">' + nightsWord(activeNights(activeId)) + '</span>' +
            '<button class="trip-step-btn" data-nights-island="' + esc(activeId) + '" data-delta="1" ' + (activeNights(activeId) >= (D.meta.maxNightsPerIsland || 14) ? 'disabled' : '') + ' aria-label="Больше ночей">+</button>' +
          '</div>' +
          '<button class="btn-ghost btn-sm" data-remove-island="' + esc(activeId) + '">Убрать</button>' +
        '</div>';
      }).join('') + '</div>';
    }

    if (hidden.length) {
      html += '<div class="mt-2"><div class="section-kicker">Добавить остров</div><div class="flex-wrap" style="margin-top:6px">' +
        hidden.map(function (id) {
          return '<button class="btn-ghost btn-sm" data-add-island="' + esc(id) + '">+ ' + esc(D.islands[id].name) + '</button>';
        }).join('') + '</div></div>';
    }
    html += '<div class="notice mt-2"><b>Как это работает:</b> первый день на каждом острове считается днём прилёта или переезда — утром и днём места для туров не остаётся. Полные туры занимают утро и день, короткие — один из слотов. Если активности не помещаются, появится предупреждение.</div></div>';

    if (segs.length) {
      html += '<div class="grid-3 mt-3">' + segs.map(function (seg) {
        const island = D.islands[seg.island];
        return '<div class="card hover-glow">' +
          '<div class="flex-between"><div class="section-kicker" style="color:' + esc(island.color) + '">' + nightsWord(seg.nights) + '</div><span class="tiny muted">' + esc(island.base) + '</span></div>' +
          '<h3 class="h3 mt-1">' + esc(island.name) + '</h3>' +
          '<p class="p-small">' + esc(island.summary) + '</p>' +
          '<div class="flex-wrap mt-2"><button class="btn-ghost btn-sm" data-island-jump="' + esc(seg.island) + '">Активности</button>' +
          '<button class="btn-ghost btn-sm" data-poi-jump="' + esc(seg.island) + '">На карте</button></div>' +
        '</div>';
      }).join('') + '</div>';

      const activityCost = plan.activities.reduce(function (sum, a) { return sum + (a.price || 0); }, 0);
      html += '<div class="grid-2 mt-3">' +
        '<div class="card"><div class="section-kicker">Что уже в плане</div>' +
          '<h3 class="h3">' + plan.activities.length + ' ' + plural(plan.activities.length, 'активность', 'активности', 'активностей') + ' · ' + fmtPHP(activityCost) + ' / чел.</h3>' +
          (plan.activities.length
            ? '<div class="stack mt-1">' + plan.activities.map(function (a) {
                return '<div class="flex-between" style="font-size:12px;border-bottom:1px solid rgba(255,255,255,.06);padding:4px 0"><span>' + esc(a.name) + '<br><span class="p-tiny">' + esc(placeName(a.island)) + ' · ' + (a.duration === 'full' ? 'весь день' : (a.duration === 'evening' ? 'вечер' : 'полдня')) + '</span></span><span class="mono">' + fmtPHP(a.price) + '</span></div>';
              }).join('') + '</div>'
            : '<p class="p-small">Пока ничего не выбрано. Откройте «Острова» и отметьте туры, пляжи и вечера.</p>') +
          '<div class="flex-wrap mt-2"><button class="btn-primary btn-sm" data-goto="islands">Выбрать активности</button></div>' +
        '</div>' +
        '<div class="card"><div class="section-kicker">Баланс плана</div><h3 class="h3">Дней в поездке: ' + (nights + 1) + '</h3>' +
          '<p class="p-small">Ночей ' + nights + ', дней ' + (nights + 1) + '. Цены активностей — ориентир за человека без еды и трансферов; проверяйте у оператора.</p>' +
          (plan.unassigned.length ? '<div class="notice notice-rose mt-2"><b>Не поместилось:</b> ' + plan.unassigned.map(function (a) { return esc(a.name); }).join(', ') + '. Уберите лишнее или добавьте ночей.</div>' : '<div class="notice notice-emerald mt-2"><b>Всё помещается.</b> Календарь готов.</div>') +
          '<div class="flex-wrap mt-2"><button class="btn-ghost btn-sm" data-reset-activities>Сбросить выбор активностей</button></div>' +
        '</div>' +
      '</div>';
    }

    html += '<div class="card mt-3"><div class="flex-between"><div><div class="section-kicker">Источники</div><h3 class="h3">Где проверять</h3></div>' + badge('ссылки открываются', 'badge-cyan') + '</div>' +
      '<div class="source-list mt-1">' + D.sources.map(function (src) {
        return '<div><a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.label) + '</a><span>' + esc(src.note) + '</span></div>';
      }).join('') + '</div></div>';

    el.innerHTML = html;
  }

  /* ---------------- islands ---------------- */
  function activityCard(act) {
    const photo = (act.poiIds || []).map(function (id) { return POI_INDEX[id]; }).find(function (p) { return p && hasPhoto(p.photo); });
    const path = hasPhoto(act.photo) ? act.photo : (photo ? photo.photo : '');
    const selected = isActivitySelected(act);
    const dur = act.duration === 'full' ? 'весь день' : (act.duration === 'evening' ? 'вечер' : 'полдня');
    const inTrip = state.order.indexOf(act._island || '') !== -1;
    return '<div class="activity-card ' + (selected ? 'selected' : '') + '">' +
      '<div class="activity-photo"><div class="ph-fallback">фото<br>' + esc(act.name) + '</div>' +
        (path ? '<img src="' + photoURL(path) + '" alt="' + esc(act.name) + '" loading="lazy" onerror="this.parentElement.classList.add(\'no-photo\');this.remove()"><span class="photo-credit">' + esc(photoCredit(path)) + '</span>' : '') +
      '</div>' +
      '<div class="activity-body">' +
        '<div class="activity-title"><h4>' + esc(act.name) + '</h4>' + badge(dur, 'badge-indigo') + '</div>' +
        '<p class="activity-desc">' + esc(act.desc) + '</p>' +
        '<div class="activity-info"><span><b>' + SLOT_NAMES[act.duration === 'full' ? 'morning' : act.slot] + '</b> ' + SLOT_TIMES[act.duration === 'full' ? 'morning' : act.slot] + '</span>' +
          '<span><b>' + fmtPHP(act.price) + '</b> / чел.</span></div>' +
        '<div class="activity-tip">' + esc(act.tip) + '</div>' +
        '<div class="activity-foot">' +
          '<label class="poi-check"><input type="checkbox" data-act="' + esc(act.id) + '" ' + (selected ? 'checked' : '') + '> в плане</label>' +
          '<span class="poi-price">' + (selected ? 'учтено в календаре' : 'не выбрано') + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function baseCard(base) {
    return '<button class="base-card ' + (state.base === base.id ? 'active' : '') + '" data-base="' + esc(base.id) + '">' +
      '<b>' + esc(base.name) + '</b><span>' + esc(base.desc) + '</span>' +
      '<span class="base-tag">' + esc(base.tag) + '</span>' +
    '</button>';
  }

  function poiGridForIsland(islandId) {
    const group = islandId === 'elnido' ? state.base : islandId;
    const list = POI[group] || {};
    const ids = Object.keys(list);
    if (!ids.length) return '';
    return '<div class="mt-2"><div class="flex-between" style="align-items:flex-end;flex-wrap:wrap"><div>' +
      '<div class="section-kicker">Точки</div><h3 class="h3">Что смотреть</h3>' +
      '<p class="p-small">Карточки с координатами, фото и ссылкой на источник. На карте — тот же набор.</p></div>' +
      '<span class="tiny muted">' + ids.length + ' точек</span></div>' +
      '<div class="poi-grid mt-2">' + ids.map(function (id) {
        const p = list[id];
        return '<div class="poi-card">' +
          photoBox(p.photo, p.name) +
          '<div class="poi-body"><h4>' + esc(p.name) + '</h4><p>' + esc(p.desc) + '</p>' +
          '<div class="poi-links">' + (p.links || []).map(function (l) {
            return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener" class="' + (l.type === 'map' ? 'map' : '') + '">' + esc(l.label) + '</a>';
          }).join('') + '</div>' +
          '</div></div>';
      }).join('') + '</div></div>';
  }

  function islandPanel(islandId) {
    const island = D.islands[islandId];
    if (!island) return '';
    const nights = activeNights(islandId);
    const isPalawan = islandId === 'elnido';
    const base = isPalawan ? currentBase() : null;
    const acts = activitiesForIsland(islandId).map(function (a) { return Object.assign({}, a, { _island: islandId }); });
    let html = '<div class="island-hero">' +
      '<div class="flex-between" style="align-items:flex-start;flex-wrap:wrap"><div>' +
      '<div class="section-kicker" style="color:' + esc(island.color) + '">' + esc(island.kicker) + '</div>' +
      '<h2>' + esc(island.name) + '</h2></div>' +
      '<div class="flex-wrap">' +
        (nights ? badge(nightsWord(nights), 'badge-cyan') : badge('не в маршруте', 'badge-amber')) +
        (nights ? '<button class="btn-ghost btn-sm" data-goto="plan">Изменить в плане</button>' : '<button class="btn-primary btn-sm" data-add-island="' + esc(islandId) + '">Добавить в маршрут</button>') +
      '</div></div>' +
      '<p>' + esc(island.summary) + '</p>' +
      '<div class="island-facts">' +
        '<div class="island-fact"><span>База</span><b>' + esc(base ? base.name : island.base) + '</b></div>' +
        '<div class="island-fact"><span>Почему</span><b>' + esc(island.why).slice(0, 120) + (island.why.length > 120 ? '…' : '') + '</b></div>' +
        '<div class="island-fact"><span>Транспорт</span><b>' + esc(island.move) + '</b></div>' +
      '</div>' +
    '</div>';

    if (isPalawan) {
      html += '<div class="card mt-2"><div class="flex-between" style="align-items:flex-start;flex-wrap:wrap"><div>' +
        '<div class="section-kicker">База на Палаване</div><h3 class="h3">Выберите, где остановиться</h3>' +
        '<p class="p-small" style="max-width:75ch">Эль-Нидо — самый удобный вариант для лодочных туров. Порт-Бартон и Сан-Висенте тише, но добавляют 3–4 часа вана и усложняют выезд.</p></div>' +
        badge('влияет на активности', 'badge-amber') + '</div>' +
        '<div class="base-grid mt-2">' + Object.keys(D.palawanBases).map(function (id) { return baseCard(D.palawanBases[id]); }).join('') + '</div>' +
        '<div class="notice notice-cyan mt-2"><b>' + esc(base.name) + ':</b> ' + esc(base.transfer) + ' ' + esc(base.return) + '</div>' +
        '<div class="grid-2 mt-2"><div><div class="section-kicker" style="color:#a7f3d0">Плюсы</div><ul class="list-clean">' + base.pros.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '<div><div class="section-kicker" style="color:#fecdd3">Минусы</div><ul class="list-clean">' + base.cons.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div>' +
      '</div>';
    }

    if (!nights) {
      html += '<div class="notice notice-amber mt-2"><b>Остров не в маршруте.</b> Добавьте его в плане — активности и точки появятся в календаре и на карте.</div>';
    }

    html += '<div class="mt-2"><div class="flex-between" style="align-items:flex-end;flex-wrap:wrap"><div>' +
      '<div class="section-kicker">Активности</div><h3 class="h3">Что включить в план</h3>' +
      '<p class="p-small">Галочка добавляет активность в календарь. Время подбирается автоматически по свободным слотам.</p></div>' +
      '<span class="tiny muted">' + acts.filter(isActivitySelected).length + ' из ' + acts.length + ' выбрано</span></div>' +
      '<div class="activity-grid mt-2">' + acts.map(activityCard).join('') + '</div></div>';

    html += poiGridForIsland(islandId);

    html += '<div class="grid-2 mt-2">' +
      '<div class="card"><div class="section-kicker">Еда</div><p class="p-small">' + esc(island.eat) + '</p></div>' +
      '<div class="card"><div class="section-kicker">Как двигаться</div><p class="p-small">' + esc(island.move) + '</p></div>' +
    '</div>';

    return html;
  }

  function renderIslands() {
    const el = $('#islands-content');
    if (!el) return;
    const tabs = ISLAND_ORDER;
    if (tabs.indexOf(state.islandTab) === -1) state.islandTab = 'coron';
    let html = '<div class="flex-between" style="align-items:flex-end;flex-wrap:wrap">' +
      '<div><div class="section-kicker">Острова</div><h2 class="section-title">Семь характеров</h2>' +
      '<p class="p-small" style="max-width:78ch">Корон, Палаван, Бохол, Себу-юг, Камигин, Сикихор и Манила. Активности выбираются отдельно для каждого направления; на Палаване набор зависит от базы.</p></div>' +
      badge(totalNights() ? nightsWord(totalNights()) : 'маршрут не собран', 'badge-emerald') + '</div>' +
      '<div class="island-tabs mt-2">' + tabs.map(function (id) {
        return '<button class="island-tab ' + (state.islandTab === id ? 'active' : '') + '" data-island-tab="' + id + '">' + esc(D.islands[id].short) + '</button>';
      }).join('') + '</div>' +
      '<div class="mt-2">' + tabs.map(function (id) {
        return '<div class="island-panel ' + (state.islandTab === id ? 'active' : '') + '" data-island-panel="' + id + '">' + islandPanel(id) + '</div>';
      }).join('') + '</div>';
    el.innerHTML = html;
  }

  /* ---------------- calendar ---------------- */
  function slotItemsHTML(items, slot) {
    if (!items.length) return '<div class="cal-slot-empty">—</div>';
    return items.map(function (item) {
      const kind = item.kind || 'note';
      return '<div class="cal-slot-item ' + esc(kind) + '">' + esc(item.text) + '</div>';
    }).join('');
  }

  function renderCalendar() {
    const el = $('#calendar-content');
    if (!el) return;
    const plan = buildPlan();
    let html = '<div class="flex-between" style="align-items:flex-end;flex-wrap:wrap">' +
      '<div><div class="section-kicker">Календарь</div><h2 class="section-title">Дни по слотам</h2>' +
      '<p class="p-small" style="max-width:80ch">План строится по ночам из конструктора. В каждом дне — утро, день, вечер и ночь. Переезды и активности стоят в одних слотах, поэтому видно реальную загрузку. Даты не привязаны — это скелет поездки.</p></div>' +
      '<div class="flex-wrap"><button class="btn-ghost btn-sm" data-goto="plan">Изменить маршрут</button><button class="btn-ghost btn-sm" data-print>Печать</button></div>' +
    '</div>' +
    '<div class="grid-4 mt-2">' +
      '<div class="stat-box"><b>Утро</b><span>06:00–12:00 · выезды, туры</span></div>' +
      '<div class="stat-box"><b>День</b><span>12:00–17:00 · перелёты, пляж</span></div>' +
      '<div class="stat-box"><b>Вечер</b><span>17:00–21:00 · закат, ужин</span></div>' +
      '<div class="stat-box"><b>Ночь</b><span>21:00–06:00 · где спим</span></div>' +
    '</div>';

    if (!plan.days.length) {
      html += '<div class="empty-plan mt-2"><b>Календарь пуст</b><p>Добавьте острова и ночи в конструкторе плана — дни появятся здесь автоматически.</p><div class="mt-2"><button class="btn-primary btn-sm" data-goto="plan">Собрать маршрут</button></div></div>';
      el.innerHTML = html;
      return;
    }

    if (plan.unassigned.length) {
      html += '<div class="notice notice-rose mt-2"><b>Не поместилось:</b> ' + plan.unassigned.map(function (a) { return esc(a.name); }).join(', ') + '. Уберите лишнее или добавьте ночей.</div>';
    }

    html += '<div class="cal-days mt-2">' + plan.days.map(function (d) {
      const tags = (d.tags || []).map(function (t) {
        return '<span class="cal-tag ' + esc(t) + '">' + esc({ arrival: 'прилёт', transfer: 'переезд', departure: 'вылет', free: 'свободный день', evening: 'вечер' }[t] || t) + '</span>';
      }).join('');
      return '<div class="cal-day">' +
        '<div class="cal-day-head"><div class="cal-date"><b>' + d.num + '</b><span>День</span></div>' +
        '<div class="cal-day-title"><h4>' + esc(d.title) + '</h4><span>' + esc(D.islands[d.island].name) + ' · ' + esc(d.place) + '</span></div>' +
        '<div class="cal-day-tags">' + tags + '</div></div>' +
        '<div class="cal-slots">' + ['morning', 'day', 'evening', 'night'].map(function (slot) {
          return '<div class="cal-slot ' + slot + '"><div class="cal-slot-label">' + SLOT_NAMES[slot] + ' <span>' + SLOT_TIMES[slot] + '</span></div>' + slotItemsHTML(d.slots[slot], slot) + '</div>';
        }).join('') + '</div>' +
      '</div>';
    }).join('') + '</div>';
    el.innerHTML = html;
  }

  /* ---------------- checklist ---------------- */
  function renderChecklist() {
    const el = $('#checklist-content');
    if (!el) return;
    const total = D.checklist.reduce(function (sum, g) { return sum + g.items.length; }, 0);
    const done = D.checklist.reduce(function (sum, g) { return sum + g.items.filter(function (i) { return state.checklist[i.id]; }).length; }, 0);
    let html = '<div class="flex-between" style="align-items:flex-end;flex-wrap:wrap">' +
      '<div><div class="section-kicker">Чек-лист</div><h2 class="section-title">Перед поездкой</h2>' +
      '<p class="p-small" style="max-width:75ch">Отметки сохраняются в браузере. Начните с билетов и жилья, потом документы, деньги и вещи.</p></div>' +
      '<div style="min-width:220px"><div class="flex-between"><span class="p-tiny">готово</span><span class="p-tiny">' + done + ' / ' + total + '</span></div><div class="progress-track mt-1"><i style="width:' + (total ? Math.round(done / total * 100) : 0) + '%"></i></div></div>' +
    '</div><div class="check-grid mt-2">';
    D.checklist.forEach(function (group) {
      html += '<div class="check-group"><h3>' + esc(group.group) + '</h3>';
      group.items.forEach(function (item) {
        const checked = !!state.checklist[item.id];
        html += '<div class="check-item ' + (checked ? 'done' : '') + '"><input type="checkbox" id="' + esc(item.id) + '" data-check="' + esc(item.id) + '" ' + (checked ? 'checked' : '') + '><label for="' + esc(item.id) + '">' + esc(item.label) + '<span>' + esc(item.note) + ' · ' + esc(item.when) + '</span></label></div>';
      });
      html += '</div>';
    });
    html += '</div>';
    el.innerHTML = html;
  }

  /* ---------------- memos ---------------- */
  function renderMemos() {
    const el = $('#memos-content');
    if (!el) return;
    let html = '<div class="flex-between" style="align-items:flex-end;flex-wrap:wrap">' +
      '<div><div class="section-kicker">Памятки</div><h2 class="section-title">В дорогу</h2>' +
      '<p class="p-small" style="max-width:80ch">Безопасность, море, деньги, связь и вещи. Не для того, чтобы всего бояться, а чтобы не тратить отпуск на проблемы, которые решаются заранее.</p></div>' +
      '<button class="btn-ghost btn-sm" data-print>Печать</button></div>' +
      '<div class="memo-nav mt-2">' + D.memos.map(function (m) {
        return '<button class="filter-btn" data-memo-jump="' + esc(m.id) + '">' + esc(m.title) + '</button>';
      }).join('') + '</div>' +
      '<div class="memo-grid mt-2">' + D.memos.map(function (m) {
        return '<section class="card memo-section" id="memo-' + esc(m.id) + '">' +
          '<div class="section-kicker">Памятка</div><h3 class="h3">' + esc(m.title) + '</h3>' +
          '<p class="p-small">' + esc(m.intro) + '</p>' +
          '<div class="memo-items">' + m.items.map(function (it) {
            return '<div class="memo-item"><b>' + esc(it.title) + '</b><p>' + esc(it.text) + '</p></div>';
          }).join('') + '</div>' +
        '</section>';
      }).join('') + '</div>';
    el.innerHTML = html;
  }

  /* ---------------- map ---------------- */
  const POI_INDEX = {};
  const MAP_POIS = [];
  const seenMap = {};
  Object.keys(POI).forEach(function (group) {
    Object.keys(POI[group]).forEach(function (id) {
      const p = POI[group][id];
      const item = Object.assign({}, p, { id: id, group: group });
      POI_INDEX[id] = item;
      const key = p.name + '|' + p.coords.join(',');
      if (!seenMap[key]) {
        seenMap[key] = true;
        MAP_POIS.push(item);
      }
    });
  });

  let map = null;
  let poiMarkers = {};
  let routeLayer = null;
  let mapFilter = { island: 'all', type: 'all' };

  function mapPoiList() {
    return MAP_POIS.filter(function (p) { return p.coords && p.coords.length === 2; });
  }
  function filteredPois() {
    return mapPoiList().filter(function (p) {
      if (mapFilter.island !== 'all' && p.group !== mapFilter.island) return false;
      if (mapFilter.type !== 'all' && p.type !== mapFilter.type) return false;
      return true;
    });
  }
  function renderMapList() {
    const el = $('#map-list');
    if (!el) return;
    const list = filteredPois();
    el.innerHTML = '<div class="flex-between mb-1"><span class="tiny muted">' + list.length + ' точек</span><span class="tiny muted">клик — на карте</span></div>' +
      list.map(function (p) {
        return '<button class="map-list-item" data-poi-id="' + esc(p.id) + '">' +
          (hasPhoto(p.photo) ? '<img src="' + photoURL(p.photo) + '" alt="" loading="lazy" onerror="this.remove()">' : '<div class="map-list-thumb"></div>') +
          '<div><b>' + esc(p.name) + '</b><span>' + esc(TYPE_NAMES[p.type] || p.type) + ' · ' + esc(GROUP_NAMES[p.group] || p.group) + '</span></div><i>↗</i></button>';
      }).join('');
  }
  function renderMapFilters() {
    const islandEl = $('#map-filter-island');
    const typeEl = $('#map-filter-type');
    if (islandEl) {
      islandEl.innerHTML = '<button class="filter-btn ' + (mapFilter.island === 'all' ? 'active' : '') + '" data-filter-island="all">Все</button>' +
        Object.keys(GROUP_NAMES).map(function (g) {
          return '<button class="filter-btn ' + (mapFilter.island === g ? 'active' : '') + '" data-filter-island="' + g + '">' + esc(GROUP_NAMES[g]) + '</button>';
        }).join('');
    }
    if (typeEl) {
      typeEl.innerHTML = '<button class="filter-btn ' + (mapFilter.type === 'all' ? 'active' : '') + '" data-filter-type="all">Все</button>' +
        Object.keys(TYPE_NAMES).map(function (t) {
          return '<button class="filter-btn ' + (mapFilter.type === t ? 'active' : '') + '" data-filter-type="' + t + '">' + esc(TYPE_NAMES[t]) + '</button>';
        }).join('');
    }
  }
  function popupHTML(p) {
    const links = (p.links || []).map(function (l) {
      return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
    }).join(' · ');
    return '<div class="poi-pop">' +
      (hasPhoto(p.photo) ? '<img class="poi-pop-img" src="' + photoURL(p.photo) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="this.remove()">' : '') +
      '<div class="poi-pop-kicker">' + esc(TYPE_NAMES[p.type] || p.type) + ' · ' + esc(GROUP_NAMES[p.group] || p.group) + '</div>' +
      '<h4>' + esc(p.name) + '</h4><p>' + esc(p.desc) + '</p>' +
      '<div class="poi-pop-foot">' + links + '</div></div>';
  }
  function markerIcon(type) {
    const letters = { beach: '≈', must: '★', offbeat: '◆', food: '●' };
    return L.divIcon({
      className: '',
      html: '<div class="marker-pin ' + type + '"><span>' + (letters[type] || '·') + '</span></div>',
      iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -24]
    });
  }
  function drawRouteLine() {
    if (!map) return;
    if (routeLayer) { routeLayer.remove(); routeLayer = null; }
    const latlngs = state.order.filter(function (id) {
      return activeNights(id) > 0 && D.islands[id] && D.islands[id].mapCenter;
    }).map(function (id) { return D.islands[id].mapCenter; });
    if (latlngs.length > 1) {
      routeLayer = L.polyline(latlngs, { color: '#67e8f9', weight: 2, opacity: .7, dashArray: '6 8' }).addTo(map);
    }
  }
  function renderMapMarkers() {
    if (!map) return;
    Object.keys(poiMarkers).forEach(function (id) { poiMarkers[id].remove(); });
    poiMarkers = {};
    filteredPois().forEach(function (p) {
      const marker = L.marker(p.coords, { icon: markerIcon(p.type), title: p.name }).addTo(map);
      marker.bindPopup(popupHTML(p), { maxWidth: 270 });
      marker.bindTooltip(p.name, { direction: 'top', offset: [0, -24], className: 'poi-tooltip' });
      poiMarkers[p.id] = marker;
    });
    renderMapList();
  }
  function initMap() {
    if (map) { map.invalidateSize(); return; }
    if (!window.L) {
      const el = $('#map');
      if (el) el.innerHTML = '<div class="empty-plan" style="margin:16px"><b>Карта не загрузилась</b><p>Leaflet подключается с CDN. Проверьте интернет и обновите страницу.</p></div>';
      return;
    }
    map = L.map('map', { zoomControl: true, scrollWheelZoom: true, minZoom: 5, maxZoom: 18 }).setView([12.2, 121.4], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© OpenStreetMap', className: 'map-tiles-dark'
    }).addTo(map);
    drawRouteLine();
    renderMapMarkers();
    setTimeout(function () { if (map) map.invalidateSize(); }, 80);
  }
  function focusPoi(id) {
    if (!map || !poiMarkers[id]) return;
    const p = POI_INDEX[id];
    map.flyTo(p.coords, 14, { duration: .9 });
    setTimeout(function () { if (poiMarkers[id]) poiMarkers[id].openPopup(); }, 650);
  }

  /* ---------------- tabs / render ---------------- */
  function activateTab(id) {
    if (!document.getElementById('panel-' + id)) id = 'plan';
    $$('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + id); });
    $$('.nav-btn[data-tab]').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === id); });
    try { history.replaceState(null, '', '#' + id); } catch (e) { location.hash = id; }
    window.scrollTo(0, 0);
    if (id === 'map') setTimeout(initMap, 60);
  }
  function renderAll() {
    renderPlan();
    renderIslands();
    renderCalendar();
    renderChecklist();
    renderMemos();
    renderMapFilters();
    if (map) { drawRouteLine(); renderMapMarkers(); } else { renderMapList(); }
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    const tab = e.target.closest('[data-tab]');
    if (tab) { e.preventDefault(); activateTab(tab.dataset.tab); return; }

    const goto = e.target.closest('[data-goto]');
    if (goto) { e.preventDefault(); activateTab(goto.dataset.goto); return; }

    const addIsland = e.target.closest('[data-add-island]');
    if (addIsland) {
      const id = addIsland.dataset.addIsland;
      if (D.islands[id] && state.order.indexOf(id) === -1) {
        state.order.push(id);
        if (!(Number(state.nights[id]) > 0)) state.nights[id] = D.meta.defaultNights[id] || 3;
        saveState(); renderAll();
      }
      return;
    }
    const removeIsland = e.target.closest('[data-remove-island]');
    if (removeIsland) {
      const id = removeIsland.dataset.removeIsland;
      state.order = state.order.filter(function (x) { return x !== id; });
      saveState(); renderAll();
      return;
    }
    const moveIsland = e.target.closest('[data-move-island]');
    if (moveIsland) {
      const id = moveIsland.dataset.moveIsland;
      const dir = Number(moveIsland.dataset.dir);
      const idx = state.order.indexOf(id);
      const target = idx + dir;
      if (idx !== -1 && target >= 0 && target < state.order.length) {
        const tmp = state.order[idx]; state.order[idx] = state.order[target]; state.order[target] = tmp;
        saveState(); renderAll();
      }
      return;
    }
    const nightsBtn = e.target.closest('[data-nights-island]');
    if (nightsBtn) {
      const id = nightsBtn.dataset.nightsIsland;
      const delta = Number(nightsBtn.dataset.delta);
      const cur = activeNights(id);
      state.nights[id] = Math.max(1, Math.min(D.meta.maxNightsPerIsland || 14, cur + delta));
      saveState(); renderAll();
      return;
    }

    const base = e.target.closest('[data-base]');
    if (base) {
      state.base = base.dataset.base;
      saveState(); renderAll();
      return;
    }

    const islandTab = e.target.closest('[data-island-tab]');
    if (islandTab) {
      state.islandTab = islandTab.dataset.islandTab;
      saveState(); renderIslands();
      return;
    }
    const jump = e.target.closest('[data-island-jump]');
    if (jump) {
      state.islandTab = jump.dataset.islandJump;
      saveState();
      renderIslands();
      activateTab('islands');
      return;
    }
    const poiJump = e.target.closest('[data-poi-jump]');
    if (poiJump) {
      mapFilter.island = poiJump.dataset.poiJump;
      mapFilter.type = 'all';
      activateTab('map');
      setTimeout(function () { initMap(); renderMapFilters(); renderMapMarkers(); }, 80);
      return;
    }
    const memoJump = e.target.closest('[data-memo-jump]');
    if (memoJump) {
      const target = document.getElementById('memo-' + memoJump.dataset.memoJump);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const reset = e.target.closest('[data-reset-activities]');
    if (reset) {
      if (window.confirm('Сбросить выбор активностей?')) {
        state.activities = {};
        saveState(); renderAll();
      }
      return;
    }

    const print = e.target.closest('[data-print]');
    if (print) { e.preventDefault(); window.print(); return; }

    const fi = e.target.closest('[data-filter-island]');
    if (fi) { mapFilter.island = fi.dataset.filterIsland; renderMapFilters(); renderMapMarkers(); return; }
    const ft = e.target.closest('[data-filter-type]');
    if (ft) { mapFilter.type = ft.dataset.filterType; renderMapFilters(); renderMapMarkers(); return; }
    const poi = e.target.closest('[data-poi-id]');
    if (poi) { focusPoi(poi.dataset.poiId); return; }
  });

  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-act]')) {
      state.activities[e.target.dataset.act] = e.target.checked;
      saveState(); renderAll();
      return;
    }
    if (e.target.matches('[data-check]')) {
      state.checklist[e.target.dataset.check] = e.target.checked;
      saveState(); renderChecklist();
      return;
    }
  });

  window.addEventListener('hashchange', function () {
    const id = (location.hash || '').replace('#', '');
    if (id && $('#panel-' + id)) activateTab(id);
  });

  /* ---------------- boot ---------------- */
  const initial = (location.hash || '').replace('#', '');
  if (initial && $('#panel-' + initial)) activateTab(initial);
  else activateTab('plan');
  renderAll();
  if ((location.hash || '').replace('#', '') === 'map') setTimeout(initMap, 100);
})();
