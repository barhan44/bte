# CLAUDE.md

## Проект

**Bridge to English** — современный тренажёр английского языка в спокойной EdTech-эстетике (Duolingo / Notion / Linear). Словарь — 2 000 базовых английских слов: 100 уровней по 20 слов и 10 этапов по 200. Vite + React + TypeScript + Tailwind CSS v4, без бэкенда и роутера.

Дизайн опирается на Cognitive Load Theory и Multimedia Learning: один фокус на экране, минимум отвлекающих элементов, крупная типографика, мягкая семантическая обратная связь, озвучка рядом с учебным материалом.

Главное правило продукта: **интерфейс, кнопки, подсказки и переводы — на русском; учебный контент (слова, предложения, реплики NPC) — на английском.** Английским остаётся только бренд Bridge to English.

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
  App.tsx                  оболочка: навигация, тосты, экспорт/импорт, mute, About
  main.tsx                 Inter Variable + index.css
  index.css                Tailwind, токены, base-стили, keyframes
  types/domain.ts          WordItem, WordProgress, DialogueNode, DialogueScenario
  types/ui.ts              ScreenId, LaunchMode, StatusNotice
  data/
    words.json             2000 слов, 100 уровней по 20 (10 этапов по 200)
    dialogues.json         2 сценария по 6 узлов
    grammar.ts             6 тем, формулы, 30 quiz-вопросов, 80 irregular verbs
    index.ts               WORDS, STAGES, LEVELS, wordsForLevel(), wordsForStage()
  services/
    soundService.ts        мягкие Web Audio chimes, mute, speechSynthesis (en-GB)
    storageService.ts      localStorage, SRS-lite, JSON export/import
  components/
    AppHeader.tsx          липкая шапка: бренд, навигация, прогресс, mute, сохранения
    PageHeader.tsx         заголовок экрана режима + назад к обзору
    AudioButton.tsx        единая кнопка озвучки
    NpcAvatar.tsx          минималистичный векторный аватар NPC
    Modal.tsx              глобальная модалка через portal
    ProgressBar.tsx        доступный скруглённый прогресс-бар
    Toast.tsx              глобальные уведомления
  screens/
    Dashboard.tsx          10 этапов, 100 уровней, поиск слова, запуск 4 режимов
    Flashcards.tsx
    ShootingGallery.tsx    Retina canvas, печатный тир: мишень, турель, комбо
    SentenceBuilder.tsx
    Dialogues.tsx
    GrammarGuide.tsx       двухколоночный справочник, примеры с аудио, Quick Check
index.html                 без Google Fonts; favicon и meta в новой палитре
vite.config.ts             @vitejs/plugin-react + @tailwindcss/vite
```

## Дизайн-система

- **Tailwind CSS v4 — основная система стилей.** Единственный CSS-файл — `src/index.css`; в нём `@import "tailwindcss"`, `@theme` с шрифтами, base-правила и анимации. Не добавлять отдельные CSS-файлы на экраны и не возвращать `98.css`, пиксельные шрифты или Win98-chrome.
- **Шрифт:** Inter Variable из `@fontsource-variable/inter`; стек `"Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif`. Он же используется в Canvas. Транскрипции — `font-mono`.
- **Палитра:** фон `slate-50`, карточки `bg-white` + `border-slate-200/80` + `shadow-sm`, основной акцент `indigo-600`, успех `emerald-500`, мягкая ошибка `rose-500` (никогда не чистый красный).
- **Форма:** карточки `rounded-2xl` / `rounded-3xl`, кнопки `rounded-xl` или pill; щедрые отступы; hover/active состояния с `active:scale-95`.
- **Фокус обучения:** Flashcards и SentenceBuilder — `max-w-2xl mx-auto`; ShootingGallery — `max-w-4xl`; Dialogues — `max-w-5xl`. Не добавлять боковые панели и лишние HUD в активные режимы.
- **Обзор и 100 уровней:** не выводить все 100 уровней сразу. Сверху — поиск по `en`/`ru`, затем 10 этапов с прогрессом и только 10 карточек текущего этапа. Выбранный уровень показывает одну панель с четырьмя режимами; не возвращать четыре кнопки в каждую карточку.
- **Типографика:** целевое английское слово — `text-3xl`/`text-4xl`+ `font-bold tracking-tight text-slate-900`; IPA — `font-mono text-slate-500`; русский перевод — `text-lg text-slate-600`.
- **Иконки:** только `lucide-react`, без emoji, иконочных шрифтов и самодельных пиксельных SVG.
- **Доступность:** видимые focus-состояния indigo, `aria-label` на иконочных кнопках, `role="progressbar"` с ARIA-значениями, `prefers-reduced-motion` в `index.css`.

## Технические правила

