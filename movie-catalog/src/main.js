// main.js — Точка входа (Controller). Связывает модули, управляет событиями интерфейса, состоянием и потоком данных.

import { fetchMovies, fetchMovieDetails } from "./api.js";
import { getMovies, setMovies, toggleFavorite, getFavorites } from "./state.js";
import { renderMovies, showStatus, updateFavCounter, renderModalDetails } from "./ui.js";

// Кэширование ссылок на DOM-элементы для быстрого доступа
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const typeSelect = document.getElementById("type-select");
const moviesGrid = document.getElementById("movies-grid");
const favGrid = document.getElementById("favorites-grid");
const favEmptyMsg = document.getElementById("fav-empty-message");
const modal = document.getElementById("movie-modal");
const modalOverlay = document.getElementById("modal-overlay");
const modalClose = document.getElementById("modal-close");
const navSearch = document.getElementById("nav-search");
const navFav = document.getElementById("nav-favorites");
const searchSection = document.getElementById("search-section");
const favSection = document.getElementById("favorites-section");

// Функция debounce для оптимизации запросов к API
function debounce(func, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout); // Сбрасываем предыдущий таймер
    timeout = setTimeout(() => func.apply(this, args), delay); // Запускаем новый
  };
}

// Функция сортировки массива фильмов (чистая функция, не мутирует исходный массив)
function sortMovies(movies, sortType) {
  if (sortType === "none") return movies;
  const sorted = [...movies]; // Создаем копию массива
  
  // Безопасное извлечение начального года (учитывает формат сериалов "1994–2004")
  const getYear = (item) => parseInt(String(item.Year).slice(0, 4), 10) || 0;

  if (sortType === "year-desc") {
    // Сортировка по году (сначала новые)
    sorted.sort((a, b) => getYear(b) - getYear(a));
  } else if (sortType === "year-asc") {
    // Сортировка по году (сначала старые)
    sorted.sort((a, b) => getYear(a) - getYear(b));
  }
  return sorted;
}

// Обновление отображения сетки поиска с учетом сортировки
function updateMovieDisplay() {
  const sorted = sortMovies(getMovies(), sortSelect.value);
  renderMovies(sorted, moviesGrid, handleToggleFavorite, openModal);
}

// Обработчик добавления/удаления из избранного
function handleToggleFavorite(movie) {
  const added = toggleFavorite(movie); // Меняем состояние
  updateFavCounter(getFavorites().length); // Обновляем счетчик
  
  // Перерисовываем обе сетки
  updateMovieDisplay();
  renderFavorites();
  
  // Показываем пользователю уведомление
  showStatus(added ? `"${movie.Title}" добавлен в избранное` : `"${movie.Title}" удален из избранного`);
}

// Функция отрисовки вкладки избранного
function renderFavorites() {
  const favs = getFavorites();
  favEmptyMsg.hidden = favs.length > 0; // Скрываем сообщение "пусто", если есть фильмы
  renderMovies(favs, favGrid, handleToggleFavorite, openModal);
  updateFavCounter(favs.length);
}

// Основная функция поиска (обернута в debounce)
const performSearch = debounce(async (query) => {
  const trimmed = query.trim(); // Убираем лишние пробелы по краям

  // Валидация ввода: если пользователь ввёл только пробелы
  if (query.length > 0 && trimmed === "") {
    setMovies([]);
    moviesGrid.replaceChildren();
    showStatus("Введите корректное название фильма (запрос не может состоять из пробелов)", true);
    return;
  }

  // Если поле полностью очищено, очищаем результаты и статус
  if (trimmed === "") {
    setMovies([]);
    moviesGrid.replaceChildren();
    showStatus("");
    return;
  }
  
  // Показываем состояние загрузки
  showStatus("Загрузка...");
  
  try {
    // Передаем очищенный текст и выбранный тип в API; получаем список фильмов и возможную ошибку
    const { movies, error } = await fetchMovies(trimmed, typeSelect.value);
    setMovies(movies);
    
    // Обработка состояния "Ничего не найдено" или "Слишком короткий запрос"
    if (error) {
      showStatus(error, true);
      moviesGrid.replaceChildren();
    } else {
      // Успешный поиск
      showStatus(`Найдено фильмов: ${movies.length}`);
      updateMovieDisplay();
    }
  } catch (error) {
    // Различаем отсутствие интернета у пользователя и отклонение подозрительного запроса сервером (WAF)
    if (!navigator.onLine) {
      showStatus("Ошибка при загрузке данных. Проверьте интернет.", true);
    } else if (error.message.includes("API-ключ")) {
      showStatus(error.message, true);
    } else {
      showStatus("Некорректный запрос или ошибка сервера. Попробуйте изменить текст поиска.", true);
    }
  }
}, 500); // Задержка 500мс после последнего нажатия клавиши

// Функция открытия модального окна с деталями
async function openModal(id) {
  modal.classList.remove("hidden"); // Показываем окно
  document.getElementById("modal-body").textContent = "Загрузка деталей...";
  
  try {
    // Делаем второй запрос к API по ID
    const details = await fetchMovieDetails(id);
    renderModalDetails(details);
  } catch (error) {
    document.getElementById("modal-body").textContent = "Не удалось загрузить детали фильма.";
  }
}

// Функция закрытия модального окна
function closeModal() {
  modal.classList.add("hidden");
}

// Навешиваем обработчики событий
searchInput.addEventListener("input", (e) => performSearch(e.target.value));
sortSelect.addEventListener("change", updateMovieDisplay);
typeSelect.addEventListener("change", () => performSearch(searchInput.value)); // Перезапуск поиска при смене типа

// События модального окна
modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", closeModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal(); // Закрытие по Esc
});

// Логика SPA-навигации (переключение вкладок)
navSearch.addEventListener("click", () => {
  navSearch.classList.add("active");
  navFav.classList.remove("active");
  searchSection.hidden = false;
  favSection.hidden = true;
});

navFav.addEventListener("click", () => {
  navFav.classList.add("active");
  navSearch.classList.remove("active");
  searchSection.hidden = true;
  favSection.hidden = false;
  renderFavorites(); // Обновляем список при переходе
});

// Инициализация приложения при загрузке страницы
renderFavorites(); // Восстанавливаем счетчик и список избранного
