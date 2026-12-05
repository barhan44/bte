export interface GrammarExample {
  en: string;
  ru: string;
}

export type GrammarIconName =
  | "clock"
  | "articles"
  | "location"
  | "modals"
  | "conditions"
  | "verbs";

export type TenseTime = "Present" | "Past" | "Future";
export type TenseAspect =
  | "Simple"
  | "Continuous"
  | "Perfect"
  | "Perfect Continuous";

export interface TenseFormula {
  time: TenseTime;
  aspect: TenseAspect;
  name: string;
  positive: string;
  negative: string;
  question: string;
  markers: string[];
  note: string;
  example: GrammarExample;
}

export interface ConditionalCard {
  type: "0" | "1" | "2" | "3";
  formula: string;
  meaning: string;
  reality: "real" | "unreal";
  example: GrammarExample;
}

export interface IrregularVerb {
  v1: string;
  v2: string;
  v3: string;
  ru: string;
}

export interface IrregularGroup {
  id: string;
  pattern: string;
  title: string;
  note: string;
  verbs: IrregularVerb[];
}

export interface DecisionBranch {
  label: string;
  result?: string;
  note?: string;
  children?: DecisionNode;
}

export interface DecisionNode {
  question: string;
  branches: DecisionBranch[];
}

export interface GrammarRule {
  title: string;
  text: string;
  examples?: GrammarExample[];
}

export interface PyramidLevel {
  preposition: string;
  scope: string;
  items: string[];
  examples: GrammarExample[];
}

export interface ModalCard {
  modal: string;
  use: string;
  note?: string;
  examples: GrammarExample[];
}

export interface GrammarQuizQuestion {
  id: string;
  sentence: string;
  options: string[];
  correct: number;
  explanation: string;
}

export type GrammarBlock =
  | { kind: "text"; text: string }
  | { kind: "examples"; items: GrammarExample[] }
  | { kind: "tenses"; items: TenseFormula[] }
  | { kind: "tree"; root: DecisionNode }
  | { kind: "rules"; items: GrammarRule[] }
  | { kind: "pyramid"; levels: PyramidLevel[] }
  | { kind: "modals"; items: ModalCard[] }
  | { kind: "conditionals"; items: ConditionalCard[] }
  | { kind: "irregular"; groups: IrregularGroup[] };

export interface GrammarSection {
  title: string;
  description?: string;
  blocks: GrammarBlock[];
}

