// state.js — Модуль управления состоянием приложения (State). Хранит данные в памяти (найденные фильмы и избранное) и предоставляет методы для работы с ними.

import { loadFavorites, saveFavorites } from "./storage.js";

// Внутренние переменные состояния
let movies = []; // Массив для текущих результатов поиска
let favorites = loadFavorites(); // Массив избранного (инициализируется из localStorage)

// Геттер и сеттер для результатов поиска
export function getMovies() { return movies; }
export function setMovies(newMovies) { movies = newMovies; }

// Геттер для избранного
export function getFavorites() { return favorites; }

// Функция добавления/удаления фильма из избранного
export function toggleFavorite(movie) {
  // Проверяем, есть ли уже фильм в избранном по его imdbID
  const isFav = favorites.some((f) => f.imdbID === movie.imdbID);
  
  if (isFav) {
    // Если есть — удаляем его из массива через filter
    favorites = favorites.filter((f) => f.imdbID !== movie.imdbID);
  } else {
    // Если нет — добавляем в конец массива
    favorites.push(movie);
  }
  
  // Синхронизируем изменения с localStorage
  saveFavorites(favorites); 
  
  // Возвращаем true, если добавили, false — если удалили (для UI-уведомлений)
  return !isFav; 
}

// Проверка, находится ли фильм в избранном (для изменения текста кнопки)
export function isFavorite(id) {
  return favorites.some((f) => f.imdbID === id);
}