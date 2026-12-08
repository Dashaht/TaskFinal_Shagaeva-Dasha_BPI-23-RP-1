// api.js — Модуль для работы с внешним REST API (OMDb база для фильмов). 
// Отвечает за сетевые запросы (fetch), обработку ответов и ошибок.

import { API_KEY } from "./config.js"; // Импортируем ключ доступа к API из файла конфигурации
const BASE_URL = "https://omdbapi.com"; // Базовый URL API (используем защищённый протокол HTTPS)

// Функция поиска фильмов по названию и типу
export async function fetchMovies(query, type = "all") {
  // Если строка поиска пустая, возвращаем пустой массив без запроса к серверу
  if (!query) return { movies: [], error: null };
  
  // Проверяем, что пользователь заменил заглушку на реальный API-ключ
  if (!API_KEY || API_KEY === "YOUR_OMDB_API_KEY") {
    throw new Error("Не указан API-ключ в файле src/config.js");
  }

  try {
    // Формируем URL с параметром s (search) и ключом API
    // encodeURIComponent защищает от XSS и некорректных символов в URL
    let url = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}`;
    
    // Если выбран конкретный тип (movie, series, episode), добавляем параметр type
    if (type !== "all") {
      url += `&type=${type}`;
    }

    // Отправляем асинхронный GET-запрос
    const response = await fetch(url);
    
    // Проверяем статус ответа сервера (200 OK и т.д.)
    if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);
    
    // Парсим JSON-ответ
    const data = await response.json();
    
    // OMDb возвращает Response: "False", если ничего не найдено или запрос некорректен
    if (data.Response === "False") {
      // Переводим типовые ответы OMDb на понятный пользователю русский язык
      if (data.Error === "Too many results.") {
        return { movies: [], error: "Слишком короткий запрос. Уточните название." };
      }
      return { movies: [], error: "Фильмы не найдены" };
    }
     
    // Возвращаем объект с массивом найденных фильмов и отсутствием ошибок
    return { movies: data.Search || [], error: null };
  } catch (error) {
    // Выводим ошибку в консоль и пробрасываем ее наверх в main.js для отображения в UI
    console.error("Ошибка API при поиске:", error.message);
    throw error;
  }
}

// Функция получения деталей фильма по id (для модального окна)
export async function fetchMovieDetails(id) {
  try {
    // Формируем URL с параметром i (ID) и plot=full для полного сюжета
    const url = `${BASE_URL}?apikey=${API_KEY}&i=${id}&plot=full`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);
    
    const data = await response.json();
    
    // Если фильм не найден по ID, выбрасываем ошибку
    if (data.Response === "False") throw new Error("Детали не найдены");
    
    return data;
  } catch (error) {
    console.error("Ошибка при получении деталей:", error.message);
    throw error;
  }
}
