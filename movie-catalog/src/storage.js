// storage.js — Модуль работы с локальным хранилищем (localStorage). Обеспечивает сохранение и загрузку избранных фильмов между сессиями.

const FAV_KEY = "movie_app_favorites"; // Уникальный ключ для хранения избранного

// Функция загрузки избранного из localStorage
export function loadFavorites() {
  try {
    // Получаем строку из хранилища по ключу
    const raw = localStorage.getItem(FAV_KEY);
    
    // Если данных нет (первый запуск), возвращаем пустой массив
    if (!raw) return [];
    
    // Преобразуем JSON-строку обратно в массив объектов
    const data = JSON.parse(raw);
    
    // Проверка, что распарсился именно массив (защита от поврежденных данных)
    return Array.isArray(data) ? data : [];
  } catch (error) {
    // Если JSON поврежден, выводим предупреждение и возвращаем пустой массив
    console.warn("Ошибка чтения избранного из localStorage:", error);
    return [];
  }
}

// Функция сохранения избранного в localStorage
export function saveFavorites(favorites) {
  try {
    // Преобразуем массив в JSON-строку и сохраняем
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error("Ошибка сохранения избранного:", error);
  }
}