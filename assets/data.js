window.TRIP = {
  meta: {
    title: "Филиппины 2027 · Миша и Катя",
    dates: "7–22 февраля 2027",
    travelers: "Миша и Катя",
    countdown: "2027-02-07T08:05:00+08:00",
    phpToRub: 1.55,
    checked: "7 декабря 2026",
    version: "draft 1.3 · 3–4 базы"
  },

  stops: [
    { id: "manila", name: "Манила", short: "Манила", coords: [14.5995, 120.9842], type: "city", color: "#fbbf24", nights: 2, days: "7, 21–22 фев", note: "Прилёт 08:05, вылет 21:35 22 фев" },
    { id: "bohol", name: "Бохол / Панглао", short: "Бохол", coords: [9.5583, 123.775], type: "beach", color: "#22d3ee", nights: 3, days: "8–10 фев", note: "Белый песок + Шоколадные холмы" },
    { id: "camiguin", name: "Камигин", short: "Камигин", coords: [9.25, 124.7167], type: "volcano", color: "#c084fc", nights: 3, days: "11–13 фев", note: "Байк, вулкан, White Island" },
    { id: "cebu", name: "Себу-юг", short: "Себу", coords: [9.9333, 123.4], type: "canyon", color: "#34d399", nights: 2, days: "14–15 фев", note: "Каньонинг + Осменья" },
    { id: "elnido", name: "Эль-Нидо", short: "Эль-Нидо", coords: [11.1949, 119.401], type: "lagoon", color: "#38bdf8", nights: 3, days: "16–18 фев", note: "Лагуны, скалы, Накпан/Дули" },
    { id: "coron", name: "Корон", short: "Корон", coords: [12.0, 120.2], type: "lagoon", color: "#818cf8", nights: 2, days: "19–20 фев", note: "Кайянган, Twin Lagoon, Culion" }
  ],

  legs: [
    { from: "Манила", to: "Бохол", mode: "flight", fromCoords: [14.5086, 121.0198], toCoords: [9.5583, 123.775], operator: "Cebu Pacific / PAL", duration: "1 ч 35", price: "6,5k PHP", booking: "cebupacificair.com / trip.com", status: "проверено", note: "Cebu Pacific 14:05 → 15:40 (6 461 PHP). Есть 16:20 PAL (6 225) и 18:05 CEB (4 669), но они позже. После TK264 (08:05) 14:05 — с большим запасом. Багаж 20 кг докупить." },
    { from: "Бохол (Jagna)", to: "Камигин (Balbagon)", mode: "ferry", fromCoords: [9.65, 124.3667], toCoords: [9.2167, 124.7333], operator: "Super Shuttle Ferry", duration: "4,5 ч", price: "~1,000 PHP", booking: "12go.asia / порт Jagna / Biyaheroes", status: "проверено", note: "На 11 фев 2027 в продаже 14:30 → 19:00, $18–19 (~1,000 PHP). 12Go показывает места; купить заранее, терминальный сбор на месте." },
    { from: "Камигин", to: "Себу", mode: "flight", fromCoords: [9.2536, 124.7075], toCoords: [10.3075, 123.9794], operator: "Cebgo", duration: "50 мин", price: "4,2k PHP", booking: "cebupacificair.com / trip.com", status: "проверено", note: "Cebgo 12:55 → 13:45, единственный рейс 14 фев (4 178 PHP). Аэропорт Камигина — Mambajao (CGM). После прилёта — трансфер в Moalboal/Badian 3–4 ч." },
    { from: "Себу", to: "Эль-Нидо", mode: "flight", fromCoords: [10.3075, 123.9794], toCoords: [11.1949, 119.401], operator: "Cebgo (AirSWIFT)", duration: "1 ч 45", price: "12,7k PHP", booking: "cebupacificair.com / trip.com", status: "проверено", note: "Cebgo 16:35 → 18:20 (12 666 PHP). Есть 04:10 (11 851) и 08:10/08:35 (12 666). 16:35 — без ночного подъёма. Багаж 7 кг ручной + 10 кг докупить." },
    { from: "Эль-Нидо", to: "Корон", mode: "flight", fromCoords: [11.1949, 119.401], toCoords: [12.1167, 119.9333], operator: "Cebgo (AirSWIFT)", duration: "40 мин", price: "8,5k PHP", booking: "cebupacificair.com / trip.com", status: "проверено", note: "Cebgo 12:05 → 12:45, единственный прямой 19 фев (8 537 PHP). Альтернатива — скоростной катер 3,5–4 ч, ~2,5–3,5k PHP." },
    { from: "Корон", to: "Манила", mode: "flight", fromCoords: [12.1167, 119.9333], toCoords: [14.5086, 121.0198], via: [10.3075, 123.9794], operator: "PAL Express (via Cebu)", duration: "5 ч 40", price: "10,9k PHP", booking: "philippineairlines.com / trip.com", status: "проверено", note: "Прямых на 21 фев нет. PAL Express 08:10 → 13:50 через Себу (стыковка 2 ч 50, 10 889 PHP). Прилёт в Манилу днём — запас до TK85 есть." }
  ],

  islands: [
    {
      id: "bohol",
      name: "Бохол / Панглао",
      coords: [9.5583, 123.775],
      mapType: "beach",
      color: "#22d3ee",
      kicker: "Белый песок + Шоколадные холмы",
      days: "8–12 февраля · 5 ночей",
      pop: 3, cost: 2, uniq: 4,
      summary: "База на Панглао на 5 ночей: четыре полных дня — Шоколадные холмы и тарсиеры, Баликасаг и Virgin Island, Анда/Кинале, пляжный день без переездов. Алона — удобно, но шумно; жить лучше в Думалуане/Болоде.",
      why: "Катя получает белый песок и черепах, Миша — Шоколадные холмы и тарсиеров. Анда — длинный day trip (около 2 часов в одну сторону), лучше с водителем, но это самый тихий Бохол.",
      base: "Панглао: Думалуан, Болод, Либаонг — тише Алоны. Алона — бары, дайвинг-шопы, толпа. Анда — для белого песка без людей.",
      eat: "Seafood в Панглао, lechon и кафе в Тагбиларане. Катя: San Miguel / Red Horse, вино — в курортных ресторанах. Миша: mango shake, кофе.",
      bike: "Скутер по Панглао — легко; в countryside — трафик и полицейские посты. На день Шоколадных холмов лучше машина с водителем, на пляжный день — скутер.",
      beachDay: {
        name: "Пляжный день",
        beach: "Dumaluan Beach",
        desc: "Никаких туров и переездов: утро на белом песке Думалуана, обед в кафе, вечером — закат и прогулка. Если захочется людей — Алона в 15 минутах.",
        pop: 2, cost: 1, uniq: 3, type: "beachday"
      },
      highlights: [
        { name: "Chocolate Hills", desc: "Смотровая в Carmelo. Приезжать к 6:30–7:00, пока нет автобусов. Не покупать «Chocolate Hills» у дороги — это не та смотровая.", pop: 5, cost: 2, uniq: 5, type: "must" },
        { name: "Balicasag Island", desc: "Лодка с Панглао, ранний выезд. Черепахи, риф, снорклинг. Не кормить рыбу, не стоять на кораллах.", pop: 4, cost: 3, uniq: 4, type: "must" },
        { name: "Virgin Island", desc: "Песчаная коса. До 9:00 — красиво и пусто; днём — толпы и торговцы.", pop: 4, cost: 2, uniq: 3, type: "must" },
        { name: "Tarsier Sanctuary (Corella)", desc: "Тарсиеры — только в Бохоле. Тихо, без вспышки, не трогать. Лучше утром.", pop: 3, cost: 2, uniq: 5, type: "must" },
        { name: "Dumaluan Beach", desc: "Белый песок, тише Алоны. Вход через курорты или общественный пляж; уточнить на месте.", pop: 2, cost: 2, uniq: 3, type: "beach" },
        { name: "Alona Beach", desc: "Толпа, бары, дайвинг-шопы. Хорошо для ужина, не для спокойного пляжа.", pop: 5, cost: 3, uniq: 2, type: "crowd" }
      ],
      offbeat: [
        { name: "Anda / Quinale Beach", desc: "2 часа от Панглао. Белый песок, Cabagnow Cave Pool, Cadapdapan rice terraces, Can-Umantad Falls. Лучший «непопсовый» Бохол, но нужна ночь.", pop: 1, cost: 1, uniq: 4 },
        { name: "Pamilacan Island", desc: "Дельфины и снорклинг, меньше людей, чем на Баликасаг. Лодка с Панглао.", pop: 2, cost: 3, uniq: 4 },
        { name: "Cabilao Island", desc: "Дайвинг и тишина на западе Бохола. Логистика сложнее; для другого раза.", pop: 1, cost: 3, uniq: 4 },
        { name: "Alicia Panoramic Park", desc: "Смотровая на рисовые террасы и известняковые гребни. Местные, не тур-автобусы.", pop: 1, cost: 1, uniq: 4 }
      ],
      abandoned: [
        { name: "Lamanok Island", desc: "Древние погребальные пещеры и наскальные рисунки. Только с местным гидом, уважительно. Не «заброшка» в городском смысле — культурный сайт.", pop: 1, cost: 2, uniq: 5, safe: "гид обязателен, дневной свет, не трогать артефакты" },
        { name: "Baclayon ancestral houses", desc: "Старые дома и церковь. Тихо, атмосферно, без толп. Не заходить в частные дворы.", pop: 1, cost: 1, uniq: 3, safe: "общественные места, днём" }
      ]
    },
    {
      id: "camiguin",
      name: "Камигин",
      coords: [9.25, 124.7167],
      mapType: "volcano",
      color: "#c084fc",
      kicker: "Вулкан, байк и White Island",
      days: "11–13 февраля · 3 ночи",
      pop: 2, cost: 2, uniq: 5,
      summary: "Главный блок Миши: кольцевая дорога 64 км, вулкан Хибок-Хибок, White Island, горячие источники, водопады и руины. Меньше туристов, больше местной жизни. Идеально для скутера вдвоём.",
      why: "Это не Боракай и не Эль-Нидо: остров вулканический, зелёный, с чёрным песком на берегу и белой косой в море. Здесь можно ехать весь день, останавливаться у водопадов и кафе, смотреть на вулкан. Уникальность — 5/5.",
      base: "Mambajao (север) — удобно, кафе, аэропорт. Catarman (запад) — закаты, Sunken Cemetery, руины. Benoni/Mahinog (восток) — паром и Мантиге.",
      eat: "Seafood, kinilaw, лансонес, pastel. Кафе в Mambajao. Катя: San Miguel, Tanduay; вино редкое. Миша: кофе, кокосы.",
      bike: "Лучший остров для скутера: 64 км ring road, мало трафика, горы/побережье. Но полицейские посты реальные: права A + IDP, регистрация, шлем. Если A нет — машина B + IDP или водитель. E-bike: только короткие поездки по barangay roads, не для ring road.",
      beachDay: {
        name: "Пляжный день",
        beach: "White Island / Mantigue",
        desc: "Утром лодка на White Island или Мантиге, после обеда — обед и горячий источник. Без трекинга, без спешки, вечером — закат у Sunken Cemetery.",
        pop: 3, cost: 2, uniq: 4, type: "beachday"
      },
      highlights: [
        { name: "Hibok-Hibok trek", desc: "4–5 часов, гид и пермит, крутой подъём. Вид на Минданао и Бохол. Если Катя устаёт — не идти, выбрать White Island.", pop: 2, cost: 2, uniq: 5, type: "must" },
        { name: "White Island", desc: "Белая песчаная коса в 10 минутах на лодке. Утром, пока нет жары и толп. Нет тени — вода, шляпа, крем.", pop: 3, cost: 2, uniq: 5, type: "must" },
        { name: "Binangawan Falls", desc: "Скрытый водопад, трек с гидом, скользко. Не в дождь. Один из самых «непопсовых» на острове.", pop: 1, cost: 1, uniq: 5, type: "offbeat" },
        { name: "Tuasan Falls", desc: "Самый мощный водопад острова, купание. Менее толпно, чем Катибавасан.", pop: 2, cost: 1, uniq: 4, type: "nature" },
        { name: "Sunken Cemetery", desc: "Крест в море и затонувшее кладбище. Закат, снорклинг. Атмосферно и немного жутко.", pop: 3, cost: 1, uniq: 5, type: "must" },
        { name: "Gui-ob Church Ruins", desc: "Руины церкви после извержения 1871 года. Тихо, уважительно, не лазить по стенам.", pop: 1, cost: 1, uniq: 4, type: "abandoned" },
        { name: "Taguines Lagoon", desc: "Тихая лагуна в Mahinog, каяк/zipline, рядом Benoni port. Местные, не толпы.", pop: 1, cost: 1, uniq: 3, type: "offbeat" },
        { name: "Mantigue Island", desc: "Снорклинг, черепахи, лодка из Benoni/Mahinog. Меньше людей, чем White Island.", pop: 2, cost: 3, uniq: 4, type: "nature" },
        { name: "Old Spanish Watchtower", desc: "Руины в Guinsiliban, по пути. Короткая остановка, история.", pop: 1, cost: 1, uniq: 3, type: "abandoned" }
      ],
      offbeat: [
        { name: "Bura Soda Spring", desc: "Природная содовая вода, местная фишка. Маленькая остановка по ring road.", pop: 1, cost: 1, uniq: 3 },
        { name: "Sto. Niño Cold Spring", desc: "Холодный источник, местные семьи. Просто и аутентично.", pop: 2, cost: 1, uniq: 3 },
        { name: "Minsua View Deck", desc: "Смотровая на остров и море. Мало кто останавливается.", pop: 1, cost: 1, uniq: 3 }
      ],
      abandoned: [
        { name: "Gui-ob Church Ruins", desc: "Руины 1871 года. Безопасно днём, не заходить внутрь разрушенных стен.", pop: 1, cost: 1, uniq: 4, safe: "днём, не лазить" },
        { name: "Spanish Watchtower", desc: "Старая башня в Guinsiliban. Короткая остановка, не лезть наверх.", pop: 1, cost: 1, uniq: 3, safe: "днём, устойчивая обувь" }
      ]
    },
    {
      id: "siquijor",
      name: "Сикихор",
      coords: [9.19, 123.6],
      mapType: "beach",
      color: "#2dd4bf",
      kicker: "Тихие пляжи, водопады и зелёный остров",
      days: "по выбору · 3–4 ночи",
      pop: 1, cost: 2, uniq: 5,
      summary: "Седьмой остров для выбора: 72 км кольцевой дороги, белый песок Палитона, бирюзовые каскады Камбугахая и почти нет тур-автобусов. Это не Боракай: сюда едут за тишиной, закатами и медленными днями.",
      why: "Если хочется убрать один попсовый остров и добавить спокойствия — Сикихор даёт пляжи без толп, водопады и зелёные холмы. Катя получает Палитон и закаты, Миша — кольцевую дорогу, водопад и снорклинг. Минус — сюда дольше добираться, и это ещё один отель.",
      base: "San Juan — пляжная дорога, закаты, кафе и дайв-шопы. Larena — порт, практично на 1 ночь. Siquijor town — рынок и местная жизнь. Для 3–4 ночей лучше San Juan.",
      eat: "Свежая рыба, гриль, кокосы, маленькие кафе вдоль пляжа. Ночная жизнь тихая: бар при отеле или ужин на закате. Катя: пиво/вино в курортных ресторанах. Миша: кофе и морепродукты.",
      bike: "Скутер — лучший транспорт: кольцевая дорога, мало машин, но есть грунтовые участки и серпантин. Права A + IDP, шлем, не ездить ночью. Без прав — водитель/трицикл на день.",
      beachDay: {
        name: "Пляжный день",
        beach: "Paliton Beach",
        desc: "День на Палитоне: белый песок, пальмы, закат. Обед в San Juan, вечером — кафе и прогулка по пляжной дороге. Никаких водопадов и храмов — только пляж.",
        pop: 2, cost: 1, uniq: 4, type: "beachday"
      },
      highlights: [
        { name: "Paliton Beach", desc: "Белая песчаная бухта в San Juan, пальмы и закат. Утром почти никого; днём — местные и пара кафе. Не оставлять вещи без присмотра.", pop: 2, cost: 1, uniq: 4, type: "must" },
        { name: "Salagdoong Beach", desc: "Пляж в Maria с водой невероятного цвета, скалами и водяной горкой. Прыжки — только если уверены в глубине и нет волн; есть спасатели.", pop: 2, cost: 2, uniq: 4, type: "must" },
        { name: "Cambugahay Falls", desc: "Каскады с бирюзовой водой и тарзанкой в Lazi. Вход платный, купание в верхних чашах. Скользко; не прыгать в неизвестное место.", pop: 3, cost: 1, uniq: 4, type: "must" },
        { name: "Lazi Church & Convent", desc: "Церковь Сан-Исидро и большой деревянный монастырь XIX века. Тихо, тенисто, по пути к водопаду. Уважительно, не заходить в закрытые залы.", pop: 1, cost: 1, uniq: 4, type: "culture" },
        { name: "San Juan sunset strip", desc: "Пляжная дорога с кафе и барами: смотреть закат, пить кокос, никуда не спешить. Лучшее место для вечеров на Сикихоре.", pop: 2, cost: 1, uniq: 3, type: "beach" },
        { name: "Old Enchanted Balete Tree", desc: "Старое дерево с источником и рыбками-докторами. Короткая остановка по дороге, не «аттракцион на полдня».", pop: 2, cost: 1, uniq: 3, type: "nature" }
      ],
      offbeat: [
        { name: "Kagusuan Beach", desc: "Уединённая бухта в Maria, дорога грунтовая. Белый песок и скалы; ехать днём и не в дождь.", pop: 1, cost: 1, uniq: 4 },
        { name: "Tulapos Marine Sanctuary", desc: "Снорклинг у Enrique Villanueva: кораллы и рыбы, меньше лодок, чем на популярных турах. Вход/гид обязательны.", pop: 1, cost: 2, uniq: 4 },
        { name: "Mt. Bandilaan", desc: "Высшая точка острова, лес и смотровая. Прохладно утром; дорога узкая. Без гида легко, но лучше спросить на базе.", pop: 1, cost: 1, uniq: 3 }
      ],
      abandoned: [
        { name: "Cang-isok House", desc: "Старый деревянный дом в Lazi, атмосферная остановка. Это частное наследие: смотреть снаружи, не заходить без разрешения.", pop: 1, cost: 1, uniq: 3, safe: "снаружи, днём, уважительно" },
        { name: "Siquijor old town houses", desc: "Старые фасады вокруг площади Siquijor town. Жилые дома — не заходить во дворы и не фотографировать людей без разрешения.", pop: 1, cost: 1, uniq: 3, safe: "только снаружи" }
      ]
    },
    {
      id: "cebu",
      name: "Себу-юг",
      coords: [9.9333, 123.4],
      mapType: "canyon",
      color: "#34d399",
      kicker: "Каньонинг и горы",
      days: "13–15 февраля · 3 ночи",
      pop: 3, cost: 2, uniq: 4,
      summary: "Юг Себу — не город, а Моалбоал/Бадиан/Алегрия. Три ночи дают два полных дня: каньонинг и второй день на выбор — Осменья, сардины или пляж. Это блок Миши, но Катя тоже справится: прыжки до 4 м, высокие можно обходить.",
      why: "Каньонинг — единственное место в маршруте, где нужно лезть в реку и прыгать. Осменья — зелёные горы и вид на остров, но не ставим его вторым обязательным пунктом в тот же день. Плюс сардины и черепахи у берега Моалбоала и тихий Lambug Beach.",
      base: "Moalboal — дайвинг, еда, кафе. Badian — ближе к каньонингу. 3 часа от аэропорта Себу.",
      eat: "Seafood в Moalboal, lechon, кафе. Катя: пиво/вино в барах на побережье. Миша: кофе, смузи.",
      bike: "Скутер по югу возможен, но серпантин и трафик. Для каньонинга лучше трансфер. Машина B + IDP — ок. Ночью не ездить.",
      beachDay: {
        name: "Пляжный день",
        beach: "Panagsama / Basdaku",
        desc: "День на пляже рядом с базой: снорклинг с сардинами у берега, обед, вечером — закат. Каньонинг оставляем на другой день, никуда не бежим.",
        pop: 3, cost: 1, uniq: 3, type: "beachday"
      },
      highlights: [
        { name: "Alegria canyoning (Wonderfalls)", desc: "Менее толпно, чем Kawasan. Прыжки до 12 м, но все optional: можно обойти. Гид, шлем, жилет. Для Миши 4 м — ок; выше — обходить.", pop: 2, cost: 3, uniq: 5, type: "must" },
        { name: "Kawasan canyoning", desc: "Классика и толпы. Ранний старт. Закрыт каждую третью среду месяца. Если хочется меньше людей — Alegria.", pop: 5, cost: 3, uniq: 4, type: "crowd" },
        { name: "Osmeña Peak", desc: "30 минут подъёма, 360°. Рассвет/закат, прохладно. Не путать с техническим треком — это легко. Ставить отдельно от каньонинга: на закат 14-го или утро 15-го, если хватает сил.", pop: 4, cost: 1, uniq: 4, type: "must" },
        { name: "Moalboal sardine run", desc: "Сардины и черепахи у берега. Маска/трубка, не трогать, не кормить.", pop: 4, cost: 2, uniq: 4, type: "nature" },
        { name: "Lambug Beach", desc: "Тихий пляж в Badian после каньонинга. Местные, мало туристов.", pop: 1, cost: 1, uniq: 3, type: "offbeat" },
        { name: "Zaragosa Island", desc: "Маленький остров, тихо, лодка. Для другого раза/если есть время.", pop: 1, cost: 2, uniq: 3, type: "offbeat" }
      ],
      offbeat: [
        { name: "Alegria highlands", desc: "Дороги среди пальм и гор, маленькие кафе. Просто проехать на скутере/машине.", pop: 1, cost: 1, uniq: 3 },
        { name: "Badian coastline", desc: "Пляжи и рыбацкие деревни между Badian и Alegria. Без тур-автобусов.", pop: 1, cost: 1, uniq: 3 }
      ],
      abandoned: [
        { name: "Безопасных «заброшек» нет", desc: "В южном Себу не стоит искать urban exploration: частные территории, склоны, нет охраны. Лучше Culion на Короне.", pop: 0, cost: 0, uniq: 0, safe: "не рекомендую" }
      ]
    },
    {
      id: "elnido",
      name: "Эль-Нидо",
      coords: [11.1949, 119.401],
      mapType: "lagoon",
      color: "#38bdf8",
      kicker: "Лагуны, скалы и тихие пляжи",
      days: "16–18 февраля · 3 ночи",
      pop: 4, cost: 3, uniq: 5,
      summary: "Катя получает туры A и C, Миша — известняковые скалы, лодки и дороги на Дули/Накпан. Жить лучше в Corong-Corong или Nacpan, не в городе. Туры — ранним стартом или приватной лодкой.",
      why: "Бакуит-Бей — это открытки Филиппин. Но город и туры A/C — самая попса. Мы оставляем их, но добавляем Дули, Тайтай и Tour D, чтобы не быть в толпе весь день.",
      base: "Corong-Corong — закат, тише города, 10 минут до туров. Nacpan — пляж и тишина, 45 минут до города. Town — удобно, но шумно.",
      eat: "Seafood, liempo, mango shake. Кафе в Corong-Corong. Катя: вино в ресторанах, пиво. Миша: кофе, кокосы.",
      bike: "Скутер до Nacpan/Duli — да, но дороги грунтовые, пыль, дождь. Права A + IDP, шлем. Полиция в городе. Если A нет — машина/водитель.",
      beachDay: {
        name: "Пляжный день",
        beach: "Nacpan / Duli",
        desc: "День без лодок: Nacpan или Дули, пальмы, обед в шэке, вечером — Коронг-Коронг. Если хочется совсем тихо — Дули и грунтовая дорога.",
        pop: 2, cost: 1, uniq: 4, type: "beachday"
      },
      highlights: [
        { name: "Tour A (Big/Small Lagoon)", desc: "Главные лагуны. Только ранний старт или приватная лодка; Big Lagoon до 8:30. Иначе — лодки и толпы.", pop: 5, cost: 4, uniq: 5, type: "must" },
        { name: "Tour C (Hidden Beach, Matinloc)", desc: "Скрытые пляжи и скалы. Красиво, но много лодок. Альтернатива — Tour D.", pop: 5, cost: 4, uniq: 5, type: "crowd" },
        { name: "Tour D (Cadlao, Paradise, Bukal)", desc: "Тише, меньше людей, не хуже по красоте. Хороший выбор, если не хочется толпы.", pop: 2, cost: 3, uniq: 4, type: "offbeat" },
        { name: "Nacpan Beach", desc: "4 км песка, пальмы. 45 минут от города. Утром/в будни — хорошо; днём — популярно.", pop: 3, cost: 2, uniq: 4, type: "beach" },
        { name: "Duli Beach", desc: "Грубая дорога, серф, почти никого. Лучший «непопсовый» пляж Эль-Нидо.", pop: 1, cost: 1, uniq: 4, type: "offbeat" },
        { name: "Taytay Fort Santa Isabel", desc: "Руины испанского форта, тихий город, 1,5 часа. По пути/day trip.", pop: 1, cost: 1, uniq: 4, type: "abandoned" },
        { name: "Port Barton", desc: "Ещё тише и дешевле, но 3–4 часа. Вариант, если менять Эль-Нидо на «непопсу».", pop: 1, cost: 2, uniq: 5, type: "alternative" }
      ],
      offbeat: [
        { name: "Duli Beach", desc: "Длинный пустой пляж, серф, пара шэков. Дорога — часть приключения.", pop: 1, cost: 1, uniq: 4 },
        { name: "Taytay", desc: "Старый город, форт, залив. Без тур-автобусов.", pop: 1, cost: 1, uniq: 4 },
        { name: "Cadlao Island", desc: "Tour D, тихие пляжи и лагуны. Меньше лодок.", pop: 2, cost: 3, uniq: 4 }
      ],
      abandoned: [
        { name: "Taytay Fort Santa Isabel", desc: "Руины XVI–XVII века. Безопасно днём, не лазить по стенам. Красиво и пусто.", pop: 1, cost: 1, uniq: 4, safe: "днём, не лазить" },
        { name: "Старые дома El Nido town", desc: "Атмосферные фасады, но это жилые/частные дома. Не заходить, не фотографировать людей без разрешения.", pop: 1, cost: 1, uniq: 3, safe: "только снаружи" }
      ]
    },
    {
      id: "coron",
      name: "Корон",
      coords: [12.0, 120.2],
      mapType: "lagoon",
      color: "#818cf8",
      kicker: "Лагуны, рэки и тихий Culion",
      days: "19–20 февраля · 2 ночи",
      pop: 3, cost: 3, uniq: 5,
      summary: "На 2 ночи — один полный день. Утром Кайянган/Twin Lagoon, после обеда отдых или Maquinit. Culion или Black Island — альтернатива классическому туру, не вместе с ним. Кайянган — попса, поэтому ранний старт.",
      why: "Катя хочет Корон — получает лагуны. Миша получает рэки, скалы и шанс уйти от толп на Culion/Black Island, но только если заменить ими классический тур. Это не «пляжный» остров, а остров-приключение.",
      base: "Coron town — удобно, еда, туры. Busuanga — тише, природа, 30–45 минут до аэропорта. На 2 ночи — town.",
      eat: "Seafood, lato, kinilaw. Кафе в town. Катя: пиво/вино ограничено. Миша: кофе.",
      bike: "Не лучший остров для байка: город, трафик, основные точки — лодки. Скутер только до Maquinit/Tapyas. Машина/трицикл.",
      beachDay: {
        name: "Пляжный день",
        beach: "Malcapuya / Banana",
        desc: "Пляжный день на островах: белый песок, снорклинг, обед на лодке. Это лодочный день, но без гонки по Кайянгану и Twin Lagoon — если готовы отказаться от классики.",
        pop: 2, cost: 3, uniq: 4, type: "beachday"
      },
      highlights: [
        { name: "Kayangan Lake", desc: "Самая известная лагуна. Только ранний тур, до 8:30, иначе толпы. Смотровая и озеро.", pop: 5, cost: 4, uniq: 5, type: "must" },
        { name: "Twin Lagoon", desc: "Лагуна с известняковыми стенами. Ранний/поздний старт; течение. Красиво, но попса.", pop: 5, cost: 4, uniq: 5, type: "crowd" },
        { name: "Siete Pecados", desc: "Снорклинг, рыбы, черепахи. Хорошо утром.", pop: 4, cost: 3, uniq: 4, type: "nature" },
        { name: "Maquinit Hot Spring", desc: "Солёный горячий источник вечером. Популярно, но приятно после лодок.", pop: 3, cost: 2, uniq: 3, type: "nature" },
        { name: "Black Island (Malajon)", desc: "Белый песок, чёрные скалы, пещеры. Далеко, приватная лодка, почти никого.", pop: 1, cost: 3, uniq: 5, type: "offbeat" },
        { name: "Culion", desc: "Бывшая колония прокажённых: музей, старые здания, тихий город. История, а не пляж. Только с гидом.", pop: 1, cost: 2, uniq: 5, type: "abandoned" },
        { name: "Malcapuya / Banana / Bulog Dos", desc: "Красивые острова, но тур-толпы. Ранний старт или приватная лодка.", pop: 3, cost: 3, uniq: 4, type: "beach" }
      ],
      offbeat: [
        { name: "Culion", desc: "Музей и наследие, тишина, местная жизнь. День на пароме/лодке.", pop: 1, cost: 2, uniq: 5 },
        { name: "Black Island", desc: "Пещеры, белый песок, чёрные скалы. Приватная лодка.", pop: 1, cost: 3, uniq: 5 },
        { name: "Concepcion Falls", desc: "Водопад на Busuanga, мало туристов. Нужен транспорт/гид.", pop: 1, cost: 2, uniq: 3 }
      ],
      abandoned: [
        { name: "Culion heritage buildings", desc: "Старые административные здания и больница колонии. Только с гидом, не заходить в пустые здания без разрешения. Безопасно днём в центре города.", pop: 1, cost: 2, uniq: 5, safe: "гид, разрешение, дневной свет" },
        { name: "Culion Museum", desc: "Музей истории колонии. Обязательно, если едете на Culion.", pop: 1, cost: 1, uniq: 5, safe: "музей, безопасно" }
      ]
    },
    {
      id: "manila",
      name: "Манила",
      coords: [14.5995, 120.9842],
      mapType: "city",
      color: "#fbbf24",
      kicker: "История + шопинг Кати",
      days: "7 и 21–22 февраля · 2 ночи",
      pop: 4, cost: 3, uniq: 3,
      summary: "Прилёт 7 февраля 08:05 — отдых и вечерняя прогулка. 21 февраля возвращение из Корона, 22 февраля полный день до вылета 21:35. Утром — Интрамурос и Бинондо, днём — шопинг Кати, вечером — аэропорт.",
      why: "Билеты сами дают полный день 22-го. Не нужно тратить лишнюю ночь. Катя получает моллы, Миша — старый город, музеи и еду.",
      base: "Makati/BGC — безопасно, шопинг, рестораны. Pasay — близко к аэропорту. Ermita/Intramuros — история, но шумно.",
      eat: "Binondo food crawl, Poblacion, carinderia. Катя: вино/пиво в Poblacion. Миша: кофе, китайская еда.",
      bike: "Байк в Маниле не нужен: трафик и пробки. Grab/такси. На 22-е — машина с водителем на день или Grab по точкам.",
      highlights: [
        { name: "Intramuros / Fort Santiago", desc: "Старый город, стены, San Agustin, Manila Cathedral. Утром, пока не жарко.", pop: 4, cost: 2, uniq: 4, type: "must" },
        { name: "Binondo food crawl", desc: "Старейший Чайнатаун. Еда, рынки, переулки. Лучше с гидом или по списку.", pop: 3, cost: 1, uniq: 5, type: "must" },
        { name: "National Museum", desc: "Бесплатно, кондиционер, 2–3 часа. Хороший перерыв от жары.", pop: 3, cost: 1, uniq: 4, type: "culture" },
        { name: "Paco Park", desc: "Тихий парк-кладбище, рядом с Intramuros. Мало туристов.", pop: 1, cost: 1, uniq: 3, type: "offbeat" },
        { name: "Chinese Cemetery", desc: "Необычное место, мавзолеи. Только с гидом, уважительно, не в одиночку.", pop: 1, cost: 2, uniq: 4, type: "offbeat" },
        { name: "Escolta", desc: "Старые здания, кафе, First United Building. Тише моллов.", pop: 2, cost: 1, uniq: 4, type: "offbeat" },
        { name: "SM Mall of Asia / Greenbelt", desc: "Шопинг Кати. Grab, пробки. Лучше выбрать один молл, не метаться.", pop: 5, cost: 3, uniq: 2, type: "shopping" }
      ],
      offbeat: [
        { name: "Paco Park", desc: "Круглый парк-кладбище XIX века. Тихо, зелено, рядом.", pop: 1, cost: 1, uniq: 3 },
        { name: "Escolta", desc: "Наследие, кафе, галереи. Не попса.", pop: 2, cost: 1, uniq: 4 },
        { name: "Chinese Cemetery", desc: "Город мёртвых с мавзолеями. С гидом, уважительно.", pop: 1, cost: 2, uniq: 4 }
      ],
      abandoned: [
        { name: "Manila Film Center / Paco Railway", desc: "Не рекомендую без местного гида и разрешения: охрана, сквоттеры, небезопасные конструкции. Лучше не надо.", pop: 0, cost: 0, uniq: 0, safe: "не рекомендую" }
      ]
    }
  ],

  islandOrder: ["bohol", "siquijor", "camiguin", "cebu", "elnido", "coron"],

  routePresets: [
    {
      id: "four-base",
      name: "4 базы · Бохол + Палаван",
      badge: "рекомендуется",
      nights: { bohol: 5, cebu: 3, elnido: 3, coron: 2 },
      desc: "Бохол 5, Себу-юг 3, Эль-Нидо 3, Корон 2. Без Камигина: минус паром и один отель, плюс два дня на Бохоле и день на Себу."
    },
    {
      id: "three-base",
      name: "3 базы · спокойно",
      badge: "меньше всего переездов",
      nights: { bohol: 5, cebu: 4, elnido: 4 },
      desc: "Бохол 5, Себу-юг 4, Эль-Нидо 4. Корон выпадает, зато всего три островные базы и длинные дни без чемодана."
    },
    {
      id: "siquijor",
      name: "4 базы · с Сикихором",
      badge: "непопсовый остров",
      nights: { bohol: 4, siquijor: 3, cebu: 2, elnido: 4 },
      desc: "Бохол 4, Сикихор 3, Себу-юг 2, Эль-Нидо 4. Вместо Корона — тихий Сикихор с Палитоном и водопадами."
    },
    {
      id: "active",
      name: "4 базы · активный",
      badge: "вулкан и каньонинг",
      nights: { bohol: 4, camiguin: 3, cebu: 3, elnido: 3 },
      desc: "Бохол 4, Камигин 3, Себу-юг 3, Эль-Нидо 3. Больше байка, вулкана и каньонинга, меньше Палавана."
    }
  ],

  connections: {
    "manila|bohol": { mode: "flight", operator: "Cebu Pacific / PAL", duration: "1 ч 35", price: "6,5k PHP", status: "проверено", fromCoords: [14.5086, 121.0198], toCoords: [9.5583, 123.775], note: "Cebu Pacific 14:05 → 15:40 (6 461 PHP). После TK264 08:05 — большой запас. Багаж 20 кг докупить." },
    "manila|cebu": { mode: "flight", operator: "Cebu Pacific / PAL", duration: "1 ч 20", price: "5–7k PHP", status: "уточнить", fromCoords: [14.5086, 121.0198], toCoords: [10.3075, 123.9794], note: "Манила → Себу, рейсы каждый час. Для маршрута с Себу-югом как первой базой." },
    "manila|siquijor": { mode: "flight", operator: "via Cebu / Dumaguete", duration: "5–7 ч", price: "8–11k PHP", status: "уточнить", fromCoords: [14.5086, 121.0198], toCoords: [9.245, 123.594], note: "Прямых нет: Манила → Себу/Думагете, затем паром на Сикихор." },
    "manila|camiguin": { mode: "flight", operator: "via Cebu", duration: "4–6 ч", price: "8–11k PHP", status: "уточнить", fromCoords: [14.5086, 121.0198], toCoords: [9.2536, 124.7075], note: "Прямых нет: Манила → Себу, затем Cebgo Себу → Камигин." },
    "manila|elnido": { mode: "flight", operator: "via Cebu / Puerto Princesa", duration: "5–7 ч", price: "10–14k PHP", status: "уточнить", fromCoords: [14.5086, 121.0198], toCoords: [11.1949, 119.401], note: "Прямых стабильных нет. Обычно через Себу (Cebgo) или Пуэрто-Принсесу + ван." },
    "manila|coron": { mode: "flight", operator: "via Cebu / Clark", duration: "4–6 ч", price: "8–12k PHP", status: "уточнить", fromCoords: [14.5086, 121.0198], toCoords: [12.1167, 119.9333], note: "С 29.03.2026 турбопропы убрали из NAIA в Clark. Проверять стыковку и терминал." },
    "bohol|siquijor": { mode: "ferry", operator: "OceanJet / Aleson", duration: "2–2,5 ч", price: "~1,2k PHP", status: "уточнить", fromCoords: [9.64, 123.85], toCoords: [9.245, 123.594], note: "Tagbilaran → Larena (Siquijor). Утренний рейс удобнее; билеты брать заранее." },
    "bohol|camiguin": { mode: "ferry", operator: "Super Shuttle Ferry", duration: "4,5 ч", price: "~1,000 PHP", status: "проверено", fromCoords: [9.65, 124.3667], toCoords: [9.2167, 124.7333], note: "Jagna → Balbagon, 14:30 → 19:00. При шторме — через Себу или ночь на Бохоле." },
    "bohol|cebu": { mode: "ferry", operator: "OceanJet", duration: "2 ч", price: "~1,2k PHP", status: "уточнить", fromCoords: [9.64, 123.85], toCoords: [10.3075, 123.9794], note: "Tagbilaran → Cebu (Pier 1). Скоростной катер; приходить за 1 час, багаж взвешивают." },
    "bohol|elnido": { mode: "flight", operator: "via Cebu", duration: "4–5 ч", price: "10–13k PHP", status: "уточнить", fromCoords: [9.5583, 123.775], toCoords: [11.1949, 119.401], note: "Прямых нет: Бохол → Себу, затем Cebgo Себу → Эль-Нидо." },
    "bohol|coron": { mode: "flight", operator: "via Cebu / Manila", duration: "5–7 ч", price: "11–15k PHP", status: "уточнить", fromCoords: [9.5583, 123.775], toCoords: [12.1167, 119.9333], note: "Прямых нет. Через Себу или Манилу; лучше не в один день с длинным трансфером." },
    "siquijor|cebu": { mode: "ferry", operator: "OceanJet / via Dumaguete", duration: "4–6 ч", price: "~1,5–2,5k PHP", status: "уточнить", fromCoords: [9.245, 123.594], toCoords: [10.3075, 123.9794], note: "Larena → Cebu или через Думагете + автобус/паром. Долгий день, не ставить ночной переезд." },
    "siquijor|camiguin": { mode: "ferry", operator: "via Bohol / Dumaguete", duration: "6–8 ч", price: "2–3k PHP", status: "уточнить", fromCoords: [9.245, 123.594], toCoords: [9.2536, 124.7075], note: "Прямого удобного сообщения нет. Обычно через Бохол или Думагете; лучше не совмещать в одном маршруте." },
    "siquijor|elnido": { mode: "flight", operator: "via Cebu", duration: "7–9 ч", price: "14–18k PHP", status: "уточнить", fromCoords: [9.245, 123.594], toCoords: [11.1949, 119.401], note: "Паром до Себу/Думагете + перелёт. Тяжёлый транзит; нужен запасной день." },
    "siquijor|coron": { mode: "flight", operator: "via Cebu / Manila", duration: "8–10 ч", price: "15–20k PHP", status: "уточнить", fromCoords: [9.245, 123.594], toCoords: [12.1167, 119.9333], note: "Паром + перелёт через Себу/Манилу. Не в день вылета." },
    "camiguin|cebu": { mode: "flight", operator: "Cebgo", duration: "50 мин", price: "4,2k PHP", status: "проверено", fromCoords: [9.2536, 124.7075], toCoords: [10.3075, 123.9794], note: "Cebgo 12:55 → 13:45, один рейс в день. После прилёта — трансфер в Moalboal/Badian 3–4 ч." },
    "camiguin|elnido": { mode: "flight", operator: "via Cebu", duration: "5–6 ч", price: "14–18k PHP", status: "уточнить", fromCoords: [9.2536, 124.7075], toCoords: [11.1949, 119.401], note: "Через Себу; стыковка должна быть с запасом, Cebgo на Эль-Нидо не каждый час." },
    "camiguin|coron": { mode: "flight", operator: "via Cebu / Manila", duration: "6–8 ч", price: "15–20k PHP", status: "уточнить", fromCoords: [9.2536, 124.7075], toCoords: [12.1167, 119.9333], note: "Через Себу или Манилу. Лучше разбить на два дня." },
    "cebu|elnido": { mode: "flight", operator: "Cebgo (AirSWIFT)", duration: "1 ч 45", price: "12,7k PHP", status: "проверено", fromCoords: [10.3075, 123.9794], toCoords: [11.1949, 119.401], note: "Cebgo 16:35 → 18:20 (12 666 PHP). Есть 04:10 и 08:10/08:35. Багаж 7 кг ручной + 10 кг докупить." },
    "cebu|coron": { mode: "flight", operator: "Cebgo / PAL", duration: "1 ч 15", price: "6–9k PHP", status: "уточнить", fromCoords: [10.3075, 123.9794], toCoords: [12.1167, 119.9333], note: "Прямой Себу → Корон; альтернатива — паром/катер, зависит от погоды." },
    "elnido|coron": { mode: "flight", operator: "Cebgo (AirSWIFT)", duration: "40 мин", price: "8,5k PHP", status: "проверено", fromCoords: [11.1949, 119.401], toCoords: [12.1167, 119.9333], note: "Cebgo 12:05 → 12:45, единственный прямой 19 фев (8 537 PHP). Альтернатива — скоростной катер 3,5–4 ч." },
    "coron|manila": { mode: "flight", operator: "PAL Express (via Cebu)", duration: "5 ч 40", price: "10,9k PHP", status: "проверено", fromCoords: [12.1167, 119.9333], toCoords: [14.5086, 121.0198], via: [10.3075, 123.9794], note: "Прямых нет. PAL Express 08:10 → 13:50 через Себу (стыковка 2 ч 50, 10 889 PHP)." },
    "elnido|manila": { mode: "flight", operator: "via Cebu", duration: "5–7 ч", price: "12–16k PHP", status: "уточнить", fromCoords: [11.1949, 119.401], toCoords: [14.5086, 121.0198], via: [10.3075, 123.9794], note: "Через Себу; не в день TK85 без большого запаса." }
  },

  days: [
    { date: "7 фев", dow: "вс", place: "Манила", title: "Прилёт TK264 08:05", desc: "Паспортный контроль, трансфер, отдых. Вечером — короткая прогулка / ужин. Ночь в Маниле.", type: "arrival" },
    { date: "8 фев", dow: "пн", place: "Бохол", title: "Перелёт Манила → Панглао", desc: "Cebu Pacific 14:05 → 15:40. Заселение в Думалуане/Болоде, пляж и закат.", type: "transfer" },
    { date: "9 фев", dow: "вт", place: "Бохол", title: "Шоколадные холмы + тарсиеры", desc: "Ранний выезд 6:00–6:30, Chocolate Hills, Tarsier Sanctuary, Loboc, man-made forest. Вечером — еда.", type: "activity" },
    { date: "10 фев", dow: "ср", place: "Бохол", title: "Баликасаг + Virgin Island", desc: "Лодка с Панглао, черепахи, снорклинг. Вернуться до жары. Ночь на Панглао.", type: "activity" },
    { date: "11 фев", dow: "чт", place: "Камигин", title: "Паром Jagna → Balbagon", desc: "14:30, 4,5 ч. Заселение в Mambajao, закат, ужин. День переезда — без активностей.", type: "transfer" },
    { date: "12 фев", dow: "пт", place: "Камигин", title: "Байк-день: ring road", desc: "Один водопад на выбор (Tuasan или Binangawan), Gui-ob ruins, Sunken Cemetery, горячие источники. Кафе по пути. Не гнать.", type: "activity" },
    { date: "13 фев", dow: "сб", place: "Камигин", title: "White Island + источники", desc: "Утром White Island, днём Ardent/Sto. Niño, вечером Sunken Cemetery. Хибок-Хибок — только если оба хотят и есть силы.", type: "activity" },
    { date: "14 фев", dow: "вс", place: "Себу-юг", title: "Перелёт Камигин → Себу", desc: "Cebgo 12:55 → 13:45. Трансфер в Moalboal/Badian, заселение. Вечером — море/ужин.", type: "transfer" },
    { date: "15 фев", dow: "пн", place: "Себу-юг", title: "Каньонинг Alegria", desc: "Утром каньонинг, прыжки до 4 м (высокие обходить). После — обед и Lambug Beach. Осменья — только если останутся силы, иначе переносим на закат 14-го.", type: "activity" },
    { date: "16 фев", dow: "вт", place: "Эль-Нидо", title: "Перелёт Себу → Эль-Нидо", desc: "Cebgo ATR, 1 ч 40. По расписанию 2026 на вторник есть 16:35 — выезд из Moalboal около 12:30, прилёт 18:20. Если только утренний рейс — выезд в 4:30. Заселение в Corong-Corong/Nacpan.", type: "transfer" },
    { date: "17 фев", dow: "ср", place: "Эль-Нидо", title: "Tour A", desc: "Big/Small Lagoon, Shimizu, Seven Commandos. Ранний старт или приватная лодка.", type: "activity" },
    { date: "18 фев", dow: "чт", place: "Эль-Нидо", title: "Tour C или Duli/Nacpan", desc: "Если хочется меньше людей — Duli/Nacpan или Tour D. Вечером — Corong-Corong.", type: "activity" },
    { date: "19 фев", dow: "пт", place: "Корон", title: "Перелёт Эль-Нидо → Корон", desc: "Cebgo 12:05 → 12:45. Заселение, Maquinit Hot Spring вечером.", type: "transfer" },
    { date: "20 фев", dow: "сб", place: "Корон", title: "Kayangan + Twin Lagoon", desc: "Ранний тур, пока нет толп. После обеда — отдых или Maquinit. Culion/Black Island — альтернатива этому туру, не вместе.", type: "activity" },
    { date: "21 фев", dow: "вс", place: "Манила", title: "Корон → Манила через Себу", desc: "PAL Express 08:10 → 13:50, стыковка в Себу 2 ч 50. Заселение в Makati/BGC/Pasay. Вечером — Poblacion или молл.", type: "transfer" },
    { date: "22 фев", dow: "пн", place: "Манила", title: "Полный день + вылет 21:35", desc: "Intramuros/Binondo утром, шопинг днём, аэропорт к 18:30. TK85 в 21:35.", type: "departure" }
  ],

  comparison: {
    labels: ["Пляжи", "Приключения", "Горы", "Тишина", "Логистика", "Бюджет"],
    katya: [5, 2, 1, 2, 2, 3],
    base: [5, 3, 4, 4, 5, 4],
    compromise: [4, 4, 4, 3, 4, 3],
    misha: [3, 5, 5, 4, 3, 3]
  },

  basePlan: {
    presetId: "four-base",
    title: "4 базы · Бохол + Палаван",
    tagline: "Четыре островные базы вместо шести остановок",
    nights: "Манила 1 · Бохол 5 · Себу-юг 3 · Эль-Нидо 3 · Корон 2 · Манила 1",
    days: [
      { date: "7 фев", place: "Манила", nights: 1, note: "прилёт, отдых, вечерняя прогулка" },
      { date: "8–12 фев", place: "Бохол / Панглао", nights: 5, note: "пляж, Шоколадные холмы, Баликасаг, Анда" },
      { date: "13–15 фев", place: "Себу-юг", nights: 3, note: "каньонинг, Осменья, сардины или пляж" },
      { date: "16–18 фев", place: "Эль-Нидо", nights: 3, note: "лагуны и тихие пляжи" },
      { date: "19–20 фев", place: "Корон", nights: 2, note: "Кайянган, Twin Lagoon" },
      { date: "21–22 фев", place: "Манила", nights: 1, note: "день, вечер, ночь в гостинице и вылет" }
    ],
    dayPlan: [
      { date: "7 фев", dow: "вс", place: "Манила", type: "arrival", title: "Прилёт TK264 08:05", desc: "Паспортный контроль, трансфер, отдых. Вечером — короткая прогулка и ужин. Ночь в Маниле." },
      { date: "8 фев", dow: "пн", place: "Бохол", type: "transfer", title: "Перелёт Манила → Панглао", desc: "Cebu Pacific 14:05 → 15:40. Заселение в Думалуане/Болоде, пляж и закат. Без туров в день перелёта." },
      { date: "9 фев", dow: "вт", place: "Бохол", type: "activity", title: "Шоколадные холмы + тарсиеры", desc: "Ранний выезд 6:00–6:30, Chocolate Hills, Tarsier Sanctuary в Corella, Loboc и man-made forest. Вечером — ужин на Панглао." },
      { date: "10 фев", dow: "ср", place: "Бохол", type: "activity", title: "Баликасаг + Virgin Island", desc: "Лодка с Панглао, черепахи и снорклинг. Вернуться до жары. После — отдых на базе." },
      { date: "11 фев", dow: "чт", place: "Бохол", type: "activity", title: "Анда / Quinale / Cabagnow", desc: "Длинный day trip на восток Бохола: белый песок Кинале, Cabagnow Cave Pool, рис террасы. Выезд ранний, возвращение к вечеру." },
      { date: "12 фев", dow: "пт", place: "Бохол", type: "activity", title: "Пляжный день на Панглао", desc: "Никаких туров: Думалуан или Болод, обед в кафе, вечером — Алона или закат на базе. Собираем чемодан назавтра." },
      { date: "13 фев", dow: "сб", place: "Себу-юг", type: "transfer", title: "Паром Бохол → Себу, трансфер в Moalboal", desc: "Tagbilaran → Cebu, около 2 часов. Затем трансфер на юг 3–4 часа. День переезда — без активностей, вечером море и ужин." },
      { date: "14 фев", dow: "вс", place: "Себу-юг", type: "activity", title: "Каньонинг Alegria", desc: "Утром каньонинг, прыжки до 4 м (высокие обходить). После — обед и Lambug Beach. Вечером отдых, без второго тура." },
      { date: "15 фев", dow: "пн", place: "Себу-юг", type: "activity", title: "Осменья или сардины / пляж", desc: "На выбор: рассвет на Осменье, сардины и черепахи у Панагсамы или тихий пляж. Без спешки, вечером — закат." },
      { date: "16 фев", dow: "вт", place: "Эль-Нидо", type: "transfer", title: "Перелёт Себу → Эль-Нидо", desc: "Cebgo 16:35 → 18:20. Выезд из Moalboal около 12:30. Заселение в Corong-Corong или Nacpan, поздний ужин." },
      { date: "17 фев", dow: "ср", place: "Эль-Нидо", type: "activity", title: "Tour A: Big/Small Lagoon", desc: "Ранний старт или приватная лодка, Big Lagoon до 8:30. После обеда — отдых, не ставить второй тур." },
      { date: "18 фев", dow: "чт", place: "Эль-Нидо", type: "activity", title: "Пляжный день: Nacpan / Duli", desc: "День без лодок: Nacpan или Дули, пальмы, обед в шэке. Вечером — Коронг-Коронг и закат." },
      { date: "19 фев", dow: "пт", place: "Корон", type: "transfer", title: "Перелёт Эль-Нидо → Корон", desc: "Cebgo 12:05 → 12:45. Заселение, отдых. Вечером — Maquinit Hot Spring или ужин в town." },
      { date: "20 фев", dow: "сб", place: "Корон", type: "activity", title: "Кайянган + Twin Lagoon", desc: "Ранний тур, пока нет толп. После обеда — отдых или Maquinit. Culion/Black Island — альтернатива этому туру, не вместе." },
      { date: "21 фев", dow: "вс", place: "Манила", type: "transfer", title: "Корон → Манила через Себу", desc: "PAL Express 08:10 → 13:50, стыковка в Себу 2 ч 50. Заселение в Makati/BGC/Pasay. Вечером — Poblacion или молл." },
      { date: "22 фев", dow: "пн", place: "Манила", type: "departure", title: "День в Маниле + вылет 21:35", desc: "Intramuros/Binondo утром, шопинг днём, аэропорт к 18:30. Ночь перед вылетом уже в гостинице, без переездов." }
    ],
    pros: [
      "Всего 4 островные базы: Бохол, Себу-юг, Эль-Нидо, Корон. Меньше чемоданов и переездов.",
      "5 ночей на Бохоле — один отель, пляж и day trips по острову без спешки.",
      "Себу-юг 3 ночи: каньонинг, Осменья и сардины с запасом, а не галопом.",
      "Манила — день, вечер и ночь в гостинице перед вылетом TK85."
    ],
    cons: [
      "Нет Камигина: вулкан Хибок-Хибок, White Island и горячие источники выпадают.",
      "Корон всего 2 ночи: один полный день, Culion и Black Island — на другой раз.",
      "5 ночей на Бохоле могут надоесть, если не любить пляж и day trips."
    ],
    legs: [
      { from: "Манила", to: "Бохол", mode: "flight", fromCoords: [14.5086, 121.0198], toCoords: [9.5583, 123.775], duration: "1 ч 35", operator: "Cebu Pacific / PAL", price: "6,5k PHP", status: "проверено", note: "Cebu Pacific 14:05 → 15:40 (6 461 PHP). После TK264 08:05 — большой запас." },
      { from: "Бохол", to: "Себу", mode: "ferry", fromCoords: [9.64, 123.85], toCoords: [10.3075, 123.9794], duration: "2 ч", operator: "OceanJet", price: "~1,2k PHP", status: "уточнить", note: "Tagbilaran → Cebu (Pier 1). Приходить за 1 час, багаж взвешивают." },
      { from: "Себу", to: "Эль-Нидо", mode: "flight", fromCoords: [10.3075, 123.9794], toCoords: [11.1949, 119.401], duration: "1 ч 45", operator: "Cebgo (AirSWIFT)", price: "12,7k PHP", status: "проверено", note: "Cebgo 16:35 → 18:20 (12 666 PHP). Багаж 7 кг ручной + 10 кг докупить." },
      { from: "Эль-Нидо", to: "Корон", mode: "flight", fromCoords: [11.1949, 119.401], toCoords: [12.1167, 119.9333], duration: "40 мин", operator: "Cebgo (AirSWIFT)", price: "8,5k PHP", status: "проверено", note: "Cebgo 12:05 → 12:45, единственный прямой 19 фев (8 537 PHP)." },
      { from: "Корон", to: "Манила", mode: "flight", fromCoords: [12.1167, 119.9333], toCoords: [14.5086, 121.0198], via: [10.3075, 123.9794], duration: "5 ч 40", operator: "PAL Express via Cebu", price: "10,9k PHP", status: "проверено", note: "PAL Express 08:10 → 13:50 через Себу, стыковка 2 ч 50 (10 889 PHP)." }
    ],
    stops: [
      { id: "manila", name: "Манила", coords: [14.5995, 120.9842], type: "city", color: "#fbbf24", nights: 1, days: "7 фев", note: "Старт" },
      { id: "bohol", name: "Бохол / Панглао", coords: [9.5583, 123.775], type: "beach", color: "#22d3ee", nights: 5, days: "8–12 фев", note: "База на 5 ночей" },
      { id: "cebu", name: "Себу-юг", coords: [9.9333, 123.4], type: "canyon", color: "#34d399", nights: 3, days: "13–15 фев", note: "Каньонинг и горы" },
      { id: "elnido", name: "Эль-Нидо", coords: [11.1949, 119.401], type: "lagoon", color: "#38bdf8", nights: 3, days: "16–18 фев", note: "Лагуны" },
      { id: "coron", name: "Корон", coords: [12.0, 120.2], type: "lagoon", color: "#818cf8", nights: 2, days: "19–20 фев", note: "Рэки и лагуны" },
      { id: "manila2", name: "Манила", coords: [14.5995, 120.9842], type: "city", color: "#fbbf24", nights: 1, days: "21–22 фев", note: "Финиш" }
    ]
  },

  budget: {
    scenarios: [
      { name: "Эконом", range: "130–145k ₽", desc: "Гестхаусы, катер Эль-Нидо–Корон вместо перелёта, групповые туры, минимум алкоголя.", color: "emerald" },
      { name: "Цель", range: "150–175k ₽", desc: "Бунгало 2,5–3,5k PHP, все ATR-перелёты, умеренная еда. Живые цены — ближе к 159k.", color: "cyan" },
      { name: "С запасом", range: "180–200k ₽", desc: "Лучшее жильё, приватные лодки, максимум комфорта. Чартер Caravan — отдельно, вне этих 200k.", color: "violet" }
    ],
    defaults: {
      hotel: 2500,
      food: 1300,
      activities: 13000,
      flights: 38600,
      ferries: 4000,
      smallPlane: 3000,

      buffer: 6000
    }
  },

  checklist: [
    { group: "Документы", text: "Паспорт действителен 6+ месяцев, есть копии", critical: true },
    { group: "Документы", text: "eTravel QR за 72 часа до вылета (etravel.gov.ph)", critical: true },
    { group: "Документы", text: "Обратный билет и бронь первого отеля", critical: true },
    { group: "Документы", text: "Страховка с эвакуацией и спортом (каньонинг, скутер)", critical: true },
    { group: "Права", text: "Категория A сдана, IDP с категорией A получен", critical: true },
    { group: "Права", text: "Копия прав/IDP, фото rental-договора и байка", critical: true },
    { group: "Билеты", text: "Манила → Бохол куплен", critical: true },
    { group: "Билеты", text: "Себу → Эль-Нидо куплен (цена/багаж)", critical: true },
    { group: "Билеты", text: "Эль-Нидо → Корон куплен", critical: true },
    { group: "Билеты", text: "Корон → Манила куплен", critical: true },
    { group: "Паром", text: "Бохол → Себу: паром OceanJet, дата и время подтверждены", critical: true },
    { group: "Жильё", text: "Бохол 5 ночей, Себу 3, Эль-Нидо 3, Корон 2, Манила 1+1", critical: false },
    { group: "Деньги", text: "Виртуальная карта протестирована (3DS, PHP)", critical: true },
    { group: "Деньги", text: "Запасная карта + наличные USD/EUR", critical: true },
    { group: "Связь", text: "eSIM / местная SIM, офлайн-карты скачаны", critical: false },
    { group: "Вещи", text: "Багаж 7–10 кг на Cebgo ATR, dry bag", critical: true },
    { group: "Вещи", text: "Reef-safe sunscreen, репеллент, аптечка", critical: false },
    { group: "Вещи", text: "Трекинговые сандалии/кроссовки для каньонинга", critical: true },
    { group: "Бронь", text: "Каньонинг (Alegria/Kawasan) забронирован", critical: false },
    { group: "Бронь", text: "Тур A/Coron tour забронирован на раннее утро", critical: false },
    { group: "Бронь", text: "Скутер на Бохоле/Себу забронирован / водитель", critical: true }
  ],

  sources: [
    { label: "AirSWIFT → Cebgo: маршруты Эль-Нидо/Себу/Корон/Бохол", url: "https://help.cebupacificair.com/article/air-swift-transitions-into-cebgo-operations-247334" },
    { label: "Cebgo Cebu–El Nido: расписание/цены (Trip.com)", url: "https://www.trip.com/flights/showfarefirst?dcity=ceb&acity=eni&ddate=2027-02-16&triptype=ow&class=y&quantity=1&locale=en-US&curr=PHP" },
    { label: "Cebgo El Nido–Cebu: ежедневно, расписание", url: "https://flightconnections.com/flights-from-eni-to-ceb" },
    { label: "12Go: Jagna–Camiguin, 11 фев 14:30", url: "https://12go.asia/en/travel/jagna/camiguin" },
    { label: "Super Shuttle: Jagna–Balbagon, 14:30", url: "https://pamasahe.com/routes/balbagon-jagna-super-shuttle-ferry-schedule-fares" },
    { label: "TK264: прилёт в Манилу ~08:05", url: "https://www.flightaware.com/live/flight/THY264" },
    { label: "Super Shuttle: Jagna–Camiguin", url: "https://www.inbohol.com/guides/camiguin-to-bohol" },
    { label: "NAIA → Clark: турбопропы и Корона с 29.03.2026", url: "https://travelbinger.com/manila-flights-to-coron-have-moved-the-new-route-for-us-travelers" },
    { label: "E-bike / LEV rules (LTO, temporary suspension)", url: "https://oferoph.com/guides/do-you-need-license-for-e-bike-philippines/" },
    { label: "Kawasan canyoning: прыжки, закрытие", url: "https://cebu.travel/guides/kawasan-canyoneering" },
    { label: "Bohol offbeat: Anda, Cabagnow, Quinale", url: "https://www.rencalago.com/anda-bohol-quiet-beaches-cabagnow-cave-pool" },
    { label: "Camiguin offbeat: Binangawan, Taguines", url: "https://www.txaletadecamiguin.com/guides/things-to-do-in-camiguin" },
    { label: "El Nido offbeat: Duli, Taytay", url: "https://www.kateandmikestravels.com/post/duli-beach-el-nido-things-to-do" },
    { label: "Coron offbeat: Culion, история", url: "https://en.wikipedia.org/wiki/Culion" },
    { label: "Сикихор: Paliton, Salagdoong, Cambugahay", url: "https://en.wikipedia.org/wiki/Siquijor" },
    { label: "OceanJet: Tagbilaran–Cebu", url: "https://www.oceanjet.net/" },
    { label: "eTravel: официальный портал", url: "https://etravel.gov.ph/" }
  ]
};
