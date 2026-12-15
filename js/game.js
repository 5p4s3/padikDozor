
const SHIFT_TIME = 180;
const MAX_MISTAKES = 3;

const QUESTIONS = [
  { id: "purpose", text: "К кому пришли?", cost: 3 },
  { id: "flat", text: "В какой квартире живёте?", cost: 3 },
  { id: "surname", text: "А фамилия какая?", cost: 4 },
  { id: "late", text: "Почему так поздно?", cost: 3 },
  { id: "belongings", text: "Что это у вас в руках?", cost: 4 },
  { id: "seen", text: "А почему я вас раньше не видела?", cost: 4 },
  { id: "access", text: "Кто вас вообще сюда пустил?", cost: 5 }
];

const VISITORS = [
  {
    name: "Игорь Петрович",
    emoji: "🧔",
    type: "СОСЕД",
    description: "Мужчина с тяжёлой сумкой. Выглядит немного уставшим.",
    clue: "Кажется, он знает, где скрипит третья ступенька.",
    truth: true,
    answers: {
      purpose: "К себе. Я в сорок второй живу.",
      flat: "Сорок вторая. Уже двенадцать лет.",
      surname: "Петрович. Игорь Петрович.",
      late: "С работы возвращаюсь. Смена затянулась.",
      belongings: "Продукты. Жена список написала.",
      seen: "Да я тут каждый день хожу. Вы, наверное, на даче были.",
      access: "Своим ключом. Вот, смотрите."
    }
  },
  {
    name: "Максим",
    emoji: "🧢",
    type: "НЕЗНАКОМЕЦ",
    description: "Молодой человек в кепке. Часто оглядывается.",
    clue: "На вопрос о квартире отвечает не сразу.",
    truth: false,
    answers: {
      purpose: "К другу вообще-то.",
      flat: "Ну... кажется, тридцать восьмая.",
      surname: "А какая разница?",
      late: "Да просто время такое.",
      belongings: "Да ничего особенного.",
      seen: "Я тут недавно вообще.",
      access: "Мне сказали, что можно зайти."
    }
  },
  {
    name: "Галина Семёновна",
    emoji: "👵",
    type: "СОСЕДКА",
    description: "Женщина с авоськой и банкой огурцов.",
    clue: "Похоже, сейчас она начнёт обсуждать весь подъезд.",
    truth: true,
    answers: {
      purpose: "К себе, милок. В двадцать первую.",
      flat: "Двадцать первая. Над Петровыми.",
      surname: "Семёнова. Ты что, забыл уже?",
      late: "В магазине очередь была. И хлеб подорожал!",
      belongings: "Огурцы. Сама закатывала, попробуешь?",
      seen: "Я вчера с тобой здоровалась!",
      access: "Я тут с девяносто восьмого года живу."
    }
  },
  {
    name: "Денис",
    emoji: "📦",
    type: "КУРЬЕР",
    description: "Парень с большой коробкой. Ищет нужный подъезд.",
    clue: "На коробке написан номер квартиры.",
    truth: true,
    answers: {
      purpose: "Доставка. Квартира двадцать семь.",
      flat: "Двадцать седьмая. Заказ оформлен на Смирнову.",
      surname: "Денис. Я курьер.",
      late: "Пробки были, извините.",
      belongings: "Заказ. Вот коробка.",
      seen: "Я тут первый раз, наверное.",
      access: "Домофон не ответил, дверь придержали."
    }
  },
  {
    name: "Аркадий",
    emoji: "🧥",
    type: "ПОДОЗРИТЕЛЬНЫЙ ГОСТЬ",
    description: "Мужчина в дорогом пальто. Слишком уверенно держится.",
    clue: "Называет разные квартиры в разговоре.",
    truth: false,
    answers: {
      purpose: "К знакомым.",
      flat: "Сорок первая. Или сорок вторая...",
      surname: "Неважно, меня ждут.",
      late: "Какая разница, сколько времени?",
      belongings: "Личные вещи.",
      seen: "Я здесь постоянно бываю.",
      access: "Мне открыли. В чём проблема?"
    }
  },
  {
    name: "Лена",
    emoji: "🎒",
    type: "СОСЕДКА",
    description: "Девушка с рюкзаком и наушниками.",
    clue: "Знает, что лифт опять не работает.",
    truth: true,
    answers: {
      purpose: "Домой, я в шестнадцатой.",
      flat: "Шестнадцатая. На третьем этаже.",
      surname: "Кузнецова.",
      late: "С учёбы возвращаюсь.",
      belongings: "Ноутбук и учебники.",
      seen: "Я у вас на прошлой неделе посылку забирала.",
      access: "У меня ключ есть, честное слово."
    }
  }
];

