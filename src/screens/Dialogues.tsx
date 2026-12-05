import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  CircleX,
  Keyboard,
  Languages,
  MessageCircle,
  RotateCcw,
  SendHorizontal,
} from "lucide-react";
import { DIALOGUES } from "../data";
import type { DialogueScenario } from "../types/domain";
import { playClick, playMiss, playWin } from "../services/soundService";
import { AudioButton } from "../components/AudioButton";
import { NpcAvatar, type NpcKind } from "../components/NpcAvatar";
import { PageHeader } from "../components/PageHeader";

interface DialoguesProps {
  onGoHome: () => void;
}

interface ChatMessage {
  id: string;
  role: "npc" | "user";
  text: string;
  hint?: string;
  speakerName?: string;
}

interface RoleplayState {
  scenarioId: string;
  nodeId: string;
  messages: ChatMessage[];
  completed: boolean;
}

let messageSequence = 0;

function nextMessageId(prefix: string): string {
  messageSequence += 1;
  return `${prefix}-${Date.now()}-${messageSequence}`;
}

function makeInitialState(scenario: DialogueScenario): RoleplayState {
  const startNode = scenario.nodes[scenario.startNodeId];
  return {
    scenarioId: scenario.id,
    nodeId: scenario.startNodeId,
    messages: startNode
      ? [
          {
            id: nextMessageId("npc"),
            role: "npc",
            text: startNode.npcTextEn,
            hint: startNode.npcTextRuHint,
            speakerName: startNode.speakerName,
          },
        ]
      : [],
    completed: false,
  };
}

function matchesPatterns(response: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    try {
      return new RegExp(pattern, "i").test(response);
    } catch {
      return false;
    }
  });
}

function avatarKindFor(scenarioId: string): NpcKind {
  return scenarioId === "coffee-london" ? "barista" : "officer";
}

