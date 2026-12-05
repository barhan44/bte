import { useMemo, useRef, useState } from "react";
import {
  BookMarked,
  Check,
  ChevronRight,
  Clock3,
  Lightbulb,
  ListChecks,
  MapPin,
  MessageSquareText,
  RotateCcw,
  Search,
  Target,
  Wand2,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  GRAMMAR_TOPICS,
  type ConditionalCard,
  type DecisionBranch,
  type DecisionNode,
  type GrammarBlock,
  type GrammarExample,
  type GrammarIconName,
  type GrammarQuizQuestion,
  type GrammarRule,
  type GrammarSection,
  type GrammarTopic,
  type IrregularGroup,
  type ModalCard,
  type PyramidLevel,
  type TenseFormula,
  type TenseTime,
} from "../data/grammar";
import { AudioButton } from "../components/AudioButton";
import { PageHeader } from "../components/PageHeader";
import { playClick } from "../services/soundService";

const TOPIC_ICONS: Record<GrammarIconName, LucideIcon> = {
  clock: Clock3,
  articles: BookMarked,
  location: MapPin,
  modals: MessageSquareText,
  conditions: Wand2,
  verbs: ListChecks,
};

const TENSE_TIME_STYLES: Record<
  TenseTime,
  { dot: string; text: string; ru: string }
> = {
  Present: {
    dot: "bg-indigo-500",
    text: "text-indigo-700",
    ru: "настоящее",
  },
  Past: {
    dot: "bg-amber-500",
    text: "text-amber-700",
    ru: "прошедшее",
  },
  Future: {
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ru: "будущее",
  },
};

const PYRAMID_STYLES = [
  "border-indigo-100 bg-indigo-50/60",
  "border-emerald-100 bg-emerald-50/60",
  "border-amber-100 bg-amber-50/60",
] as const;

const PYRAMID_ACCENTS = [
  "text-indigo-700",
  "text-emerald-700",
  "text-amber-700",
] as const;

const AUXILIARY_RE =
  /\b(do|does|did|am|is|are|have|has|had|will|would|was|were|be|been|being|not)\b/gi;

interface GrammarGuideProps {
  onGoHome: () => void;
  initialTopicId?: string;
}