const $ = id => document.getElementById(id);

const state = {
  mode: "career",
  shift: 1,
  time: SHIFT_TIME,
  mistakes: 0,
  visitors: 0,
  correct: 0,
  combo: 0,
  bestCombo: 0,
  authority: 0,
  current: null,
  usedQuestions: new Set(),
  answered: false,
  timer: null,
  lastVisitor: null,
  questionCount: 0
};

function showScreen(screen) {
  ["menu", "game", "result"].forEach(id => {
    $(id).classList.toggle("hidden", id !== screen);
  });
}

function shuffle(array) {
  const copy = [...array];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function pickVisitor() {
  let pool = VISITORS.filter(v => v.name !== state.lastVisitor);

  if (!pool.length) pool = VISITORS;

  const visitor = pool[Math.floor(Math.random() * pool.length)];
  state.lastVisitor = visitor.name;

  return visitor;
}

function startGame(mode) {
  clearInterval(state.timer);

  Object.assign(state, {
    mode,
    shift: 1,
    time: SHIFT_TIME,
    mistakes: 0,
    visitors: 0,
    correct: 0,
    combo: 0,
    bestCombo: 0,
    authority: 0,
    current: null,
    usedQuestions: new Set(),
    answered: false,
    lastVisitor: null,
    questionCount: 0
  });

  showScreen("game");
  nextVisitor();

  state.timer = setInterval(() => {
    state.time--;
    updateStats();

    if (state.time <= 0) {
      endGame("Время смены закончилось.");
    }
  }, 1000);
}

function nextVisitor() {
  if (state.mistakes >= MAX_MISTAKES || state.time <= 0) {
    endGame();
    return;
  }

  state.current = pickVisitor();
  state.usedQuestions = new Set();
  state.answered = false;
  state.questionCount = 0;

  $("visitor-name").textContent = state.current.name;
  $("visitor-type").textContent = state.current.type;
  $("visitor-description").textContent = state.current.description;
  $("avatar").textContent = state.current.emoji;
  $("clue").textContent = state.current.clue;
  $("visitor-number").textContent = `№ ${state.visitors + 1}`;
  $("answer").classList.add("hidden");

  renderQuestions();
  updateStats();
}

function renderQuestions() {
  const container = $("questions");
  container.innerHTML = "";

  QUESTIONS.forEach(question => {
    const button = document.createElement("button");
    button.className = "question-button";
    button.textContent = `${question.text} (−${question.cost} сек.)`;

    button.disabled =
      state.usedQuestions.has(question.id) ||
      state.answered ||
      state.time < question.cost;

    button.addEventListener("click", () => askQuestion(question));

    container.appendChild(button);
  });
}

function askQuestion(question) {
  if (state.answered || state.usedQuestions.has(question.id)) return;
  if (state.time < question.cost) return;

  state.time -= question.cost;
  state.usedQuestions.add(question.id);
  state.questionCount++;

  const response = state.current.answers[question.id];

  $("answer").textContent = `«${response}»`;
  $("answer").classList.remove("hidden");

  renderQuestions();
  updateStats();

  if (state.time <= 0) {
    endGame("Время смены закончилось.");
  }
}

function decide(allow) {
  if (state.answered || !state.current) return;

  state.answered = true;
  state.visitors++;

  const isCorrect = allow === state.current.truth;

  if (isCorrect) {
    state.correct++;
    state.combo++;

    state.bestCombo = Math.max(state.bestCombo, state.combo);

    const comboBonus = state.combo >= 3 ? 5 : 0;
    const questionBonus = state.questionCount > 0 ? 2 : 0;

    state.authority += 10 + comboBonus + questionBonus;

    $("answer").textContent =
      state.current.truth
        ? "Верно! Это действительно свой человек. Бабушка всё помнит."
        : "Верно! Хорошо, что не пустили. Нечего тут ходить!";
  } else {
    state.mistakes++;
    state.combo = 0;
    state.authority = Math.max(0, state.authority - 5);

    $("answer").textContent =
      state.current.truth
        ? "Ошибка! Это был свой человек. Теперь весь подъезд будет обсуждать тебя."
        : "Ошибка! Ты пустила постороннего. Вот это уже серьёзно.";
  }

  $("answer").classList.remove("hidden");

  $("questions").innerHTML = "";
  $("let-in").disabled = true;
  $("kick-out").disabled = true;

  updateStats();

  setTimeout(() => {
    $("let-in").disabled = false;
    $("kick-out").disabled = false;

    if (state.mistakes >= MAX_MISTAKES || state.time <= 0) {
      endGame();
    } else {
      nextVisitor();
    }
  }, 1100);
}

function updateStats() {
  const minutes = Math.floor(state.time / 60);
  const seconds = state.time % 60;

  $("timer").textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  $("mistakes").textContent = `${state.mistakes} / ${MAX_MISTAKES}`;
  $("combo").textContent = state.combo;
  $("visitors").textContent = state.visitors;
  $("authority").textContent = state.authority;

  $("timebar").style.width =
    `${Math.max(0, state.time / SHIFT_TIME * 100)}%`;

  $("timebar").style.background =
    state.time <= 30 ? "var(--red)" : "var(--yellow)";
}

function endGame(reason = "") {
  clearInterval(state.timer);

  $("result-title").textContent =
    state.mistakes >= MAX_MISTAKES
      ? "Бабушка всё видела..."
      : "Дозор окончен";

  $("result-description").textContent =
    reason || (state.mistakes >= MAX_MISTAKES
      ? "Три ошибки. Соседи уже собираются на собрание."
      : "Смена завершена. Подъезд под контролем.");

  $("result-visitors").textContent = state.visitors;
  $("result-correct").textContent = state.correct;
  $("result-mistakes").textContent = state.mistakes;
  $("result-combo").textContent = state.bestCombo;
  $("result-authority").textContent = state.authority;
  $("result-shift").textContent = state.shift;

  saveRecord();

  showScreen("result");
}

function saveRecord() {
  const key = `dozor_${state.mode}`;

  try {
    const old = JSON.parse(localStorage.getItem(key) || "{}");

    const record = {
      visitors: state.visitors,
      authority: state.authority,
      correct: state.correct,
      mistakes: state.mistakes,
      bestCombo: state.bestCombo,
      date: new Date().toISOString()
    };

    if (!old.best || record.authority > old.best.authority) {
      old.best = record;
    }

    old.last = record;

    localStorage.setItem(key, JSON.stringify(old));
  } catch (error) {
    console.warn("Не удалось сохранить рекорд:", error);
  }
}

document.querySelectorAll(".mode").forEach(button => {
  button.addEventListener("click", () => {
    startGame(button.dataset.mode);
  });
});

$("let-in").addEventListener("click", () => decide(true));
$("kick-out").addEventListener("click", () => decide(false));

$("give-up").addEventListener("click", () => {
  endGame("Ты решила, что на сегодня хватит.");
});

$("again").addEventListener("click", () => {
  startGame(state.mode);
});

$("to-menu").addEventListener("click", () => {
  clearInterval(state.timer);
  showScreen("menu");
});
