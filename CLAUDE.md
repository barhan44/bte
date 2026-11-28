# CLAUDE.md

## Проект

**Bridge to English 98** — ретро-тренажёр английского языка в эстетике Windows 98 и 16-битных игр. Vite + React + TypeScript, без бэкенда и роутера.

Главное правило продукта: **интерфейс, кнопки, подсказки и переводы — на русском; учебный контент (слова, предложения, реплики NPC) — на английском.** Английским остаётся только бренд игры.

## Команды

```bash
npm install
npm run dev       # Vite на http://127.0.0.1:5173
npm run build     # tsc --noEmit + vite build — обязательный гейт, 0 ошибок
npm run preview
```

Формальных тестов и линтера пока нет. Перед завершением задачи всегда запускать `npm run build`.

## Структура

```text
src/
  App.tsx                 оболочка Win98, меню, вкладки, статус-бар, модалки
  main.tsx                подключение 98.css и styles.css
  types/domain.ts         WordItem, WordProgress, DialogueNode, DialogueScenario
  types/ui.ts             ScreenId, LaunchMode, StatusNotice
  data/
    words.json            40 слов, 2 уровня по 20
    dialogues.json        2 сценария по 6 узлов
    index.ts              типизированные экспорты, LEVELS, wordsForLevel()
  services/
    soundService.ts       Web Audio SFX + speechSynthesis (British en-GB)
    storageService.ts     localStorage, SRS-lite, JSON export/import
    galleryArt.ts         SVG-фон и мишени для Canvas, собственный 5×7 шрифт
  screens/
    Dashboard.tsx
    Flashcards.tsx
    ShootingGallery.tsx
    SentenceBuilder.tsx
    Dialogues.tsx
  components/             PixelIcon/BrandMark, NpcAvatar, RetroModal, меню, HUD
  styles/
    base.css              chrome, кнопки, модалки, типографика
    dashboard.css
    learning.css          карточки и конструктор фраз
    gallery.css
    dialogues.css
    responsive.css
  styles.css              только @import перечисленных файлов
```

## Технические правила

- **Windows 98:** использовать `98.css` для окон, title bar, кнопок, tabs, progress-indicator и fieldset. Не заменять системный chrome самодельным.
- **macOS/Safari:** сохранять глобальные `-webkit-appearance: none; appearance: none; border-radius: 0` для controls. Не убирать эти overrides.
- **Шрифты:** Google Fonts `Pixelify Sans` (латиница), `Press Start 2P` (цифры/счётчики), `Handjet` — обязательный кириллический fallback для заголовков. У Pixelify Sans и Press Start 2P нет кириллицы, поэтому не удалять Handjet из стека. Основной читаемый шрифт — Tahoma / MS Sans Serif.
- **Иконки:** только inline SVG через `PixelIcon`/`BrandMark`/`NpcAvatar`, с `shape-rendering="crispEdges"` и `image-rendering: pixelated`. Не использовать emoji и иконочные шрифты.
- **Тир:** фон и мишени — SVG-спрайты из `galleryArt.ts`, растрированные в Canvas через data URI. Обязательны `ctx.imageSmoothingEnabled = false`, CSS `image-rendering: pixelated` и RGB-палитра 16-битного вида. Не заменять Canvas на DOM-анимацию.
- **CSS:** стили разделены по экранам и импортируются только в `styles.css`. Учитывать breakpoints 1080/980/860/720/500 px.
- **TypeScript:** strict, `noUnusedLocals`, `noUnusedParameters`. Не добавлять `any`; импорты типов через `import type`.
- **Vite:** `base: "./"` нужен для корректных относительных asset-путей; менять осознанно.
- **UI-состояния:** навигация только через `ScreenId`; глобальные модалки рендерятся через `RetroModal` (portal в `document.body`).

## Данные и прогресс

- `words.json`: ровно 40 слов, по 20 на уровень; уникальные `id` и `en`; британская IPA-транскрипция; естественные примеры `exampleEn` / `exampleRu`.
- `dialogues.json`: каждый узел должен иметь валидные `expectedPatterns` (regex, проверка `new RegExp(pattern, "i")`), `fallbackHint`; `startNodeId` и все непустые `nextNodeId` обязаны существовать. Завершение — `nextNodeId: null`.
- Прогресс: `localStorage` ключ `bridge-to-english:progress:v1`, карта `Record<number, WordProgress>`.
- Правильный выстрел: `mastery +20` (clamp 0–100), `correctCount +1`; ошибка: `wrongCount +1`. Освоенное слово — `mastery >= 80`.
- SRS-lite в `selectWordsForStudy` отдаёт приоритет словам с низким mastery и высоким wrongCount; не инвертировать сортировку.
- Экспорт/импорт — JSON с envelope формата `bridge-to-english-save`, поддержка plain-map для импорта.

## Звук

- Все SFX синтезируются через Web Audio API: `playShoot`, `playHit`, `playMiss`, `playWin`, `playClick`.
- Озвучка — `speakText` через `speechSynthesis`: приоритет голосу Daniel, затем любому `en-GB`. Не вызывать `speechSynthesis.speak` до `cancel` с задержкой, установленной в сервисе.

## Проверка перед завершением

1. `npm run build` проходит без ошибок.
2. Карточки: листание, IPA, перевод, примеры, аудио, «В Тир!».
3. Тир: 5 мишеней, клик и клавиши 1–5, жизни, звуки, итоговая модалка, сохранение прогресса.
4. Конструктор: верная сборка, 2 лишних слова, аудио при успехе.
5. Диалоги: успешная реплика, fallback при ошибке, перевод-подсказка, restart.
6. Экспорт/импорт сохранения; адаптивность до мобильной ширины.

## Статус

MVP реализован. Точка продолжения — по запросу пользователя; крупные изменения сначала согласовывать.