export interface GrammarTopic {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: GrammarIconName;
  sections: GrammarSection[];
  quiz: GrammarQuizQuestion[];
}

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: "tenses",
    title: "Времена английского языка",
    shortTitle: "Времена",
    description:
      "Present, Past и Future в четырёх аспектах: факт, процесс, результат и длительность.",
    icon: "clock",
    sections: [
      {
        title: "Как устроена система",
        blocks: [
          {
            kind: "text",
            text: "В английском время складывается из двух измерений: когда происходит действие (Present, Past, Future) и как мы на него смотрим (Simple, Continuous, Perfect, Perfect Continuous).",
          },
          {
            kind: "text",
            text: "Simple — факт или привычка. Continuous — процесс в конкретный момент. Perfect — результат к моменту. Perfect Continuous — длительность до момента. Сначала выберите смысл, затем формулу.",
          },
        ],
      },
      {
        title: "Карта времён",
        description:
          "Слева направо — время, сверху вниз — аспект. Синие глаголы в формулах — вспомогательные; янтарные метки подсказывают время.",
        blocks: [
          {
            kind: "tenses",
            items: [
              {
                time: "Present",
                aspect: "Simple",
                name: "Present Simple",
                positive: "S + V1 / V-s",
                negative: "S + do/does not + V1",
                question: "Do/Does + S + V1?",
                markers: ["usually", "often", "every day"],
                note: "Факты, привычки и расписания.",
                example: {
                  en: "She usually walks to work.",
                  ru: "Она обычно ходит на работу пешком.",
                },
              },
              {
                time: "Present",
                aspect: "Continuous",
                name: "Present Continuous",
                positive: "S + am/is/are + V-ing",
                negative: "S + am/is/are not + V-ing",
                question: "Am/Is/Are + S + V-ing?",
                markers: ["now", "right now", "at the moment"],
                note: "Процесс сейчас или временная ситуация.",
                example: {
                  en: "I am reading a book now.",
                  ru: "Сейчас я читаю книгу.",
                },
              },
              {
                time: "Present",
                aspect: "Perfect",
                name: "Present Perfect",
                positive: "S + have/has + V3",
                negative: "S + have/has not + V3",
                question: "Have/Has + S + V3?",
                markers: ["already", "just", "yet", "since/for"],
                note: "Результат к настоящему моменту; точное время не важно.",
                example: {
                  en: "We have already finished the report.",
                  ru: "Мы уже закончили отчёт.",
                },
              },
              {
                time: "Present",
                aspect: "Perfect Continuous",
                name: "Present Perfect Continuous",
                positive: "S + have/has been + V-ing",
                negative: "S + have/has not been + V-ing",
                question: "Have/Has + S + been + V-ing?",
                markers: ["since/for", "all day"],
                note: "Длительность до настоящего момента.",
                example: {
                  en: "She has been working here for five years.",
                  ru: "Она работает здесь уже пять лет.",
                },
              },
              {
                time: "Past",
                aspect: "Simple",
                name: "Past Simple",
                positive: "S + V2",
                negative: "S + did not + V1",
                question: "Did + S + V1?",
                markers: ["yesterday", "last week", "two years ago"],
                note: "Завершённое действие в прошлом.",
                example: {
                  en: "They visited London last year.",
                  ru: "В прошлом году они посетили Лондон.",
                },
              },
              {
                time: "Past",
                aspect: "Continuous",
                name: "Past Continuous",
                positive: "S + was/were + V-ing",
                negative: "S + was/were not + V-ing",
                question: "Was/Were + S + V-ing?",
                markers: ["at 5 pm yesterday", "while"],
                note: "Процесс в конкретный момент прошлого.",
                example: {
                  en: "I was cooking when you called.",
                  ru: "Я готовил, когда ты позвонил.",
                },
              },
              {
                time: "Past",
                aspect: "Perfect",
                name: "Past Perfect",
                positive: "S + had + V3",
                negative: "S + had not + V3",
                question: "Had + S + V3?",
                markers: ["before", "by the time", "already"],
                note: "Действие завершилось раньше другого прошлого.",
                example: {
                  en: "The train had left before we arrived.",
                  ru: "Поезд ушёл до того, как мы прибыли.",
                },
              },
              {
                time: "Past",
                aspect: "Perfect Continuous",
                name: "Past Perfect Continuous",
                positive: "S + had been + V-ing",
                negative: "S + had not been + V-ing",
                question: "Had + S + been + V-ing?",
                markers: ["for", "since", "all morning"],
                note: "Длительность до определённого момента в прошлом.",
                example: {
                  en: "He had been waiting for an hour.",
                  ru: "Он ждал уже час.",
                },
              },
              {
                time: "Future",
                aspect: "Simple",
                name: "Future Simple",
                positive: "S + will + V1",
                negative: "S + will not + V1",
                question: "Will + S + V1?",
                markers: ["tomorrow", "next week", "soon"],
                note: "Решение, предсказание или обещание.",
                example: {
                  en: "We will call you tomorrow.",
                  ru: "Мы позвоним тебе завтра.",
                },
              },
              {
                time: "Future",
                aspect: "Continuous",
                name: "Future Continuous",
                positive: "S + will be + V-ing",
                negative: "S + will not be + V-ing",
                question: "Will + S + be + V-ing?",
                markers: ["at 6 pm tomorrow", "this time next week"],
                note: "Процесс в конкретный момент будущего.",
                example: {
                  en: "I will be working at nine.",
                  ru: "В девять я буду работать.",
                },
              },
              {
                time: "Future",
                aspect: "Perfect",
                name: "Future Perfect",
                positive: "S + will have + V3",
                negative: "S + will not have + V3",
                question: "Will + S + have + V3?",
                markers: ["by", "by the time"],
                note: "Действие завершится к моменту в будущем.",
                example: {
                  en: "She will have finished by noon.",
                  ru: "К полудню она уже закончит.",
                },
              },
              {
                time: "Future",
                aspect: "Perfect Continuous",
                name: "Future Perfect Continuous",
                positive: "S + will have been + V-ing",
                negative: "S + will not have been + V-ing",
                question: "Will + S + have been + V-ing?",
                markers: ["for", "by ... for"],
                note: "Длительность к моменту в будущем.",
                example: {
                  en: "By May, I will have been learning English for three years.",
                  ru: "К маю я буду учить английский уже три года.",
                },
              },
            ],
          },
        ],
      },
      {
        title: "Быстрый выбор по маркеру",
        description:
          "Маркер — подсказка, а не жёсткое правило. Всегда проверяйте смысл предложения.",
        blocks: [
          {
            kind: "rules",
            items: [
              {
                title: "usually, often, every day",
                text: "Регулярное действие или факт → Present Simple.",
                examples: [
                  {
                    en: "I usually drink tea in the morning.",
                    ru: "Обычно я пью чай по утрам.",
                  },
                  {
                    en: "He works from home every Friday.",
                    ru: "Он работает из дома каждую пятницу.",
                  },
                ],
              },
              {
                title: "now, at the moment",
                text: "Процесс прямо сейчас → Present Continuous.",
                examples: [
                  {
                    en: "She is working at the moment.",
                    ru: "Сейчас она работает.",
                  },
                ],
              },
              {
                title: "already, just, yet",
                text: "Результат к настоящему → Present Perfect.",
                examples: [
                  {
                    en: "We have already eaten.",
                    ru: "Мы уже поели.",
                  },
                  {
                    en: "He has just arrived.",
                    ru: "Он только что пришёл.",
                  },
                ],
              },
              {
                title: "yesterday, last week, ago",
                text: "Завершённое прошлое → Past Simple.",
                examples: [
                  {
                    en: "They left yesterday.",
                    ru: "Они уехали вчера.",
                  },
                  {
                    en: "I saw her two days ago.",
                    ru: "Я видел её два дня назад.",
                  },
                ],
              },
              {
                title: "since / for",
                text: "since — точка отсчёта, for — длительность. Выбирайте Perfect или Perfect Continuous по смыслу.",
                examples: [
                  {
                    en: "I have lived here since 2019.",
                    ru: "Я живу здесь с 2019 года.",
                  },
                  {
                    en: "She has been studying for two hours.",
                    ru: "Она занимается уже два часа.",
                  },
                ],
              },
              {
                title: "by the time, before",
                text: "Одно действие произошло раньше другого → Past Perfect; к будущему моменту → Future Perfect.",
                examples: [
                  {
                    en: "The train had left before we arrived.",
                    ru: "Поезд ушёл до того, как мы прибыли.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: "tenses-1",
        sentence: "She ___ to work by bus every day.",
        options: ["go", "goes", "is going"],
        correct: 1,
        explanation:
          "Present Simple: с he/she/it добавляем -s. Регулярное действие.",
      },
      {
        id: "tenses-2",
        sentence: "Look! The children ___ in the garden.",
        options: ["play", "are playing", "played"],
        correct: 1,
        explanation:
          "Действие происходит прямо сейчас → Present Continuous: are playing.",
      },
      {
        id: "tenses-3",
        sentence: "I ___ already finished my homework.",
        options: ["have", "has", "had"],
        correct: 0,
        explanation:
          "Present Perfect с I: have + V3. Слово already подчёркивает результат.",
      },
      {
        id: "tenses-4",
        sentence: "We ___ dinner when the phone rang.",
        options: ["had", "were having", "have had"],
        correct: 1,
        explanation:
          "Длительный процесс в прошлом был прерван → Past Continuous: were having.",
      },
      {
        id: "tenses-5",
        sentence: "By next June, she ___ here for five years.",
        options: ["will work", "will be working", "will have been working"],
        correct: 2,
        explanation:
          "Длительность к будущему моменту → Future Perfect Continuous: will have been working.",
      },
    ],
  },
  {
    id: "articles",
    title: "Артикли: a / an, the, нулевой",
    shortTitle: "Артикли",
    description:
      "Дерево решений для a/an, the и нулевого артикля, плюс географические названия, еда и уникальные объекты.",
    icon: "articles",
    sections: [
      {
        title: "Дерево решений",
        description:
          "Начните с исчисляемости и единственного числа, затем спросите, знает ли собеседник, о каком предмете речь.",
        blocks: [
          {
            kind: "tree",
            root: {
              question:
                "Существительное исчисляемое и стоит в единственном числе?",
              branches: [
                {
                  label: "Да",
                  children: {
                    question:
                      "Собеседник знает, о каком именно предмете речь?",
                    branches: [
                      {
                        label: "Да",
                        result: "the",
                        note: "Уже упоминали, предмет единственный в контексте или есть уточнение.",
                      },
                      {
                        label: "Нет",
                        result: "a / an",
                        note: "Впервые упоминаем. a — перед согласным звуком, an — перед гласным звуком.",
                      },
                    ],
                  },
                },
                {
                  label: "Нет: множественное или неисчисляемое",
                  children: {
                    question:
                      "Речь о конкретной группе или конкретном веществе?",
                    branches: [
                      {
                        label: "Да",
                        result: "the",
                        note: "Конкретная группа или вещество, известное собеседнику.",
                      },
                      {
                        label: "Нет",
                        result: "нулевой артикль",
                        note: "Говорим о вещах, явлениях или веществах вообще.",
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
      {
        title: "Три артикля",
        blocks: [
          {
            kind: "rules",
            items: [
              {
                title: "a / an — один любой",
                text: "Только с исчисляемым существительным в единственном числе, когда предмет упоминается впервые или не уточняется. Выбор зависит от первого звука: a book, an apple, a university, an hour.",
                examples: [
                  {
                    en: "I saw a dog in the park.",
                    ru: "Я увидел собаку в парке.",
                  },
                  {
                    en: "She is an engineer.",
                    ru: "Она инженер.",
                  },
                  {
                    en: "It took an hour.",
                    ru: "Это заняло час.",
                  },
                  {
                    en: "He is a university student.",
                    ru: "Он студент университета.",
                  },
                ],
              },
              {
                title: "the — конкретный",
                text: "Когда собеседник понимает, о каком именно предмете речь: уже упоминали, предмет единственный в контексте, есть уточнение, превосходная степень или порядковый номер.",
                examples: [
                  {
                    en: "The book on the table is mine.",
                    ru: "Книга на столе — моя.",
                  },
                  {
                    en: "The sun rises in the east.",
                    ru: "Солнце встаёт на востоке.",
                  },
                  {
                    en: "This is the best café in town.",
                    ru: "Это лучшее кафе в городе.",
                  },
                ],
              },
              {
                title: "нулевой артикль",
                text: "Обобщения с множественным числом и неисчисляемыми, большинство имён собственных, языки, дни недели, месяцы и приёмы пищи в общем смысле.",
                examples: [
                  {
                    en: "Books are useful.",
                    ru: "Книги полезны.",
                  },
                  {
                    en: "Water is essential for life.",
                    ru: "Вода необходима для жизни.",
                  },
                  {
                    en: "I have breakfast at seven.",
                    ru: "Я завтракаю в семь.",
                  },
                  {
                    en: "She speaks French.",
                    ru: "Она говорит по-французски.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Особые случаи",
        blocks: [
          {
            kind: "rules",
            items: [
              {
                title: "Географические названия",
                text: "С большинством стран, городов и континентов артикля нет. the нужен с реками, морями, океанами, группами островов и горными цепями, а также с the USA, the UK, the Netherlands.",
                examples: [
                  {
                    en: "We visited the Netherlands last spring.",
                    ru: "Прошлой весной мы посетили Нидерланды.",
                  },
                  {
                    en: "The Thames flows through London.",
                    ru: "Темза протекает через Лондон.",
                  },
                  {
                    en: "She lives in Canada.",
                    ru: "Она живёт в Канаде.",
                  },
                  {
                    en: "The Alps are beautiful in summer.",
                    ru: "Альпы прекрасны летом.",
                  },
                ],
              },
              {
                title: "Приёмы пищи",
                text: "Обычно breakfast, lunch и dinner идут без артикля. the — если речь о конкретном приёме пищи; a/an — если есть описание или прилагательное.",
                examples: [
                  {
                    en: "We had breakfast at eight.",
                    ru: "Мы позавтракали в восемь.",
                  },
                  {
                    en: "The dinner we had was delicious.",
                    ru: "Ужин, который у нас был, оказался вкусным.",
                  },
                  {
                    en: "Let us have a quick lunch.",
                    ru: "Давай быстро пообедаем.",
                  },
                ],
              },
              {
                title: "Уникальные объекты",
                text: "С предметами, единственными в своём роде, обычно используется the: the sun, the moon, the sky, the world, the Internet.",
                examples: [
                  {
                    en: "The sun is bright today.",
                    ru: "Сегодня солнце яркое.",
                  },
                  {
                    en: "I found the answer on the Internet.",
                    ru: "Я нашёл ответ в интернете.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: "articles-1",
        sentence: "I need ___ new phone.",
        options: ["a", "the", "—"],
        correct: 0,
        explanation:
          "Исчисляемое единственное число, упоминаем впервые → a new phone.",
      },
      {
        id: "articles-2",
        sentence: "___ moon looks beautiful tonight.",
        options: ["A", "The", "—"],
        correct: 1,
        explanation:
          "Луна единственная в своём роде → the moon.",
      },
      {
        id: "articles-3",
        sentence: "She usually has ___ breakfast at home.",
        options: ["a", "the", "—"],
        correct: 2,
        explanation:
          "Приём пищи в общем смысле идёт без артикля: have breakfast.",
      },
      {
        id: "articles-4",
        sentence: "We visited ___ Netherlands last year.",
        options: ["a", "the", "—"],
        correct: 1,
        explanation:
          "С официальными названиями стран во множественном числе используется the: the Netherlands.",
      },
      {
        id: "articles-5",
        sentence: "___ books on the table belong to me.",
        options: ["A", "The", "—"],
        correct: 1,
        explanation:
          "Конкретная группа книг, уточнённая on the table → the books.",
      },
    ],
  },
  {
    id: "prepositions",
    title: "Предлоги времени и места: in, on, at",
    shortTitle: "Предлоги",
    description:
      "Пирамида от широкого охвата к конкретной точке: in → on → at.",
    icon: "location",
    sections: [
      {
        title: "Пирамида in → on → at",
        description:
          "Чем точнее момент или место, тем меньше предлог. Сначала спросите: это большой период, день или конкретная точка?",
        blocks: [
          {
            kind: "pyramid",
            levels: [
              {
                preposition: "in",
                scope: "Широкий охват",
                items: [
                  "years: in 2024",
                  "months: in July",
                  "seasons: in winter",
                  "countries and cities: in Italy, in London",
                  "large spaces: in the park",
                ],
                examples: [
                  {
                    en: "We moved here in 2020.",
                    ru: "Мы переехали сюда в 2020 году.",
                  },
                  {
                    en: "The festival is in July.",
                    ru: "Фестиваль проходит в июле.",
                  },
                  {
                    en: "She lives in London.",
                    ru: "Она живёт в Лондоне.",
                  },
                ],
              },
              {
                preposition: "on",
                scope: "Средний уровень",
                items: [
                  "days: on Monday",
                  "dates: on 5 May",
                  "streets: on Baker Street",
                  "surfaces: on the table",
                ],
                examples: [
                  {
                    en: "The meeting is on Monday.",
                    ru: "Встреча в понедельник.",
                  },
                  {
                    en: "We live on Baker Street.",
                    ru: "Мы живём на Бейкер-стрит.",
                  },
                  {
                    en: "The keys are on the table.",
                    ru: "Ключи на столе.",
                  },
                ],
              },
              {
                preposition: "at",
                scope: "Конкретная точка",
                items: [
                  "exact time: at 7 pm",
                  "specific point: at the bus stop",
                  "address point: at the door",
                  "fixed places: at home, at work",
                ],
                examples: [
                  {
                    en: "The film starts at seven.",
                    ru: "Фильм начинается в семь.",
                  },
                  {
                    en: "Wait at the bus stop.",
                    ru: "Подожди на автобусной остановке.",
                  },
                  {
                    en: "She is at home.",
                    ru: "Она дома.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Частые сочетания",
        blocks: [
          {
            kind: "rules",
            items: [
              {
                title: "in the morning, on Monday morning, at night",
                text: "Часть суток обычно с in, но конкретный день — с on. Ночь — исключение с at.",
                examples: [
                  {
                    en: "I read in the morning.",
                    ru: "Я читаю по утрам.",
                  },
                  {
                    en: "We meet on Monday morning.",
                    ru: "Мы встречаемся в понедельник утром.",
                  },
                  {
                    en: "The city is quiet at night.",
                    ru: "Город тихий ночью.",
                  },
                ],
              },
              {
                title: "Транспорт",
                text: "in a car, in a taxi — внутри небольшого транспорта. on a bus, on a train, on a plane — на большом транспорте. on foot — пешком.",
                examples: [
                  {
                    en: "I go to work on foot.",
                    ru: "Я хожу на работу пешком.",
                  },
                  {
                    en: "We travelled on a train.",
                    ru: "Мы ехали на поезде.",
                  },
                  {
                    en: "She waited in a taxi.",
                    ru: "Она ждала в такси.",
                  },
                ],
              },
              {
                title: "at home, at work, at school",
                text: "Устойчивые точки без артикля. Если речь о здании или пространстве, может понадобиться in: in the building, in the park.",
                examples: [
                  {
                    en: "My father is at work.",
                    ru: "Мой отец на работе.",
                  },
                  {
                    en: "The children are at school.",
                    ru: "Дети в школе.",
                  },
                  {
                    en: "We walked in the park.",
                    ru: "Мы гуляли в парке.",
                  },
                ],
              },
              {
                title: "on the wall, in the box",
                text: "on — на поверхности; in — внутри объёма или контейнера.",
                examples: [
                  {
                    en: "There is a picture on the wall.",
                    ru: "На стене висит картина.",
                  },
                  {
                    en: "The keys are in the box.",
                    ru: "Ключи в коробке.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: "prepositions-1",
        sentence: "The train leaves ___ 9 am.",
        options: ["in", "on", "at"],
        correct: 2,
        explanation:
          "Точное время → at: at 9 am.",
      },
      {
        id: "prepositions-2",
        sentence: "My birthday is ___ May.",
        options: ["in", "on", "at"],
        correct: 0,
        explanation:
          "Месяц — широкий период → in May.",
      },
      {
        id: "prepositions-3",
        sentence: "We have a lesson ___ Monday.",
        options: ["in", "on", "at"],
        correct: 1,
        explanation:
          "День недели → on Monday.",
      },
      {
        id: "prepositions-4",
        sentence: "She lives ___ Madrid.",
        options: ["in", "on", "at"],
        correct: 0,
        explanation:
          "Город → in Madrid.",
      },
      {
        id: "prepositions-5",
        sentence: "I usually travel to work ___ bus.",
        options: ["in", "on", "at"],
        correct: 1,
        explanation:
          "Большой транспорт → on a bus. С такси было бы in a taxi.",
      },
    ],
  },
  {
    id: "modals",
    title: "Модальные глаголы",
    shortTitle: "Модальные",
    description:
      "can, could, must, have to, should, may и might — возможность, обязанность, совет и вероятность.",
    icon: "modals",
    sections: [
      {
        title: "Кто что выражает",
        blocks: [
          {
            kind: "modals",
            items: [
              {
                modal: "can",
                use: "Умение, возможность, неформальное разрешение в настоящем.",
                note: "Отрицание cannot / can't; вопрос Can you...?",
                examples: [
                  {
                    en: "She can swim very well.",
                    ru: "Она очень хорошо плавает.",
                  },
                  {
                    en: "Can I open the window?",
                    ru: "Можно мне открыть окно?",
                  },
                ],
              },
              {
                modal: "could",
                use: "Прошлое умение, вежливая просьба, малая вероятность.",
                note: "Для вежливости звучит мягче, чем can.",
                examples: [
                  {
                    en: "He could read at five.",
                    ru: "Он умел читать в пять лет.",
                  },
                  {
                    en: "Could you help me, please?",
                    ru: "Не могли бы вы мне помочь?",
                  },
                ],
              },
              {
                modal: "must",
                use: "Сильная личная обязанность, правило или уверенный вывод.",
                note: "Внешнее правило из инструкции чаще передаётся через have to.",
                examples: [
                  {
                    en: "I must finish this today.",
                    ru: "Я должен закончить это сегодня.",
                  },
                  {
                    en: "You must be exhausted.",
                    ru: "Должно быть, ты очень устал.",
                  },
                ],
              },
              {
                modal: "have to",
                use: "Вынужденная необходимость из-за обстоятельств или внешних правил.",
                note: "Изменяется по временам: has to, had to, will have to.",
                examples: [
                  {
                    en: "I have to wear a uniform at work.",
                    ru: "На работе я обязан носить форму.",
                  },
                  {
                    en: "She has to get up early.",
                    ru: "Ей приходится рано вставать.",
                  },
                ],
              },
              {
                modal: "should",
                use: "Совет и рекомендация; не приказ.",
                note: "Отрицание shouldn't — так делать не стоит.",
                examples: [
                  {
                    en: "You should see a doctor.",
                    ru: "Тебе следует обратиться к врачу.",
                  },
                  {
                    en: "We should leave early.",
                    ru: "Нам стоит уйти пораньше.",
                  },
                ],
              },
              {
                modal: "may",
                use: "Формальное разрешение или вероятность.",
                note: "May I...? — вежливее, чем Can I...?",
                examples: [
                  {
                    en: "May I come in?",
                    ru: "Можно войти?",
                  },
                  {
                    en: "It may rain later.",
                    ru: "Позже может пойти дождь.",
                  },
                ],
              },
              {
                modal: "might",
                use: "Меньшая вероятность, чем may; мягкое предположение.",
                note: "Часто используется, когда нет уверенности.",
                examples: [
                  {
                    en: "She might be at home.",
                    ru: "Возможно, она дома.",
                  },
                  {
                    en: "I might go to the concert.",
                    ru: "Я, возможно, пойду на концерт.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Тонкости",
        blocks: [
          {
            kind: "rules",
            items: [
              {
                title: "must vs have to",
                text: "must — внутреннее «я считаю нужным». have to — внешнее требование, правило или обстоятельство.",
                examples: [
                  {
                    en: "I must call my mother.",
                    ru: "Мне нужно позвонить маме.",
                  },
                  {
                    en: "I have to wear a uniform.",
                    ru: "Мне приходится носить форму.",
                  },
                ],
              },
              {
                title: "mustn't vs don't have to",
                text: "mustn't — запрещено. don't have to — не обязательно, можно не делать.",
                examples: [
                  {
                    en: "You mustn't smoke here.",
                    ru: "Здесь нельзя курить.",
                  },
                  {
                    en: "You don't have to come early.",
                    ru: "Тебе не обязательно приходить рано.",
                  },
                ],
              },
              {
                title: "Вежливые просьбы",
                text: "Can you...? — неформально; Could you...? — вежливо; May I...? — формально, особенно с I.",
                examples: [
                  {
                    en: "Could you open the window?",
                    ru: "Не могли бы вы открыть окно?",
                  },
                  {
                    en: "May I use your phone?",
                    ru: "Можно воспользоваться вашим телефоном?",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: "modals-1",
        sentence: "You have a fever. You ___ see a doctor.",
        options: ["should", "must", "might"],
        correct: 0,
        explanation:
          "Это рекомендация, а не приказ → should see a doctor.",
      },
      {
        id: "modals-2",
        sentence: "At school we ___ wear uniforms. It is a rule.",
        options: ["must", "have to", "might"],
        correct: 1,
        explanation:
          "Внешнее правило школы → have to wear. Must тоже возможно, но в этом контексте важнее внешнее требование.",
      },
      {
        id: "modals-3",
        sentence: "It is a rule: passengers ___ smoke here.",
        options: ["mustn't", "don't have to", "needn't"],
        correct: 0,
        explanation:
          "Курить запрещено → mustn't. don't have to значит «не обязательно».",
      },
      {
        id: "modals-4",
        sentence: "You ___ wait for me; I will come later.",
        options: ["mustn't", "don't have to", "shouldn't"],
        correct: 1,
        explanation:
          "Нет необходимости ждать → don't have to. Это не запрет.",
      },
      {
        id: "modals-5",
        sentence: "___ you open the window, please?",
        options: ["Could", "Must", "Have to"],
        correct: 0,
        explanation:
          "Вежливая просьба → Could you...? Must и have to выражают обязанность.",
      },
    ],
  },
  {
    id: "conditionals",
    title: "Условные предложения: 0, 1, 2, 3",
    shortTitle: "Условные",
    description:
      "От реальных закономерностей до нереального прошлого: четыре типа if-предложений.",
    icon: "conditions",
    sections: [
      {
        title: "Четыре типа",
        description:
          "Чем менее реальна ситуация, тем дальше форма глагола уходит в прошлое.",
        blocks: [
          {
            kind: "conditionals",
            items: [
              {
                type: "0",
                formula: "If + Present Simple, Present Simple",
                meaning:
                  "Всегдашняя правда или закономерность: одно всегда следует из другого.",
                reality: "real",
                example: {
                  en: "If you heat ice, it melts.",
                  ru: "Если нагреть лёд, он тает.",
                },
              },
              {
                type: "1",
                formula: "If + Present Simple, will + V1",
                meaning:
                  "Реальное будущее: условие может выполниться, и тогда произойдёт результат.",
                reality: "real",
                example: {
                  en: "If it rains, we will stay home.",
                  ru: "Если пойдёт дождь, мы останемся дома.",
                },
              },
              {
                type: "2",
                formula: "If + Past Simple, would + V1",
                meaning:
                  "Нереальное настоящее или будущее: воображаемая ситуация, которая вряд ли реальна.",
                reality: "unreal",
                example: {
                  en: "If I had more time, I would travel.",
                  ru: "Если бы у меня было больше времени, я бы путешествовал.",
                },
              },
              {
                type: "3",
                formula: "If + Past Perfect, would have + V3",
                meaning:
                  "Нереальное прошлое: сожаление о том, что уже не произошло.",
                reality: "unreal",
                example: {
                  en: "If I had studied, I would have passed the exam.",
                  ru: "Если бы я занимался, я бы сдал экзамен.",
                },
              },
            ],
          },
        ],
      },
      {
        title: "Как не ошибиться",
        blocks: [
          {
            kind: "rules",
            items: [
              {
                title: "Порядок частей и запятая",
                text: "Если if-часть стоит первой, после неё нужна запятая. Если главная часть первая, запятая перед if не нужна.",
                examples: [
                  {
                    en: "If it rains, we will stay home.",
                    ru: "Если пойдёт дождь, мы останемся дома.",
                  },
                  {
                    en: "We will stay home if it rains.",
                    ru: "Мы останемся дома, если пойдёт дождь.",
                  },
                ],
              },
              {
                title: "were вместо was",
                text: "В условных второго типа с I/he/she/it обычно используется were, особенно в устойчивых фразах вроде If I were you.",
                examples: [
                  {
                    en: "If I were you, I would apologize.",
                    ru: "На твоём месте я бы извинился.",
                  },
                ],
              },
              {
                title: "would, could, might",
                text: "В главной части могут стоять would (результат), could (возможность) или might (вероятность).",
                examples: [
                  {
                    en: "If I had more time, I could travel.",
                    ru: "Если бы у меня было больше времени, я мог бы путешествовать.",
                  },
                  {
                    en: "If I had more time, I might travel.",
                    ru: "Если бы у меня было больше времени, я, возможно, путешествовал бы.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: "conditionals-1",
        sentence: "If you ___ ice, it melts.",
        options: ["heat", "will heat", "heated"],
        correct: 0,
        explanation:
          "Type 0: закономерность, в if-части Present Simple → heat.",
      },
      {
        id: "conditionals-2",
        sentence: "If it rains, we ___ at home.",
        options: ["stay", "will stay", "stayed"],
        correct: 1,
        explanation:
          "Type 1: реальное будущее. В главной части will + V1 → will stay.",
      },
      {
        id: "conditionals-3",
        sentence: "If I had a million dollars, I ___ a house.",
        options: ["buy", "would buy", "had bought"],
        correct: 1,
        explanation:
          "Type 2: нереальное настоящее → would buy.",
      },
      {
        id: "conditionals-4",
        sentence: "If she ___ harder, she would have passed.",
        options: ["studies", "had studied", "would study"],
        correct: 1,
        explanation:
          "Type 3: нереальное прошлое. В if-части Past Perfect → had studied.",
      },
      {
        id: "conditionals-5",
        sentence: "If I ___ you, I would take the job.",
        options: ["am", "was", "were"],
        correct: 2,
        explanation:
          "В type 2 с I традиционно используется were: If I were you...",
      },
    ],
  },
  {
    id: "irregular",
    title: "Неправильные глаголы: топ-80",
    shortTitle: "Неправильные",
    description:
      "80 самых нужных irregular verbs, сгруппированных по совпадению трёх форм.",
    icon: "verbs",
    sections: [
      {
        title: "Учите тройками",
        description:
          "Ищите глагол по любой форме или переводу и фильтруйте по схеме. Динамик озвучивает V1 — V2 — V3.",
        blocks: [
          {
            kind: "text",
            text: "Неправильные глаголы не образуют Past Simple и V3 с помощью -ed. Группировка по совпадению форм помогает запоминать их ритмом: cut-cut-cut, buy-bought-bought, sing-sang-sung.",
          },
          {
            kind: "irregular",
            groups: [
              {
                id: "aaa",
                pattern: "A–A–A",
                title: "Все три формы совпадают",
                note: "Самая простая группа. У read меняется произношение: /riːd/ → /red/ → /red/.",
                verbs: [
                  { v1: "cut", v2: "cut", v3: "cut", ru: "резать" },
                  { v1: "put", v2: "put", v3: "put", ru: "класть" },
                  { v1: "let", v2: "let", v3: "let", ru: "позволять" },
                  { v1: "set", v2: "set", v3: "set", ru: "устанавливать" },
                  { v1: "hit", v2: "hit", v3: "hit", ru: "ударять" },
                  { v1: "cost", v2: "cost", v3: "cost", ru: "стоить" },
                  { v1: "shut", v2: "shut", v3: "shut", ru: "закрывать" },
                  { v1: "hurt", v2: "hurt", v3: "hurt", ru: "ранить" },
                  { v1: "read", v2: "read", v3: "read", ru: "читать" },
                  { v1: "spread", v2: "spread", v3: "spread", ru: "распространять" },
                  { v1: "burst", v2: "burst", v3: "burst", ru: "лопаться" },
                  { v1: "bet", v2: "bet", v3: "bet", ru: "держать пари" },
                ],
              },
              {
                id: "aba",
                pattern: "A–B–A",
                title: "V1 = V3",
                note: "Past Simple отличается, причастие совпадает с инфинитивом.",
                verbs: [
                  { v1: "become", v2: "became", v3: "become", ru: "становиться" },
                  { v1: "come", v2: "came", v3: "come", ru: "приходить" },
                  { v1: "run", v2: "ran", v3: "run", ru: "бежать" },
                ],
              },
              {
                id: "aab",
                pattern: "A–A–B",
                title: "V1 = V2",
                note: "Редкая схема: прошедшее совпадает с инфинитивом, причастие меняется.",
                verbs: [
                  { v1: "beat", v2: "beat", v3: "beaten", ru: "бить" },
                ],
              },
              {
                id: "abb",
                pattern: "A–B–B",
                title: "V2 = V3",
                note: "Самая большая группа: прошедшее и причастие совпадают.",
                verbs: [
                  { v1: "buy", v2: "bought", v3: "bought", ru: "покупать" },
                  { v1: "bring", v2: "brought", v3: "brought", ru: "приносить" },
                  { v1: "build", v2: "built", v3: "built", ru: "строить" },
                  { v1: "catch", v2: "caught", v3: "caught", ru: "ловить" },
                  { v1: "dig", v2: "dug", v3: "dug", ru: "копать" },
                  { v1: "feel", v2: "felt", v3: "felt", ru: "чувствовать" },
                  { v1: "fight", v2: "fought", v3: "fought", ru: "сражаться" },
                  { v1: "find", v2: "found", v3: "found", ru: "находить" },
                  { v1: "get", v2: "got", v3: "got", ru: "получать" },
                  { v1: "have", v2: "had", v3: "had", ru: "иметь" },
                  { v1: "hear", v2: "heard", v3: "heard", ru: "слышать" },
                  { v1: "hold", v2: "held", v3: "held", ru: "держать" },
                  { v1: "keep", v2: "kept", v3: "kept", ru: "хранить" },
                  { v1: "learn", v2: "learnt", v3: "learnt", ru: "учить" },
                  { v1: "leave", v2: "left", v3: "left", ru: "оставлять" },
                  { v1: "lose", v2: "lost", v3: "lost", ru: "терять" },
                  { v1: "make", v2: "made", v3: "made", ru: "делать" },
                  { v1: "mean", v2: "meant", v3: "meant", ru: "значить" },
                  { v1: "meet", v2: "met", v3: "met", ru: "встречать" },
                  { v1: "pay", v2: "paid", v3: "paid", ru: "платить" },
                  { v1: "say", v2: "said", v3: "said", ru: "говорить" },
                  { v1: "sell", v2: "sold", v3: "sold", ru: "продавать" },
                  { v1: "send", v2: "sent", v3: "sent", ru: "отправлять" },
                  { v1: "shoot", v2: "shot", v3: "shot", ru: "стрелять" },
                  { v1: "sit", v2: "sat", v3: "sat", ru: "сидеть" },
                  { v1: "sleep", v2: "slept", v3: "slept", ru: "спать" },
                  { v1: "spend", v2: "spent", v3: "spent", ru: "тратить" },
                  { v1: "stand", v2: "stood", v3: "stood", ru: "стоять" },
                  { v1: "teach", v2: "taught", v3: "taught", ru: "учить" },
                  { v1: "tell", v2: "told", v3: "told", ru: "рассказывать" },
                  { v1: "think", v2: "thought", v3: "thought", ru: "думать" },
                  { v1: "understand", v2: "understood", v3: "understood", ru: "понимать" },
                  { v1: "win", v2: "won", v3: "won", ru: "побеждать" },
                  { v1: "hang", v2: "hung", v3: "hung", ru: "вешать" },
                ],
              },
              {
                id: "abc",
                pattern: "A–B–C",
                title: "Все формы разные",
                note: "Классические сильные глаголы: запоминайте всю тройку, а не отдельные формы.",
                verbs: [
                  { v1: "begin", v2: "began", v3: "begun", ru: "начинать" },
                  { v1: "break", v2: "broke", v3: "broken", ru: "ломать" },
                  { v1: "choose", v2: "chose", v3: "chosen", ru: "выбирать" },
                  { v1: "do", v2: "did", v3: "done", ru: "делать" },
                  { v1: "drink", v2: "drank", v3: "drunk", ru: "пить" },
                  { v1: "drive", v2: "drove", v3: "driven", ru: "водить" },
                  { v1: "eat", v2: "ate", v3: "eaten", ru: "есть" },
                  { v1: "fall", v2: "fell", v3: "fallen", ru: "падать" },
                  { v1: "fly", v2: "flew", v3: "flown", ru: "летать" },
                  { v1: "forget", v2: "forgot", v3: "forgotten", ru: "забывать" },
                  { v1: "forgive", v2: "forgave", v3: "forgiven", ru: "прощать" },
                  { v1: "give", v2: "gave", v3: "given", ru: "давать" },
                  { v1: "go", v2: "went", v3: "gone", ru: "идти" },
                  { v1: "grow", v2: "grew", v3: "grown", ru: "расти" },
                  { v1: "know", v2: "knew", v3: "known", ru: "знать" },
                  { v1: "ride", v2: "rode", v3: "ridden", ru: "ездить" },
                  { v1: "ring", v2: "rang", v3: "rung", ru: "звонить" },
                  { v1: "rise", v2: "rose", v3: "risen", ru: "подниматься" },
                  { v1: "see", v2: "saw", v3: "seen", ru: "видеть" },
                  { v1: "shake", v2: "shook", v3: "shaken", ru: "трясти" },
                  { v1: "sing", v2: "sang", v3: "sung", ru: "петь" },
                  { v1: "speak", v2: "spoke", v3: "spoken", ru: "говорить" },
                  { v1: "steal", v2: "stole", v3: "stolen", ru: "красть" },
                  { v1: "swim", v2: "swam", v3: "swum", ru: "плавать" },
                  { v1: "take", v2: "took", v3: "taken", ru: "брать" },
                  { v1: "throw", v2: "threw", v3: "thrown", ru: "бросать" },
                  { v1: "wake", v2: "woke", v3: "woken", ru: "просыпаться" },
                  { v1: "wear", v2: "wore", v3: "worn", ru: "носить" },
                  { v1: "write", v2: "wrote", v3: "written", ru: "писать" },
                  { v1: "be", v2: "was/were", v3: "been", ru: "быть" },
                ],
              },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: "irregular-1",
        sentence: "Yesterday I ___ to the market.",
        options: ["go", "went", "gone"],
        correct: 1,
        explanation:
          "Past Simple от go → went. Форма gone нужна после have/has.",
      },
      {
        id: "irregular-2",
        sentence: "She has ___ her keys.",
        options: ["lose", "lost", "losing"],
        correct: 1,
        explanation:
          "Present Perfect: have/has + V3. V3 от lose → lost.",
      },
      {
        id: "irregular-3",
        sentence: "We have ___ this film before.",
        options: ["see", "saw", "seen"],
        correct: 2,
        explanation:
          "После have нужна форма V3: see → saw → seen.",
      },
      {
        id: "irregular-4",
        sentence: "He ___ up early this morning.",
        options: ["wake", "woke", "woken"],
        correct: 1,
        explanation:
          "Past Simple от wake → woke. Woken — форма V3.",
      },
      {
        id: "irregular-5",
        sentence: "They have ___ a new house.",
        options: ["buy", "bought", "buying"],
        correct: 1,
        explanation:
          "Present Perfect: have + V3. Buy → bought → bought.",
      },
    ],
  },
];