export function Dialogues({ onGoHome }: DialoguesProps) {
  const [roleplay, setRoleplay] = useState<RoleplayState>(() =>
    makeInitialState(DIALOGUES[0]!),
  );
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scenario =
    DIALOGUES.find((item) => item.id === roleplay.scenarioId) ??
    DIALOGUES[0]!;
  const currentNode = scenario.nodes[roleplay.nodeId];
  const avatarKind = avatarKindFor(scenario.id);
  const nodeCount = Object.keys(scenario.nodes).length;
  const npcMessageCount = roleplay.messages.filter(
    (message) => message.role === "npc",
  ).length;
  const currentStep = Math.min(nodeCount, npcMessageCount);

  useEffect(() => {
    const panel = transcriptRef.current;
    if (!panel) return;
    panel.scrollTop = panel.scrollHeight;
  }, [roleplay.messages, showHints, roleplay.completed]);

  const chooseScenario = (nextScenario: DialogueScenario) => {
    if (nextScenario.id === roleplay.scenarioId) return;
    playClick();
    setRoleplay(makeInitialState(nextScenario));
    setAnswer("");
    setError(null);
    setShowHints(false);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const restartScenario = () => {
    playClick();
    setRoleplay(makeInitialState(scenario));
    setAnswer("");
    setError(null);
    setShowHints(false);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const submitAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentNode || roleplay.completed) return;
    const response = answer.trim();
    if (!response) {
      setError("Введите ответ на английском языке.");
      return;
    }

    if (!matchesPatterns(response, currentNode.expectedPatterns)) {
      playMiss();
      setError(currentNode.fallbackHint);
      inputRef.current?.focus();
      return;
    }

    playClick();
    const userMessage: ChatMessage = {
      id: nextMessageId("user"),
      role: "user",
      text: response,
    };
    setError(null);
    setAnswer("");

    const nextNode = currentNode.nextNodeId
      ? scenario.nodes[currentNode.nextNodeId]
      : undefined;

    if (!nextNode) {
      setRoleplay((current) => ({
        ...current,
        messages: [...current.messages, userMessage],
        completed: true,
      }));
      playWin();
      return;
    }

    const npcMessage: ChatMessage = {
      id: nextMessageId("npc"),
      role: "npc",
      text: nextNode.npcTextEn,
      hint: nextNode.npcTextRuHint,
      speakerName: nextNode.speakerName,
    };

    setRoleplay((current) => ({
      ...current,
      nodeId: nextNode.id,
      messages: [...current.messages, userMessage, npcMessage],
    }));
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        icon={MessageCircle}
        kicker="Разговор · ролевая практика"
        title="Ролевые диалоги"
        description="Представьте себя в Лондоне и ответьте собеседнику свободной английской фразой. Точное совпадение не требуется."
        onBack={onGoHome}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
          Свободные ответы
        </span>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[292px_minmax(0,1fr)] lg:items-start">
        <aside className="space-y-3 lg:sticky lg:top-20">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm">
            <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Сценарии
            </p>
            <div className="space-y-1">
              {DIALOGUES.map((item) => {
                const active = item.id === scenario.id;
                const kind = avatarKindFor(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => chooseScenario(item)}
                    aria-pressed={active}
                    className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                      active
                        ? "bg-indigo-50/80 ring-1 ring-indigo-100"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <NpcAvatar kind={kind} className="h-9 w-9" />
                    <span className="min-w-0">
                      <span
                        className={`block truncate text-sm font-semibold ${
                          active ? "text-indigo-900" : "text-slate-800"
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-0.5 hidden text-xs leading-relaxed text-slate-500 sm:block">
                        {item.description}
                      </span>
                      <span className="mt-1 block text-[11px] text-slate-400">
                        {Object.keys(item.nodes).length} реплик · 2 мин
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 lg:block">
            <p className="flex items-center gap-2 text-sm font-semibold text-indigo-900">
              <Languages className="h-4 w-4" aria-hidden="true" />
              Как играть
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Собеседник говорит по-английски. Введите любой подходящий ответ —
              валидатор понимает разные формулировки.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Нужна подсказка? Включите перевод в шапке чата. Динамик рядом с
              репликой озвучит её.
            </p>
          </div>
        </aside>

        <section className="flex h-[600px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm sm:h-[640px]">
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
            <NpcAvatar kind={avatarKind} className="h-10 w-10" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-slate-900">
                  {currentNode?.speakerName ?? "Собеседник"}
                </h2>
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
              </div>
              <p className="truncate text-xs text-slate-500">
                {scenario.title} · шаг {currentStep}/{nodeCount}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowHints((current) => !current);
                }}
                aria-pressed={showHints}
                aria-label={
                  showHints ? "Скрыть перевод" : "Показать перевод"
                }
                title={showHints ? "Скрыть перевод" : "Показать перевод"}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium transition ${
                  showHints
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Languages className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {showHints ? "Скрыть перевод" : "Перевод"}
                </span>
              </button>
              <button
                type="button"
                onClick={restartScenario}
                aria-label="Начать сценарий заново"
                title="Начать сценарий заново"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={transcriptRef}
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 px-4 py-5 sm:px-5"
            aria-live="polite"
            aria-label="История диалога"
          >
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Сегодня · Лондон
              </span>
              <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
            </div>

            {roleplay.messages.map((message) =>
              message.role === "npc" ? (
                <div
                  className="flex animate-bubble-in items-end gap-2"
                  key={message.id}
                >
                  <NpcAvatar kind={avatarKind} className="mb-0.5 h-7 w-7" />
                  <div className="max-w-[85%]">
                    <div className="rounded-2xl rounded-bl-md border border-slate-200/80 bg-white px-4 py-3 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] font-medium text-slate-400">
                          {message.speakerName ??
                            currentNode?.speakerName ??
                            "Собеседник"}
                        </span>
                        <AudioButton
                          text={message.text}
                          variant="ghost"
                          size="sm"
                          label="Прослушать реплику на английском"
                        />
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-800">
                        {message.text}
                      </p>
                      {showHints && message.hint ? (
                        <p className="mt-2 border-t border-slate-100 pt-2 text-xs leading-relaxed text-slate-500">
                          {message.hint}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="flex animate-bubble-in justify-end"
                  key={message.id}
                >
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-indigo-600 px-4 py-3 text-white shadow-sm">
                    <p className="text-sm leading-relaxed">{message.text}</p>
                  </div>
                </div>
              ),
            )}

            {roleplay.completed ? (
              <div className="flex animate-card-in items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-emerald-900">
                    Диалог завершён!
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-emerald-800/80">
                    Вы справились с ролевой ситуацией. Повторите сценарий или
                    выберите другой.
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          {roleplay.completed ? (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 p-3 sm:p-4">
              <p className="mr-auto text-xs text-slate-500">
                Сценарий пройден
              </p>
              <button
                type="button"
                onClick={restartScenario}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Начать заново
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
              >
                В обзор
              </button>
            </div>
          ) : (
            <div className="border-t border-slate-100">
              {error ? (
                <div
                  className="mx-3 mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 sm:mx-4"
                  role="alert"
                >
                  <CircleX
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              ) : null}

              <form onSubmit={submitAnswer} className="p-3 sm:p-4">
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-1.5 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10">
                  <label htmlFor="dialogue-answer" className="sr-only">
                    Ваш ответ на английском
                  </label>
                  <input
                    id="dialogue-answer"
                    ref={inputRef}
                    type="text"
                    value={answer}
                    onChange={(event) => {
                      setAnswer(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Введите ответ по-английски…"
                    lang="en"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={220}
                    className="h-9 min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={answer.trim().length === 0}
                    aria-label="Отправить ответ"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 active:scale-95 disabled:bg-slate-200 disabled:text-slate-400"
                  >
                    <SendHorizontal
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  </button>
                </div>
                <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-slate-400">
                  <Keyboard className="h-3 w-3" aria-hidden="true" />
                  Enter — отправить · регистр и знаки препинания не важны
                </p>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
