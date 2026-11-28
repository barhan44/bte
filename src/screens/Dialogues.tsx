import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { DIALOGUES } from "../data";
import type { DialogueScenario } from "../types/domain";
import {
  playClick,
  playMiss,
  playWin,
  speakText,
} from "../services/soundService";
import { NpcAvatar } from "../components/NpcAvatar";
import { PixelIcon } from "../components/PixelIcons";
import { ScreenHeading } from "../components/ScreenHeading";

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

function avatarKindFor(scenarioId: string): "barista" | "officer" {
  return scenarioId === "coffee-london" ? "barista" : "officer";
}

export function Dialogues({ onGoHome }: DialoguesProps) {
  const [roleplay, setRoleplay] = useState<RoleplayState>(() =>
    makeInitialState(DIALOGUES[0]!),
  );
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);
  const conversationEndRef = useRef<HTMLDivElement>(null);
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
    const panel = conversationEndRef.current;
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
    <div className="screen dialogues-screen">
      <ScreenHeading
        kicker="Разговор · ролевая игра"
        title="Ролевые диалоги"
        description="Представьте себя в Лондоне и ответьте собеседнику свободной английской фразой. Точное совпадение не требуется."
        icon="dialogue"
        onHome={onGoHome}
      >
        <span className="heading-badge">
          <PixelIcon name="dialogue" size={12} />
          {DIALOGUES.length} сценария
        </span>
      </ScreenHeading>

      <div className="dialogue-layout">
        <aside className="scenario-rail">
          <fieldset className="win-group scenario-panel">
            <legend>Сценарии</legend>
            {DIALOGUES.map((item) => {
              const active = item.id === scenario.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={`scenario-button ${active ? "active" : ""}`}
                  onClick={() => chooseScenario(item)}
                  aria-pressed={active}
                >
                  <span className="scenario-icon" aria-hidden="true">
                    <PixelIcon
                      name={item.id === "coffee-london" ? "coffee" : "plane"}
                      size={24}
                    />
                  </span>
                  <span className="scenario-copy">
                    <span className="scenario-title">{item.title}</span>
                    <span className="scenario-description">
                      {item.description}
                    </span>
                    <span className="scenario-meta">
                      {Object.keys(item.nodes).length} реплик · 2 мин
                    </span>
                  </span>
                </button>
              );
            })}
          </fieldset>

          <fieldset className="win-group dialogue-help-panel">
            <legend>Как играть</legend>
            <p>
              Собеседник говорит по-английски. Введите любой подходящий ответ —
              валидатор понимает разные формулировки.
            </p>
            <div className="dialogue-tip">
              <PixelIcon name="eye" size={16} />
              <span>
                Включите перевод в шапке диалога, если нужна подсказка.
              </span>
            </div>
          </fieldset>

          <div className="contact-card">
            <NpcAvatar kind={avatarKind} size={76} />
            <div>
              <span className="contact-label">Собеседник</span>
              <strong>{currentNode?.speakerName ?? "NPC"}</strong>
              <span className="contact-status">
                <span className="online-dot" /> в диалоге
              </span>
            </div>
          </div>
        </aside>

        <section className="messenger-panel">
          <div className="chat-header">
            <NpcAvatar kind={avatarKind} size={54} />
            <div className="chat-header-copy">
              <strong>{currentNode?.speakerName ?? "Собеседник"}</strong>
              <span>{scenario.title}</span>
            </div>
            <div className="chat-header-meta">
              <span className="chat-step">
                Шаг {currentStep} / {nodeCount}
              </span>
              <button
                type="button"
                className={`app-button compact-button ${showHints ? "pressed" : ""}`}
                onClick={() => {
                  playClick();
                  setShowHints((current) => !current);
                }}
                aria-pressed={showHints}
              >
                <PixelIcon
                  name={showHints ? "eye-off" : "eye"}
                  size={14}
                />
                {showHints ? "Скрыть перевод" : "Показать перевод"}
              </button>
              <button
                type="button"
                className="app-button compact-button"
                onClick={restartScenario}
              >
                <PixelIcon name="refresh" size={14} />
                Заново
              </button>
            </div>
          </div>

          <div
            className="chat-transcript"
            ref={conversationEndRef}
            aria-live="polite"
            aria-label="История диалога"
          >
            <div className="chat-day-divider">
              <span>Сегодня · Лондон, Великобритания</span>
            </div>
            {roleplay.messages.map((message) =>
              message.role === "npc" ? (
                <div className="chat-row npc-row" key={message.id}>
                  <NpcAvatar
                    kind={avatarKind}
                    size={38}
                    className="bubble-avatar"
                  />
                  <div className="chat-bubble npc-bubble">
                    <div className="bubble-meta">
                      <span className="bubble-speaker">
                        {message.speakerName ?? currentNode?.speakerName}
                      </span>
                      <button
                        type="button"
                        className="inline-audio-button"
                        onClick={() => speakText(message.text)}
                        aria-label="Прослушать реплику на английском"
                        title="Прослушать"
                      >
                        <PixelIcon name="speaker" size={14} />
                      </button>
                    </div>
                    <p className="bubble-text">{message.text}</p>
                    {showHints && message.hint ? (
                      <p className="bubble-hint">
                        <span>Перевод:</span> {message.hint}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="chat-row user-row" key={message.id}>
                  <div className="chat-bubble user-bubble">
                    <div className="bubble-meta">
                      <span className="bubble-speaker">Вы</span>
                    </div>
                    <p className="bubble-text">{message.text}</p>
                  </div>
                </div>
              ),
            )}
            {roleplay.completed ? (
              <div className="dialogue-complete-card">
                <PixelIcon name="trophy" size={32} />
                <div>
                  <strong>Диалог завершён!</strong>
                  <p>
                    Вы справились с ролевой ситуацией. Повторите сценарий или
                    выберите другой.
                  </p>
                </div>
              </div>
            ) : null}
            <div />
          </div>

          {roleplay.completed ? (
            <div className="dialogue-complete-actions">
              <button
                type="button"
                className="app-button"
                onClick={restartScenario}
              >
                <PixelIcon name="refresh" size={14} />
                Начать заново
              </button>
              <button
                type="button"
                className="app-button default"
                onClick={onGoHome}
              >
                <PixelIcon name="arrow-left" size={12} />
                В главное меню
              </button>
            </div>
          ) : (
            <>
              {error ? (
                <div className="dialogue-error" role="alert">
                  <PixelIcon name="cross" size={16} />
                  <span>{error}</span>
                </div>
              ) : null}
              <form className="chat-input-bar" onSubmit={submitAnswer}>
                <label htmlFor="dialogue-answer" className="visually-hidden">
                  Ваш ответ на английском
                </label>
                <span className="prompt-symbol" aria-hidden="true">
                  &gt;
                </span>
                <input
                  id="dialogue-answer"
                  ref={inputRef}
                  type="text"
                  className="chat-input"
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
                />
                <button
                  type="submit"
                  className="app-button send-button"
                  disabled={answer.trim().length === 0}
                >
                  <PixelIcon name="send" size={16} />
                  <span>Отправить</span>
                </button>
              </form>
              <div className="chat-input-note">
                <PixelIcon name="keyboard" size={12} />
                Enter — отправить · регистр и знаки препинания не важны
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
