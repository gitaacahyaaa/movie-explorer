const DEMO_MOVIES = [
  { imdbID: 'demo-spirited', Title: 'Spirited Away', Year: '2001', Genre: 'Animation, Adventure, Family', Director: 'Hayao Miyazaki', Actors: 'Rumi Hiiragi, Miyu Irino, Mari Natsuki', Plot: 'Chihiro wanders into a world of spirits after her parents are transformed. To find her way home, she takes a job at a mysterious bathhouse and discovers courage along the way.', imdbRating: '8.6', Runtime: '125 min', Poster: 'assets/poster-spirited-away.png', source: 'https://www.ghibli.jp/works/chihiro/' },
  { imdbID: 'demo-kiki', Title: "Kiki's Delivery Service", Year: '1989', Genre: 'Animation, Adventure, Family', Director: 'Hayao Miyazaki', Actors: 'Minami Takayama, Rei Sakuma, Kappei Yamaguchi', Plot: 'Kiki, a young witch in training, leaves home and starts a delivery service in a seaside town with help from her cat, Jiji.', imdbRating: '7.8', Runtime: '102 min', Poster: 'assets/poster-kikis-delivery-service.png', source: 'https://www.ghibli.jp/works/majo/' },
  { imdbID: 'demo-totoro', Title: 'My Neighbor Totoro', Year: '1988', Genre: 'Animation, Family, Fantasy', Director: 'Hayao Miyazaki', Actors: 'Noriko Hidaka, Chika Sakamoto, Shigesato Itoi', Plot: 'Sisters Satsuki and Mei move to the countryside and meet Totoro, a gentle forest spirit who helps make an unfamiliar place feel like home.', imdbRating: '8.1', Runtime: '86 min', Poster: 'assets/poster-my-neighbor-totoro.png', source: 'https://www.ghibli.jp/works/totoro/' },
  { imdbID: 'demo-howl', Title: "Howl's Moving Castle", Year: '2004', Genre: 'Animation, Adventure, Family', Director: 'Hayao Miyazaki', Actors: 'Chieko Baisho, Takuya Kimura, Tatsuya Gashuin', Plot: 'After a spell changes Sophie into an old woman, she finds shelter in the moving castle of the wizard Howl and becomes part of an unlikely household.', imdbRating: '8.2', Runtime: '119 min', Poster: 'assets/poster-howls-moving-castle.png', source: 'https://www.ghibli.jp/works/howl/' },
  { imdbID: 'demo-mononoke', Title: 'Princess Mononoke', Year: '1997', Genre: 'Animation, Adventure, Fantasy', Director: 'Hayao Miyazaki', Actors: 'Yoji Matsuda, Yuriko Ishida, Yuko Tanaka', Plot: 'A young traveler caught between a mining town and the forest gods meets San, a human raised by wolves, and sees both sides of a growing conflict.', imdbRating: '8.3', Runtime: '133 min', Poster: 'assets/poster-princess-mononoke.png', source: 'https://www.ghibli.jp/works/mononoke/' }
];

const $ = (selector) => document.querySelector(selector);
const form = $('#search-form');
const input = $('#search-input');
const results = $('#results');
const grid = $('#movie-grid');
const demoGrid = $('#demo-grid');
const demoHome = $('#home-demo');
const detail = $('#detail-dialog');
const settings = $('#settings-dialog');
let movies = [];
let toastTimer;
let apiKey = localStorage.getItem('nightreel-omdb-key') || '';

