# Филиппины 2027 — план Миши и Кати

Живой сайт: **https://smirnov-ms.github.io/philippines-2027/**  
Репозиторий: **https://github.com/Smirnov-MS/philippines-2027**

Интерактивный HTML-план поездки 7–22 февраля 2027: маршрут по 3–4 базам, карта,
острова, выбор активностей, автокалендарь, логистика, бюджет, сравнение и чек-лист.

## Что внутри

- `index.html` — основной план (9 вкладок).
- `memos.html` — памятки в дорогу.
- `assets/data.js` — маршруты, острова (включая Сикихор), пресеты, бюджет.
- `assets/poi.js` — координаты, фото и цены точек.
- `assets/app.js` — логика: карта, конструктор маршрута, «Мой план», бюджет.
- `assets/style.css` — тема и адаптив.
- `PROJECT_STATE.md` — состояние проекта для следующей сессии.

## Локальный запуск

Нужен любой статический сервер (не открывайте через `file://` — не сработает
часть браузерных API):

```bash
python -m http.server 8123
```

Открыть <http://127.0.0.1:8123/index.html>.

## GitHub Pages

Деплой уже настроен. Workflow `.github/workflows/pages.yml` собирает только сайт
(`index.html`, `memos.html`, `assets/`, `.nojekyll`) и публикует через GitHub
Actions, не выкладывая заметки, ZIP и секреты.

- Репозиторий: `https://github.com/Smirnov-MS/philippines-2027`
- Сайт: `https://smirnov-ms.github.io/philippines-2027/`
- Pages: Source = GitHub Actions, `build_type: workflow`
- После изменений достаточно `git push origin main` — workflow пересоберёт сайт.

Если нужно пересоздать репозиторий:

```bash
git remote set-url origin https://github.com/<USERNAME>/philippines-2027.git
git branch -M main
git push -u origin main
```

Затем **Settings → Pages → Build and deployment → Source: GitHub Actions**.

### Важно про пароль

GitHub не принимает пароль аккаунта для `git push` с 2021 года. Вместо пароля
нужен **Personal Access Token**:

- Settings → Developer settings → Personal access tokens.
- Classic: scope `repo` (+ `workflow`, если меняете Actions).
- Fine-grained: Contents = Read and write, Actions = Read and write,
  Pages = Read and write.

Токен вставляется вместо пароля. Логин/пароль из задачи лежат локально в
`secrets/github.txt`; этот файл в `.gitignore` и в деплой не попадает.

## Маршрут по умолчанию

4 островные базы: **Бохол 5 → Себу-юг 3 → Эль-Нидо 3 → Корон 2**, плюс
Манила 1 ночь в начале и 1 ночь перед вылетом. Всего 15 ночей.

В конструкторе на вкладке «Острова» можно:

- выбрать 3–4 базы из Бохола, Камигина, Сикихора, Себу-юга, Эль-Нидо и Корона;
- убрать остров одной кнопкой (ночи перераспределятся);
- применить готовый пресет: 4 базы, 3 базы, с Сикихором, активный;
- увидеть маршрут сразу на карте, в календаре и логистике;
- добавить «Пляжный день» на любом острове с реальным пляжем.

Выбор сохраняется в `localStorage` браузера.
