// ── THEME TOGGLE ──
const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);
themeToggle.checked = root.getAttribute('data-theme') === 'light';

themeToggle.addEventListener('change', () => {
  const next = themeToggle.checked ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// ── MUSIC PLAYER (cycles through tracks, no loop) ──
const tracks = [
  {
    title: "Clarity (VALORANT x BUNT. Remix)",
    artist: "Zedd, Foxes",
    cover: "assets/cover1.jpg",
    src: "music/song1.mp3"
  },
  {
    title: "Aku Dah Lupa",
    artist: "Mikky, Zia",
    cover: "assets/cover2.jpg",
    src: "music/song2.mp3"
  },
  {
    title: "Kasih Aba Aba",
    artist: "Naykilla, Tenxi, Jemsii",
    cover: "assets/cover3.jpg",
    src: "music/song3.mp3"
  }
];

const audio = document.getElementById('mp-audio');
const playBtn = document.getElementById('mp-play');
const prevBtn = document.getElementById('mp-prev');
const nextBtn = document.getElementById('mp-next');
const titleEl = document.getElementById('mp-title');
const artistEl = document.getElementById('mp-artist');
const coverEl = document.getElementById('mp-cover');
const progressEl = document.getElementById('mp-progress');
const fillEl = document.getElementById('mp-fill');
const volSlider = document.getElementById('mp-vol-slider');
const volumeBtn = document.getElementById('mp-volume');

let currentIndex = 0;
let isPlaying = false;

function loadTrack(index) {
  const track = tracks[index];
  audio.src = track.src;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverEl.src = track.cover;
  audio.load();
}

function playTrack() {
  audio.play().catch(() => {});
  isPlaying = true;
  playBtn.textContent = '❚❚';
}

function pauseTrack() {
  audio.pause();
  isPlaying = false;
  playBtn.textContent = '▶';
}

function togglePlay() {
  if (isPlaying) pauseTrack();
  else playTrack();
}

// Next track (cycles)
function nextTrack() {
  currentIndex = (currentIndex + 1) % tracks.length;
  loadTrack(currentIndex);
  if (isPlaying) playTrack();
}

// Previous track (cycles)
function prevTrack() {
  currentIndex = (currentIndex - 1 + tracks.length) % tracks.length;
  loadTrack(currentIndex);
  if (isPlaying) playTrack();
}

// When track ends, go to next
audio.addEventListener('ended', nextTrack);

// Progress bar
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  fillEl.style.width = pct + '%';
});

progressEl.addEventListener('click', (e) => {
  if (!audio.duration) return;
  const rect = progressEl.getBoundingClientRect();
  const pct = (e.clientX - rect.left) / rect.width;
  audio.currentTime = pct * audio.duration;
});

// Volume
volSlider.addEventListener('input', (e) => {
  audio.volume = e.target.value;
});

volumeBtn.addEventListener('click', () => {
  audio.muted = !audio.muted;
  volumeBtn.textContent = audio.muted ? '🔇' : '🔊';
});

// Buttons
playBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);

// Initialize
loadTrack(0);
audio.volume = 0.5;