- **TypeScript:** strict, `noUnusedLocals`, `noUnusedParameters`. Не добавлять `any`; импорты типов через `import type`.
- **Vite:** сохранять `base: "./"` для корректных относительных asset-путей; Tailwind подключается через плагин `@tailwindcss/vite`.
- **UI-состояния:** навигация только через `ScreenId` (`dashboard`, `flashcards`, `gallery`, `builder`, `dialogues`, `grammar`); `LaunchMode` — только четыре тренировочных режима. Модалки — через `components/Modal.tsx` (portal в `document.body`).
- **Грамматика:** контент живёт в `src/data/grammar.ts`, экран — `GrammarGuide.tsx`. Двухколоночная сетка `lg:grid-cols-[280px_minmax(0,1fr)]`; на мобильном список тем складывается над статьёй. Каждый английский пример обязан рендериться через `ExampleRow` с `AudioButton` (`speakText`). В каждой теме ровно 5 quiz-вопросов с мгновенной emerald/rose-обратной связью и объяснением. Непрямые глаголы — 80 штук, сгруппированы по A–A–A / A–B–A / A–A–B / A–B–B / A–B–C, с поиском, фильтром и озвучкой V1–V2–V3.
- **Тир (Canvas):** печатный тир, не multiple-choice. Мишень с русским словом едет по одной из трёх горизонтальных рельс слева направо 10–12 секунд; на ней — полоска оставшегося времени. Ввод — AUTO-focused консоль под ареной: `Enter` стреляет, `Tab` открывает следующую букву и сбрасывает комбо. Совпадение с `en` — без учёта регистра, с поддержкой синонимов через `/ , ; |`; одна опечатка на слово (Levenshtein = 1) не снимает жизнь. Промах или уход мишени снимает жизнь, обнуляет комбо и показывает правильный ответ. Комбо ×2, ×3… умножает очки (+100 за каждый уровень серии). Рисовать в CSS-пикселях, масштабировать буфер по `window.devicePixelRatio` (до 3) и делать `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` каждый кадр. Никакого `imageSmoothingEnabled = false`, пиксельных спрайтов и `image-rendering: pixelated`. Есть луч из турели, ripple, частицы, всплывающие очки и лёгкий shake.
- **Анимации:** только сдержанные (fade/slide/scale) через keyframes в `index.css`; уважать `prefers-reduced-motion`.

## Данные и прогресс

- `words.json`: ровно 2000 слов, `id` 1–2000, 100 уровней по 20 слов, 10 этапов по 200. Все `en` уникальны и в нижнем регистре; у каждого слова британская IPA-транскрипция в слэшах, 1–2 русских значения через запятую и естественные `exampleEn` / `exampleRu`. Обязательная проверка: длина 2000, zero duplicate `en`, непустые поля, каждый уровень 1–100 содержит ровно 20 слов.
- `dialogues.json`: каждый узел должен иметь валидные `expectedPatterns` (regex, проверка `new RegExp(pattern, "i")`), `fallbackHint`; `startNodeId` и все непустые `nextNodeId` обязаны существовать. Завершение — `nextNodeId: null`.
- Прогресс: `localStorage` ключ `bridge-to-english:progress:v1`, карта `Record<number, WordProgress>`.
- Правильный ответ: `mastery +20` (clamp 0–100), `correctCount +1`; промах, уход мишени или ошибка: `wrongCount +1`. Освоенное слово — `mastery >= 80`. Опечатка в тире (Levenshtein = 1, один раз на слово) прогресс не меняет.
- Синонимы английского ответа в `words.json` задаются в `en` через `/`, `,` или `;`; тир принимает любой вариант.
- SRS-lite в `selectWordsForStudy` отдаёт приоритет словам с низким mastery и высоким wrongCount; не инвертировать сортировку.
- Экспорт/импорт — JSON с envelope `bridge-to-english-save`, поддержка plain-map для импорта.
- Логику `storageService.ts` и содержимое JSON трогать только по прямой просьбе.

## Звук

- Все SFX синтезируются через Web Audio API только мягкими синусоидами: `playClick` — тихий тап, `playShoot` — короткий тик, `playHit` — восходящая маримба, `playMiss` — низкий мягкий thud, `playWin` — тёплый мажорный аккорд. **Не возвращать square/sawtooth, шум и 8-битные взрывы.**
- Mute-toggle в шапке; состояние хранится в `localStorage` ключом `bridge-to-english:audio:v1`; при mute `speakText` молчит и звук контекста приостанавливается. Экспортируются `isMuted()` и `setMuted()`.
- Озвучка — `speakText` через `speechSynthesis`: приоритет голосу Daniel, затем любому `en-GB`, затем английскому. Не вызывать `speak` до `cancel` с задержкой, установленной в сервисе.
- Автоозвучка: новое слово в Flashcards и успешно собранное предложение в SentenceBuilder (Modality Principle).

## Проверка перед завершением

1. `npm run build` проходит без ошибок.
2. Обзор: шапка (название, pill освоения, mute, экспорт/импорт), поиск по английскому/русскому с переходом к уровню, 10 этапов с прогрессом, 10 карточек текущего этапа, выбранный уровень и четыре кнопки запуска. Поиск должен находить слово на обоих языках и прокручивать к его этапу/уровню.
3. Карточки: автоозвучка нового слова, `Space` — аудио, `←`/`→` — листание, IPA/перевод/пример.
4. Тир: мишень едет по рельсу 10–12 секунд, автофокус ввода, `Enter` — выстрел лучом, `Tab` — подсказка, опечатка прощается один раз, комбо, жизни, частицы, чёткий текст на Retina, итоговая модалка и сохранение прогресса. `autocomplete`, `autocorrect` и `spellcheck` на поле ввода выключены.
5. Конструктор: верная сборка, 2 лишних слова, розовый баннер с правильным порядком, автоозвучка успеха.
6. Диалоги: смена сценария, успешная свободная реплика, fallback при ошибке, перевод по тумблеру, restart.
7. Грамматика: вкладка в шапке, 6 тем, двухколоночный layout, формулы с цветными auxiliary/markers, аудио у каждого примера, 5 вопросов с обратной связью, поиск и фильтр 80 неправильных глаголов.
8. Экспорт/импорт сохранения; адаптивность до мобильной ширины; отсутствие горизонтального скролла.

## Статус

Современный EdTech-редизайн и словарь на 2 000 слов реализованы. Точка продолжения — по запросу пользователя; крупные изменения сначала согласовывать.
