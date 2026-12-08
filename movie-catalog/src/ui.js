// ui.js — Модуль отображения (View). Отвечает за безопасное создание DOM-элементов (карточек, статусов, модального окна). 
// Использует textContent вместо innerHTML для защиты от XSS-атак.

import { isFavorite } from "./state.js";

// Функция отрисовки сетки карточек фильмов
export function renderMovies(movies, container, onToggleFav, onCardClick) {
  // Очищаем контейнер от старых элементов (безопасный метод)
  container.replaceChildren(); 
  if (movies.length === 0) return;

  // Используем DocumentFragment для оптимизации (снижаем количество перерисовок DOM)
  const fragment = document.createDocumentFragment();

  movies.forEach((movie) => {
    // Создаем карточку фильма
    const card = document.createElement("article");
    card.className = "card";

    // Обработчик клика по карточке для открытия модального окна
    card.addEventListener("click", (e) => {
      // Если кликнули по кнопке "В избранное", не открываем окно
      if (e.target.tagName === "BUTTON") return;
      onCardClick(movie.imdbID);
    });

    // Название фильма (безопасный вывод через textContent)
    const title = document.createElement("h3");
    title.textContent = movie.Title;

    // Год выпуска
    const year = document.createElement("p");
    year.textContent = `Год: ${movie.Year}`;

    // Тип (фильм, сериал)
    const type = document.createElement("p");
    type.textContent = `Тип: ${movie.Type}`;

    // Кнопка добавления/удаления из избранного
    const btn = document.createElement("button");
    const fav = isFavorite(movie.imdbID); // Проверяем статус
    btn.textContent = fav ? "Удалить из избранного" : "В избранное";
    btn.addEventListener("click", () => onToggleFav(movie));

    // Собираем карточку и добавляем во фрагмент
    card.append(title, year, type, btn);
    fragment.appendChild(card);
  });

  // Вставляем все карточки в контейнер одной операцией
  container.appendChild(fragment);
}

// Функция вывода текстовых сообщений (загрузка, ошибки, пусто)
export function showStatus(message, isError = false) {
  const statusEl = document.getElementById("status-message");
  statusEl.textContent = message; // Безопасно
  statusEl.classList.toggle("error", isError); // Включает/выключает красный цвет
}

// Функция обновления счетчика избранного в шапке
export function updateFavCounter(count) {
  document.getElementById("fav-count").textContent = count;
}

// Функция отрисовки содержимого модального окна (детали фильма)
export function renderModalDetails(movie) {
  const modalBody = document.getElementById("modal-body");
  modalBody.replaceChildren(); // Очищаем старое содержимое

  // Заголовок с названием фильма
  const title = document.createElement("h2");
  title.textContent = movie.Title;

  // Добавляем постер, если он есть и не равен "N/A"
  if (movie.Poster && movie.Poster !== "N/A") {
    const img = document.createElement("img");
    img.src = movie.Poster;
    img.alt = movie.Title;
    img.className = "poster";
    modalBody.appendChild(img);
  }

  const info = document.createElement("div");
  
  // Вспомогательная функция для создания строк "Ключ: Значение"
  const createP = (label, value) => {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = label + ": ";
    p.appendChild(strong);
    // createTextNode безопасно вставляет текст (защита от XSS)
    p.appendChild(document.createTextNode(value || "Нет данных"));
    return p;
  };

  // Выводим поля: Год, Жанр, Режиссер, Актеры, Сюжет
  info.appendChild(createP("Год", movie.Year));
  info.appendChild(createP("Жанр", movie.Genre));
  info.appendChild(createP("Режиссёр", movie.Director));
  info.appendChild(createP("Актёры", movie.Actors));
  info.appendChild(createP("Сюжет", movie.Plot));

  modalBody.prepend(title); // Ставим заголовок первым
  modalBody.appendChild(info);
}