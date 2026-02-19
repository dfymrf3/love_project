// === API ДЛЯ СВЯЗИ С БОТОМ ===
// Пока используем sendData, позже можно добавить HTTP API

const api = {
  // Отправка данных боту через Telegram WebApp
  sendToBot: (data) => {
    return new Promise((resolve) => {
      tg.sendData(JSON.stringify(data));
      // Telegram не даёт ответа, поэтому используем таймаут
      setTimeout(resolve, 500);
    });
  },

  // Получение данных персонажа (через бота)
  getCharacterData: async () => {
    // Пока возвращаем тестовые данные
    // Позже: реальный запрос к боту

    // Отправляем запрос боту
    tg.sendData(JSON.stringify({ action: "get_data" }));

    // Возвращаем мок-данные для теста
    return {
      level: 5,
      xp: 450,
      xpForNext: 800,
      streak: 3,
      name: "Тестовый Герой",
    };
  },

  // Получение квестов
  getQuests: async () => {
    // Тестовые данные
    return [
      {
        name: "🦵 Разминка ног",
        description: "Сделай 30 приседаний",
        reward: 25,
        completed: false,
      },
      {
        name: "💪 Стальные руки",
        description: "Сделай 10 подтягиваний",
        reward: 50,
        completed: true,
      },
    ];
  },
};