export function GrammarGuide({
  onGoHome,
  initialTopicId,
}: GrammarGuideProps) {
  const [activeTopicId, setActiveTopicId] = useState(() => {
    if (
      initialTopicId &&
      GRAMMAR_TOPICS.some((topic) => topic.id === initialTopicId)
    ) {
      return initialTopicId;
    }
    return GRAMMAR_TOPICS[0]!.id;
  });
  const articleRef = useRef<HTMLElement>(null);

  const activeTopic =
    GRAMMAR_TOPICS.find((topic) => topic.id === activeTopicId) ??
    GRAMMAR_TOPICS[0]!;
  const activeIndex = GRAMMAR_TOPICS.findIndex(
    (topic) => topic.id === activeTopic.id,
  );
  const ActiveIcon = TOPIC_ICONS[activeTopic.icon];

  const selectTopic = (topic: GrammarTopic) => {
    playClick();
    setActiveTopicId(topic.id);
    window.setTimeout(() => {
      articleRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        icon={BookMarked}
        kicker="Справочник · грамматика"
        title="Грамматика"
        description="Шесть опорных тем: читайте короткие правила, слушайте английские примеры и сразу проверяйте себя."
        onBack={onGoHome}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
          <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
          {GRAMMAR_TOPICS.length} тем
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          <Target className="h-3.5 w-3.5" aria-hidden="true" />
          Проверка после каждой
        </span>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <aside className="space-y-3 lg:sticky lg:top-28 xl:top-20">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm">
            <div className="flex items-center justify-between px-2 pb-2 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Темы
              </p>
              <span className="text-[10px] text-slate-400">
                {GRAMMAR_TOPICS.length}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {GRAMMAR_TOPICS.map((topic, index) => {
                const Icon = TOPIC_ICONS[topic.icon];
                const active = topic.id === activeTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => selectTopic(topic)}
                    aria-pressed={active}
                    aria-label={`Тема ${index + 1}: ${topic.shortTitle}`}
                    className={`group flex items-start gap-3 rounded-xl p-3 text-left transition ${
                      active
                        ? "bg-indigo-50/80 ring-1 ring-indigo-100"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                        active
                          ? "bg-white text-indigo-600 shadow-sm"
                          : "bg-slate-50 text-slate-500 group-hover:bg-white"
                      }`}
                    >
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm font-semibold ${
                          active
                            ? "text-indigo-900"
                            : "text-slate-800"
                        }`}
                      >
                        {topic.shortTitle}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-slate-500">
                        {topic.description}
                      </span>
                    </span>
                    <ChevronRight
                      className={`mt-1 h-4 w-4 shrink-0 ${
                        active ? "text-indigo-400" : "text-slate-300"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 lg:block">
            <p className="flex items-center gap-2 text-sm font-semibold text-indigo-900">
              <Lightbulb
                className="h-4 w-4"
                aria-hidden="true"
              />
              Как пользоваться
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Сначала прочитайте правило, затем послушайте примеры — так
              работают два канала восприятия. В конце ответьте на пять
              вопросов: это активное повторение.
            </p>
          </div>
        </aside>

        <article
          ref={articleRef}
          className="scroll-mt-32 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
        >
          <header className="border-b border-slate-100 bg-slate-50/40 p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <ActiveIcon
                  className="h-5 w-5"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-600">
                  Тема {activeIndex + 1} из {GRAMMAR_TOPICS.length}
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {activeTopic.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  {activeTopic.description}
                </p>
              </div>
            </div>
          </header>

          <div className="space-y-8 p-5 sm:p-7">
            {activeTopic.sections.map((section, index) => (
              <GrammarSectionView
                key={`${activeTopic.id}-${index}`}
                section={section}
                first={index === 0}
              />
            ))}
            <QuickCheck
              key={activeTopic.id}
              questions={activeTopic.quiz}
            />
          </div>
        </article>
      </div>
    </div>
  );
}

function GrammarSectionView({
  section,
  first,
}: {
  section: GrammarSection;
  first: boolean;
}) {
  return (
    <section className={first ? "" : "border-t border-slate-100 pt-8"}>
      <h3 className="text-lg font-semibold tracking-tight text-slate-900">
        {section.title}
      </h3>
      {section.description ? (
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          {section.description}
        </p>
      ) : null}
      <div className="mt-4 space-y-4">
        {section.blocks.map((block, index) => (
          <GrammarBlockView
            key={`${section.title}-${index}`}
            block={block}
          />
        ))}
      </div>
    </section>
  );
}

function GrammarBlockView({ block }: { block: GrammarBlock }) {
  switch (block.kind) {
    case "text":
      return (
        <p className="text-sm leading-relaxed text-slate-600">
          {block.text}
        </p>
      );
    case "examples":
      return (
        <div className="space-y-2">
          {block.items.map((example, index) => (
            <ExampleRow
              key={`${example.en}-${index}`}
              example={example}
            />
          ))}
        </div>
      );
    case "tenses":
      return <TensesBlock items={block.items} />;
    case "tree":
      return <DecisionTreeView root={block.root} />;
    case "rules":
      return <RulesBlock items={block.items} />;
    case "pyramid":
      return <PrepositionPyramid levels={block.levels} />;
    case "modals":
      return <ModalsBlock items={block.items} />;
    case "conditionals":
      return <ConditionalsBlock items={block.items} />;
    case "irregular":
      return <IrregularVerbsReference groups={block.groups} />;
  }
}

function ExampleRow({
  example,
  compact = false,
}: {
  example: GrammarExample;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 ${
        compact ? "px-2.5 py-2" : "p-3"
      }`}
    >
      <div className="min-w-0 flex-1">
        <p
          lang="en"
          className={`font-medium leading-relaxed text-slate-800 ${
            compact ? "text-xs" : "text-sm"
          }`}
        >
          {example.en}
        </p>
        <p
          className={`mt-0.5 text-slate-500 ${
            compact ? "text-[11px]" : "text-xs"
          }`}
        >
          {example.ru}
        </p>
      </div>
      <AudioButton
        text={example.en}
        variant="ghost"
        size="sm"
        label={`Прослушать пример: ${example.en}`}
      />
    </div>
  );
}

const TENSE_TIMES: TenseTime[] = ["Present", "Past", "Future"];

function TensesBlock({ items }: { items: TenseFormula[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {TENSE_TIMES.map((time) => {
        const cards = items.filter((item) => item.time === time);
        if (cards.length === 0) return null;
        const style = TENSE_TIME_STYLES[time];
        return (
          <div key={time} className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <span
                className={`h-2 w-2 rounded-full ${style.dot}`}
                aria-hidden="true"
              />
              <h4 className={`text-sm font-semibold ${style.text}`}>
                {time}
              </h4>
              <span className="text-[10px] text-slate-400">
                {style.ru} · {cards.length} аспекта
              </span>
            </div>
            {cards.map((card) => (
              <TenseCard key={card.name} card={card} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function TenseCard({ card }: { card: TenseFormula }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <h5 className="text-sm font-semibold leading-snug text-slate-900">
        {card.name}
      </h5>
      <div className="mt-3 space-y-1.5">
        <FormulaLine tone="positive" symbol="+" value={card.positive} />
        <FormulaLine tone="negative" symbol="−" value={card.negative} />
        <FormulaLine tone="question" symbol="?" value={card.question} />
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {card.markers.map((marker) => (
          <span
            key={marker}
            className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700"
          >
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            {marker}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
        {card.note}
      </p>
      <div className="mt-2">
        <ExampleRow example={card.example} compact />
      </div>
    </div>
  );
}

const FORMULA_TONES = {
  positive: "bg-emerald-50 text-emerald-700",
  negative: "bg-rose-50 text-rose-600",
  question: "bg-indigo-50 text-indigo-700",
} as const;

function FormulaLine({
  tone,
  symbol,
  value,
}: {
  tone: keyof typeof FORMULA_TONES;
  symbol: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-[11px] font-bold ${FORMULA_TONES[tone]}`}
        aria-hidden="true"
      >
        {symbol}
      </span>
      <span
        lang="en"
        className="font-mono text-[11px] leading-5 text-slate-700"
      >
        {renderFormula(value)}
      </span>
    </div>
  );
}

function renderFormula(value: string) {
  const parts = value.split(AUXILIARY_RE);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      const lower = part.toLowerCase();
      return (
        <span
          key={`${part}-${index}`}
          className={`font-semibold ${
            lower === "not" ? "text-rose-500" : "text-indigo-600"
          }`}
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function DecisionTreeView({ root }: { root: DecisionNode }) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
      <p className="text-sm font-semibold leading-relaxed text-slate-900">
        {root.question}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {root.branches.map((branch) => (
          <DecisionBranchView key={branch.label} branch={branch} />
        ))}
      </div>
    </div>
  );
}

function DecisionBranchView({ branch }: { branch: DecisionBranch }) {
  return (
    <div className="rounded-xl border border-white/80 bg-white p-3 shadow-sm">
      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
        {branch.label}
      </span>
      {branch.children ? (
        <div className="mt-2">
          <p className="text-xs font-medium leading-relaxed text-slate-700">
            {branch.children.question}
          </p>
          <div className="mt-2 space-y-2">
            {branch.children.branches.map((child) => (
              <DecisionBranchView
                key={child.label}
                branch={child}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-2 flex items-center gap-1.5">
          <ChevronRight
            className="h-3.5 w-3.5 text-emerald-500"
            aria-hidden="true"
          />
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
            {branch.result}
          </span>
        </div>
      )}
      {branch.note ? (
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
          {branch.note}
        </p>
      ) : null}
    </div>
  );
}

function RulesBlock({ items }: { items: GrammarRule[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((rule) => (
        <div
          key={rule.title}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
        >
          <h4 className="text-sm font-semibold leading-snug text-slate-900">
            {rule.title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {rule.text}
          </p>
          {rule.examples && rule.examples.length > 0 ? (
            <div className="mt-3 space-y-2">
              {rule.examples.map((example, index) => (
                <ExampleRow
                  key={`${example.en}-${index}`}
                  example={example}
                  compact
                />
              ))}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function PrepositionPyramid({ levels }: { levels: PyramidLevel[] }) {
  return (
    <div className="flex flex-col items-center gap-3">
      {levels.map((level, index) => {
        const width = `${100 - index * 14}%`;
        const style = PYRAMID_STYLES[index] ?? PYRAMID_STYLES[0];
        const accent = PYRAMID_ACCENTS[index] ?? PYRAMID_ACCENTS[0];
        return (
          <div
            key={level.preposition}
            className={`rounded-2xl border p-4 shadow-sm ${style}`}
            style={{ width }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className={`text-2xl font-bold ${accent}`}>
                  {level.preposition}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {level.scope}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                уровень {index + 1} из {levels.length}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {level.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] text-slate-600 ring-1 ring-slate-200"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-3 space-y-2">
              {level.examples.map((example, exampleIndex) => (
                <ExampleRow
                  key={`${example.en}-${exampleIndex}`}
                  example={example}
                  compact
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ModalsBlock({ items }: { items: ModalCard[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((card) => (
        <div
          key={card.modal}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-bold text-indigo-700">
              {card.modal}
            </h4>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-medium text-slate-500">
              modal verb
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {card.use}
          </p>
          {card.note ? (
            <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-800 ring-1 ring-amber-100">
              <Lightbulb
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{card.note}</span>
            </div>
          ) : null}
          <div className="mt-3 space-y-2">
            {card.examples.map((example, index) => (
              <ExampleRow
                key={`${example.en}-${index}`}
                example={example}
                compact
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ConditionalsBlock({ items }: { items: ConditionalCard[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((card) => {
        const real = card.reality === "real";
        return (
          <div
            key={card.type}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                Type {card.type}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${
                  real
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                    : "bg-indigo-50 text-indigo-700 ring-indigo-100"
                }`}
              >
                {real ? "реально" : "нереально"}
              </span>
            </div>
            <div
              lang="en"
              className="mt-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-700"
            >
              {renderFormula(card.formula)}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {card.meaning}
            </p>
            <div className="mt-2">
              <ExampleRow example={card.example} compact />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function IrregularVerbsReference({
  groups,
}: {
  groups: IrregularGroup[];
}) {
  const [query, setQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState("all");
  const normalized = query.trim().toLowerCase();
  const totalVerbs = groups.reduce(
    (sum, group) => sum + group.verbs.length,
    0,
  );

  const visibleGroups = useMemo(
    () =>
      groups
        .filter(
          (group) =>
            groupFilter === "all" || group.id === groupFilter,
        )
        .map((group) => ({
          group,
          verbs: group.verbs.filter((verb) => {
            if (!normalized) return true;
            return `${verb.v1} ${verb.v2} ${verb.v3} ${verb.ru}`
              .toLowerCase()
              .includes(normalized);
          }),
        }))
        .filter(({ verbs }) => verbs.length > 0),
    [groups, groupFilter, normalized],
  );

  const matchCount = visibleGroups.reduce(
    (sum, entry) => sum + entry.verbs.length,
    0,
  );

  return (
    <div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10">
          <Search
            className="h-4 w-4 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="irregular-search" className="sr-only">
            Поиск неправильного глагола
          </label>
          <input
            id="irregular-search"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Найти глагол: go, went, идти…"
            autoComplete="off"
            spellCheck={false}
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Очистить поиск"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
          <FilterPill
            active={groupFilter === "all"}
            onClick={() => setGroupFilter("all")}
            label="Все"
          />
          {groups.map((group) => (
            <FilterPill
              key={group.id}
              active={groupFilter === group.id}
              onClick={() => setGroupFilter(group.id)}
              label={group.pattern}
            />
          ))}
        </div>

        <p className="mt-2 px-1 text-[11px] text-slate-400">
          Найдено: {matchCount} из {totalVerbs}
        </p>
      </div>

      {visibleGroups.length > 0 ? (
        <div className="mt-3 space-y-3">
          {visibleGroups.map(({ group, verbs }) => (
            <section
              key={group.id}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
            >
              <div className="border-b border-slate-100 bg-slate-50/70 px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                      {group.pattern}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {group.title}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {verbs.length} из {group.verbs.length}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {group.note}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  V1 — V2 — V3
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {verbs.map((verb) => (
                  <div
                    key={verb.v1}
                    className="flex items-center gap-3 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        lang="en"
                        className="text-sm leading-relaxed text-slate-800"
                      >
                        <span className="font-semibold">
                          {verb.v1}
                        </span>
                        <span className="mx-1.5 text-slate-300">—</span>
                        <span>{verb.v2}</span>
                        <span className="mx-1.5 text-slate-300">—</span>
                        <span>{verb.v3}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {verb.ru}
                      </p>
                    </div>
                    <AudioButton
                      text={`${verb.v1}, ${verb.v2}, ${verb.v3}`}
                      variant="ghost"
                      size="sm"
                      label={`Прослушать три формы: ${verb.v1}, ${verb.v2}, ${verb.v3}`}
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-5 text-center shadow-sm">
          <p className="text-sm text-slate-500">
            Ничего не найдено. Попробуйте другую форму или перевод.
          </p>
        </div>
      )}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
        active
          ? "border-indigo-200 bg-indigo-50 text-indigo-700"
          : "border-slate-200 bg-white text-slate-500 hover:border-indigo-200 hover:text-indigo-600"
      }`}
    >
      {label}
    </button>
  );
}

function QuickCheck({ questions }: { questions: GrammarQuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter(
    (question) => answers[question.id] === question.correct,
  ).length;
  const allAnswered = answeredCount === questions.length;

  const resetQuiz = () => {
    playClick();
    setAnswers({});
  };

  return (
    <section className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Target className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Проверь себя
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              {questions.length} вопросов по теме. Выберите ответ — обратная
              связь появится сразу.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              allAnswered && correctCount === questions.length
                ? "bg-emerald-100 text-emerald-700"
                : "bg-white text-slate-600 ring-1 ring-slate-200"
            }`}
          >
            Верно: {correctCount} из {questions.length}
          </span>
          {answeredCount > 0 ? (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-indigo-600"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Заново
            </button>
          ) : null}
        </div>
      </div>

      <ol className="mt-4 space-y-3">
        {questions.map((question, questionIndex) => {
          const chosen = answers[question.id];
          const answered = chosen !== undefined;
          const isCorrect = chosen === question.correct;
          const selectedOption =
            chosen === undefined
              ? null
              : question.options[chosen] ?? null;

          return (
            <li
              key={question.id}
              className="rounded-xl border border-slate-200/80 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Вопрос {questionIndex + 1}
                </p>
                {answered ? (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      isCorrect ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {isCorrect ? (
                      <Check
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <X
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    )}
                    {isCorrect ? "Верно" : "Ошибка"}
                  </span>
                ) : null}
              </div>

              <p
                lang="en"
                className="mt-1 text-sm font-medium leading-relaxed text-slate-800"
              >
                <QuizSentence
                  sentence={question.sentence}
                  filled={selectedOption ?? "____"}
                  answered={answered}
                  isCorrect={isCorrect}
                />
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {question.options.map((option, optionIndex) => {
                  let optionClass =
                    "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/60";
                  if (answered) {
                    if (optionIndex === question.correct) {
                      optionClass =
                        "border-emerald-200 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100";
                    } else if (optionIndex === chosen) {
                      optionClass =
                        "border-rose-200 bg-rose-50 text-rose-800 ring-1 ring-rose-100";
                    } else {
                      optionClass =
                        "border-slate-200 bg-white text-slate-400";
                    }
                  }
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() =>
                        setAnswers((current) => ({
                          ...current,
                          [question.id]: optionIndex,
                        }))
                      }
                      className={`rounded-xl border px-3 py-2 text-sm font-medium transition disabled:cursor-default ${optionClass}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {answered ? (
                <div
                  className={`mt-3 rounded-xl border px-3 py-2.5 ${
                    isCorrect
                      ? "border-emerald-100 bg-emerald-50/60"
                      : "border-rose-100 bg-rose-50/60"
                  }`}
                  aria-live="polite"
                >
                  <p
                    className={`text-xs font-semibold ${
                      isCorrect
                        ? "text-emerald-800"
                        : "text-rose-800"
                    }`}
                  >
                    {isCorrect
                      ? "Верно!"
                      : `Правильный ответ: ${
                          question.options[question.correct] ?? ""
                        }`}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {question.explanation}
                  </p>
                  <div className="mt-2">
                    <AudioButton
                      text={question.sentence.replace(
                        "___",
                        question.options[question.correct] ?? "",
                      )}
                      variant="soft"
                      size="sm"
                      withLabel
                      label="Прослушать правильное предложение"
                    />
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {allAnswered ? (
        <p className="mt-3 px-1 text-xs font-medium text-indigo-800">
          Все вопросы пройдены: {correctCount} из {questions.length}. Можно
          нажать «Заново» и повторить.
        </p>
      ) : null}
    </section>
  );
}

function QuizSentence({
  sentence,
  filled,
  answered,
  isCorrect,
}: {
  sentence: string;
  filled: string;
  answered: boolean;
  isCorrect: boolean;
}) {
  const parts = sentence.split("___");
  return (
    <>
      {parts[0]}
      <span
        className={`mx-1 inline-flex min-w-[3.5rem] justify-center rounded-md border-b-2 px-1 font-semibold ${
          answered
            ? isCorrect
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : "border-rose-300 bg-rose-50 text-rose-700"
            : "border-indigo-300 bg-indigo-50 text-indigo-600"
        }`}
      >
        {filled}
      </span>
      {parts[1] ?? ""}
    </>
  );
}