function esc(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function setKey(key) {
  apiKey = key;
  if (key) localStorage.setItem('nightreel-omdb-key', key);
  else localStorage.removeItem('nightreel-omdb-key');
  $('#api-label').textContent = key ? 'OMDb connected' : 'DEMO MODE';
  $('.status-dot').classList.toggle('connected', Boolean(key));
}

function posterMarkup(movie) {
  const poster = movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : '';
  if (poster) return `<img class="poster-image" src="${esc(poster)}" alt="${esc(movie.Title)} poster" loading="lazy" onerror="this.remove();this.nextElementSibling.classList.remove('hidden')"><div class="poster-fallback hidden"><span>FRAME</span><b>${esc(movie.Title)}</b></div>`;
  return `<div class="poster-fallback"><span>FRAME</span><b>${esc(movie.Title)}</b></div>`;
}

function cardMarkup(movie) {
  return `<article class="movie-card" data-id="${esc(movie.imdbID)}" tabindex="0" aria-label="View ${esc(movie.Title)} details">
    <div class="poster-wrap">${posterMarkup(movie)}</div>
    <div class="movie-info"><h3>${esc(movie.Title)}</h3><span>${esc(movie.Year || '')} <i>·</i> ${esc((movie.Genre || 'Film').split(',')[0])}</span></div>
  </article>`;
}

function renderDemo() {
  demoGrid.innerHTML = DEMO_MOVIES.slice(1).map(cardMarkup).join('');
}

function renderResults() {
  $('#result-count').textContent = `${movies.length} ${movies.length === 1 ? 'film' : 'films'}`;
  grid.innerHTML = movies.map(cardMarkup).join('');
  $('#empty-state').classList.toggle('hidden', movies.length > 0);
}

function showResults() {
  demoHome.classList.add('hidden');
  results.classList.remove('hidden');
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openDetails(movie) {
  const title = movie.Title || 'Untitled';
  const poster = movie.Poster && movie.Poster !== 'N/A'
    ? `<img class="detail-poster-img" src="${esc(movie.Poster)}" alt="${esc(title)} poster" onerror="this.remove();this.nextElementSibling.classList.remove('hidden')"><div class="detail-poster-fallback hidden"><b>${esc(title)}</b></div>`
    : `<div class="detail-poster-fallback"><b>${esc(title)}</b></div>`;
  $('#detail-content').innerHTML = `<div class="detail-layout"><div class="detail-poster">${poster}</div>
    <div class="detail-copy"><span class="detail-kicker">${esc(movie.Genre || 'FILM')}</span><h2>${esc(title)}</h2>
      <div class="detail-facts"><span>${esc(movie.Year || 'Year unknown')}</span><span>${esc(movie.Runtime && movie.Runtime !== 'N/A' ? movie.Runtime : '')}</span><span>★ ${esc(movie.imdbRating && movie.imdbRating !== 'N/A' ? movie.imdbRating : '—')}</span></div>
      <p>${esc(movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'Film details are not available yet.')}</p>
      <div class="detail-row"><b>DIRECTOR</b><span>${esc(movie.Director && movie.Director !== 'N/A' ? movie.Director : 'Unknown')}</span></div>
      <div class="detail-row"><b>STARRING</b><span>${esc(movie.Actors && movie.Actors !== 'N/A' ? movie.Actors : 'Unknown')}</span></div>
      ${movie.source ? `<a class="film-source" href="${esc(movie.source)}" target="_blank" rel="noreferrer">Film information: Studio Ghibli ↗</a>` : ''}
    </div></div>`;
  detail.showModal();
}

async function search(query) {
  const term = query.trim();
  if (!term) return;
  showResults();
  $('#results-heading').textContent = `Results for “${term}”`;
  $('#result-count').textContent = 'Searching…';
  grid.innerHTML = '<p class="loading">Looking through the film library…</p>';
  $('#empty-state').classList.add('hidden');

  if (!apiKey) {
    movies = DEMO_MOVIES.filter((movie) => movie.Title.toLowerCase().includes(term.toLowerCase()));
    renderResults();
    if (!movies.length) {
      $('#empty-title').textContent = 'That title is outside the demo';
      $('#empty-copy').textContent = 'Add an OMDb key in the top corner to search more films.';
    }
    return;
  }

  try {
    const response = await fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(apiKey)}&s=${encodeURIComponent(term)}&type=movie`);
    const data = await response.json();
    if (data.Response === 'False') throw new Error(data.Error || 'No films found. Try another title.');
    movies = (data.Search || []).map((movie) => ({ ...movie, Genre: 'Film' }));
    renderResults();
  } catch (error) {
    movies = [];
    renderResults();
    $('#empty-title').textContent = error.message === 'Failed to fetch' ? 'Could not reach the film library' : error.message;
    $('#empty-copy').textContent = error.message === 'Failed to fetch' ? 'Check your connection and try again.' : 'Try another title or check the spelling.';
  }
}

async function openMovie(movie) {
  if (!apiKey || movie.imdbID.startsWith('demo-')) return openDetails(movie);
  openDetails(movie);
  try {
    const response = await fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(apiKey)}&i=${encodeURIComponent(movie.imdbID)}&plot=short`);
    const data = await response.json();
    if (data.Response !== 'False') openDetails({ ...movie, ...data });
  } catch { /* Keep the useful search result details visible. */ }
}

function activateCard(event) {
  if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
  const card = event.target.closest('.movie-card');
  if (!card) return;
  if (event.type === 'keydown') event.preventDefault();
  const movie = [...DEMO_MOVIES, ...movies].find((item) => item.imdbID === card.dataset.id);
  if (movie) openMovie(movie);
}

form.addEventListener('submit', (event) => { event.preventDefault(); search(input.value); });
input.addEventListener('input', () => {
  if (!input.value.trim()) {
    results.classList.add('hidden');
    demoHome.classList.remove('hidden');
  }
});
demoGrid.addEventListener('click', activateCard);
demoGrid.addEventListener('keydown', activateCard);
grid.addEventListener('click', activateCard);
grid.addEventListener('keydown', activateCard);
$('#shelf-prev').addEventListener('click', () => demoGrid.scrollBy({ left: -300, behavior: 'smooth' }));
$('#shelf-next').addEventListener('click', () => demoGrid.scrollBy({ left: 300, behavior: 'smooth' }));
$('#featured-details').addEventListener('click', () => openDetails(DEMO_MOVIES[0]));
$('#api-button').addEventListener('click', () => { $('#api-key').value = apiKey; settings.showModal(); });
$('#settings-form').addEventListener('submit', (event) => {
  event.preventDefault();
  setKey($('#api-key').value.trim());
  settings.close();
  notify(apiKey ? 'OMDb key saved' : 'Demo mode enabled');
});
$('#clear-key').addEventListener('click', () => {
  $('#api-key').value = '';
  setKey('');
  settings.close();
  notify('Demo mode enabled');
});
document.querySelectorAll('.close-dialog').forEach((button) => button.addEventListener('click', () => button.closest('dialog').close()));
[detail, settings].forEach((dialog) => dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); }));

setKey(apiKey);
renderDemo();
