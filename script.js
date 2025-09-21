const BASE_URL = "http://localhost:3000";
const filmsList = document.getElementById("films");
const title = document.getElementById("title");
const runtime = document.getElementById("runtime");
const showtime = document.getElementById("showtime");
const description = document.getElementById("description");
const tickets = document.getElementById("tickets");
const poster = document.getElementById("poster");
const buyBtn = document.getElementById("buy-ticket");
const deleteBtn = document.getElementById("delete-film");

let currentFilm = null;

// Fetch all movies
function getMovies() {
  fetch(`${BASE_URL}/films`)
    .then(res => res.json())
    .then(data => {
      filmsList.innerHTML = "";
      data.forEach(film => renderFilmItem(film));
      showMovie(data[0]); // show first movie by default
    });
}

// Render sidebar movie item
function renderFilmItem(film) {
  const li = document.createElement("li");
  li.textContent = film.title;
  li.dataset.id = film.id;

  if (film.capacity - film.tickets_sold <= 0) {
    li.classList.add("sold-out");
  }

  li.addEventListener("click", () => showMovie(film));
  filmsList.appendChild(li);
}

// Show movie details
function showMovie(film) {
  currentFilm = film;
  title.textContent = film.title;
  runtime.textContent = `Runtime: ${film.runtime}`;
  showtime.textContent = `Showtime: ${film.showtime}`;
  description.textContent = film.description;
  poster.src = film.poster;

  const remaining = film.capacity - film.tickets_sold;
  tickets.textContent = `Tickets Available: ${remaining}`;

  buyBtn.textContent = remaining > 0 ? "Buy Ticket" : "Sold Out";
  buyBtn.disabled = remaining <= 0;
}

// Buy ticket
buyBtn.addEventListener("click", () => {
  if (!currentFilm) return;

  const remaining = currentFilm.capacity - currentFilm.tickets_sold;
  if (remaining > 0) {
    currentFilm.tickets_sold++;

    // PATCH request
    fetch(`${BASE_URL}/films/${currentFilm.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tickets_sold: currentFilm.tickets_sold })
    })
    .then(() => {
      // POST request to tickets
      return fetch(`${BASE_URL}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          film_id: currentFilm.id,
          number_of_tickets: 1
        })
      });
    })
    .then(() => showMovie(currentFilm));
  }
});

// Delete movie
deleteBtn.addEventListener("click", () => {
  if (!currentFilm) return;

  fetch(`${BASE_URL}/films/${currentFilm.id}`, { method: "DELETE" })
    .then(() => getMovies());
});

// Initialize
getMovies();
