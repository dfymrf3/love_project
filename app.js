// === ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ===
let tg = window.Telegram.WebApp; // Объект Телеграма
let userData = null; // Данные пользователя
let selectedExercise = null; // Выбранное упражнение

// === ИНИЦИАЛИЗАЦИЯ ===
document.addEventListener("DOMContentLoaded", () => {
  // Настраиваем Mini App
  tg.ready();
  tg.expand(); // Разворачиваем на весь экран

  // Устанавливаем цвета как в Телеграме
  tg.setHeaderColor("#1a1a2e");
  tg.setBackgroundColor("#1a1a2e");

  // Получаем данные пользователя
  initUser();

  // Загружаем данные с сервера
  loadUserData();
});

// === ИНИЦИАЛИЗАЦИЯ ПОЛЬЗОВАТЕЛЯ ===
function initUser() {
  const user = tg.initDataUnsafe.user;

  if (user) {
    document.getElementById("userName").textContent =
      user.first_name + (user.last_name ? " " + user.last_name : "");

    // Можно загрузить аватарку если есть
    if (user.photo_url) {
      document.getElementById("userAvatar").innerHTML =
        `<img src="${user.photo_url}" style="width:100%;height:100%;border-radius:50%;">`;
    }
  }
}

// === ЗАГРУЗКА ДАННЫХ С СЕРВЕРА ===
async function loadUserData() {
  try {
    // Здесь будет запрос к твоему боту
    const data = await api.getCharacterData();
    userData = data;

    updateUI();
  } catch (err) {
    showToast("Ошибка загрузки данных");
    console.error(err);
  }
}

// === ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ===
function updateUI() {
  if (!userData) return;

  document.getElementById("userLevel").textContent = userData.level;

  // XP бар
  const xpPercent = (userData.xp / userData.xpForNext) * 100;
  document.getElementById("xpFill").style.width = xpPercent + "%";
  document.getElementById("xpText").textContent =
    `${userData.xp} / ${userData.xpForNext} XP`;
}

// === НАВИГАЦИЯ ===
function showMain() {
  hideAllScreens();
  document.getElementById("mainMenu").classList.remove("hidden");
}

function showRecord() {
  hideAllScreens();
  document.getElementById("recordScreen").classList.remove("hidden");
  resetExerciseForm();
}

function showQuests() {
  hideAllScreens();
  document.getElementById("questsScreen").classList.remove("hidden");
  loadQuests();
}

function showStats() {
  // Открываем статистику в боте
  tg.sendData(JSON.stringify({ action: "show_stats" }));
  showToast("Открываю статистику...");
}

function showRaid() {
  tg.sendData(JSON.stringify({ action: "show_raid" }));
  showToast("Открываю рейд...");
}

function hideAllScreens() {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById("mainMenu").classList.add("hidden");
}

// === ВЫБОР УПРАЖНЕНИЯ ===
function selectExercise(btn) {
  // Снимаем выделение со всех
  document
    .querySelectorAll(".ex-btn")
    .forEach((b) => b.classList.remove("selected"));

  // Выделяем нажатую
  btn.classList.add("selected");
  selectedExercise = btn.dataset.ex;

  // Показываем поле ввода
  document.getElementById("countInput").style.display = "block";
  document.getElementById("exCount").focus();
}

function resetExerciseForm() {
  document
    .querySelectorAll(".ex-btn")
    .forEach((b) => b.classList.remove("selected"));
  document.getElementById("countInput").style.display = "none";
  document.getElementById("exCount").value = "";
  document.getElementById("videoFile").value = "";
  selectedExercise = null;
}

// === ОТПРАВКА УПРАЖНЕНИЯ ===
async function submitExercise() {
  const count = parseInt(document.getElementById("exCount").value);
  const videoFile = document.getElementById("videoFile").files[0];

  if (!selectedExercise) {
    showToast("Выберите упражнение!");
    return;
  }

  if (!count || count < 1) {
    showToast("Введите количество!");
    return;
  }

  // Формируем данные
  const data = {
    action: "record_exercise",
    exercise: selectedExercise,
    count: count,
    hasVideo: !!videoFile,
  };

  // Если есть видео — отправляем через бота
  if (videoFile) {
    // Отправляем данные боту
    tg.sendData(JSON.stringify(data));

    // Показываем инструкцию по отправке видео
    showToast("Отправьте видео в боте!");

    // Закрываем Mini App и открываем бота
    setTimeout(() => {
      tg.close();
    }, 1500);

    return;
  }

  // Без видео — просто отправляем запрос
  try {
    tg.sendData(JSON.stringify(data));
    showToast("Отправлено на проверку!");

    // Обновляем данные
    setTimeout(loadUserData, 1000);
  } catch (err) {
    showToast("Ошибка отправки");
  }
}

// === ЗАГРУЗКА КВЕСТОВ ===
async function loadQuests() {
  const container = document.getElementById("questsList");
  container.innerHTML = "<p>Загрузка...</p>";

  try {
    const quests = await api.getQuests();

    if (!quests || quests.length === 0) {
      container.innerHTML = "<p>Нет активных квестов</p>";
      return;
    }

    container.innerHTML = quests
      .map(
        (q) => `
            <div class="quest-item ${q.completed ? "completed" : ""}">
                <div class="quest-name">${q.name}</div>
                <div class="quest-desc">${q.description}</div>
                <div class="quest-reward">🎁 +${q.reward} XP</div>
            </div>
        `,
      )
      .join("");
  } catch (err) {
    container.innerHTML = "<p>Ошибка загрузки</p>";
  }
}

// === УТИЛИТЫ ===
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// === ОБРАБОТКА КНОПОК ТЕЛЕГРАМА ===
tg.MainButton.setText("ЗАКРЫТЬ");
tg.MainButton.onClick(() => tg.close());
tg.MainButton.show();
