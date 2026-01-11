const key = "632641a2"; // Replace with your OMDb key
let movieDataArray = [];

const searchBtn = document.getElementById("search-btn");
const movieInput = document.getElementById("movie-name");
const resultGrid = document.getElementById("result-grid");
const sortFilter = document.getElementById("sort-filter");

const getMovies = async () => {
    let movieName = movieInput.value.trim();
    if (movieName.length <= 0) {
        alert("Please enter a movie title");
        return;
    }

    resultGrid.innerHTML = `<h3>Loading...</h3>`;
    
    try {
        const resp = await fetch(`https://www.omdbapi.com/?s=${movieName}&apikey=${key}`);
        const data = await resp.json();

        if (data.Response === "True") {
            // Fetch detailed info (Rating/Genre) for each movie found
            movieDataArray = await Promise.all(
                data.Search.map(async (item) => {
                    const detailResp = await fetch(`https://www.omdbapi.com/?i=${item.imdbID}&apikey=${key}`);
                    return await detailResp.json();
                })
            );
            displayMovies(movieDataArray);
        } else {
            resultGrid.innerHTML = `<h3 class="msg">${data.Error}</h3>`;
        }
    } catch (error) {
        resultGrid.innerHTML = `<h3 class="msg">Error connecting to API</h3>`;
    }
};

const displayMovies = (movies) => {
    resultGrid.innerHTML = movies.map(movie => `
        <div class="movie-card">
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/350x500?text=No+Poster'}" />
            <h2>${movie.Title}</h2>
            <div class="rating">⭐ ${movie.imdbRating}</div>
            <p><strong>Year:</strong> ${movie.Year}</p>
            <p><strong>Genre:</strong> ${movie.Genre}</p>
            <p>${movie.Plot.substring(0, 100)}...</p>
        </div>
    `).join("");
};

// Filtering Logic
sortFilter.addEventListener("change", () => {
    let sorted = [...movieDataArray];
    if (sortFilter.value === "year") {
        sorted.sort((a, b) => parseInt(b.Year) - parseInt(a.Year));
    } else if (sortFilter.value === "rating") {
        sorted.sort((a, b) => parseFloat(b.imdbRating) - parseFloat(a.imdbRating));
    }
    displayMovies(sorted);
});

searchBtn.addEventListener("click", getMovies);