// ── CONFIG ──
const DISCORD_ID = "1039160061689352294";

// Put ALL your image paths here. Both the GIF effect and the Gallery will use this.
const ALL_IMAGES = [
  "assets/Graphics2.png",
  "assets/Graphics3.png",
  "assets/Graphics4.png",
  "assets/Clothings2.png",
  "assets/Clothings3.png",
  "assets/Development2.png"
];

const TRACKS = [
  { title: "Clarity (VALORANT x BUNT. Remix)", artist: "Zedd, Foxes", cover: "assets/cover1.jpg", src: "music/song1.mp3" },
  { title: "Aku Dah Lupa", artist: "Mikky, Zia", cover: "assets/cover2.jpg", src: "music/song2.mp3" },
  { title: "Kasih Aba Aba", artist: "Naykilla, Tenxi, Jemsii", cover: "assets/cover3.jpg", src: "music/song3.mp3" }
];

// ── THEME TOGGLE ──
const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);
if (themeToggle) themeToggle.checked = root.getAttribute('data-theme') === 'light';
themeToggle?.addEventListener('change', () => {
  const next = themeToggle.checked ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// ── LANYARD INTEGRATION ──
async function fetchLanyard() {
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
    const { data } = await res.json();
    if (!data) return;

    const avatarHash = data.discord_user.avatar;
    const ext = avatarHash?.startsWith('a_') ? 'gif' : 'png';
    const avatarUrl = avatarHash
      ? `https://cdn.discordapp.com/avatars/${DISCORD_ID}/${avatarHash}.${ext}?size=256`
      : `https://cdn.discordapp.com/embed/avatars/0.png`;

    const navAv = document.getElementById('nav-avatar');
    const heroAv = document.getElementById('hero-avatar');
    const profAv = document.getElementById('profile-avatar');
    
    if (navAv) navAv.src = avatarUrl;
    if (heroAv) heroAv.src = avatarUrl;
    if (profAv) profAv.src = avatarUrl;

    const statusDot = document.getElementById('status-dot');
    if (statusDot) {
      const colors = { online: '#23a55a', idle: '#f0b232', dnd: '#ed4245', offline: '#80848e' };
      statusDot.style.background = colors[data.discord_status] || colors.offline;
    }
  } catch (e) {}
}
fetchLanyard();
setInterval(fetchLanyard, 30000);

// ── HOME PAGE: RANDOM SLIDESHOW ──
const randomImg = document.getElementById('random-image');
if (randomImg && ALL_IMAGES.length > 0) {
  let currentIdx = 0;
  
  // Set initial image
  randomImg.src = ALL_IMAGES[0];

  setInterval(() => {
    // Pick a random image
    let nextIdx = Math.floor(Math.random() * ALL_IMAGES.length);
    // Make sure it's not the same as the current one
    while (nextIdx === currentIdx && ALL_IMAGES.length > 1) {
      nextIdx = Math.floor(Math.random() * ALL_IMAGES.length);
    }
    currentIdx = nextIdx;
    
    // Fade effect
    randomImg.style.opacity = 0;
    setTimeout(() => {
      randomImg.src = ALL_IMAGES[currentIdx];
      randomImg.style.opacity = 1;
    }, 500);
  }, 3000); // Changes image every 3 seconds
}

// ── WORK PAGE: GRID + LIGHTBOX ──
const allWorkGrid = document.getElementById('allWorkGrid');
let activeIndex = 0;

if (allWorkGrid) {
  // Populate the grid
  allWorkGrid.innerHTML = ALL_IMAGES.map((src, i) => `
    <div class="work-card" data-index="${i}">
      <img src="${src}" loading="lazy" alt="Work">
    </div>
  `).join("");

  // Click to open lightbox
  document.querySelectorAll('.work-card').forEach(card => {
    card.addEventListener('click', () => {
      activeIndex = Number(card.dataset.index);
      openLightbox();
    });
  });
}

function openLightbox() {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('modalImage');
  if (!lb || !img) return;
  
  img.src = ALL_IMAGES[activeIndex];
  document.getElementById('modalTitle').textContent = `Work ${activeIndex + 1} of ${ALL_IMAGES.length}`;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.classList.remove('open');
  document.body.style.overflow = '';
}

function nextImage() {
  activeIndex = (activeIndex + 1) % ALL_IMAGES.length;
  openLightbox();
}

function prevImage() {
  activeIndex = (activeIndex - 1 + ALL_IMAGES.length) % ALL_IMAGES.length;
  openLightbox();
}

document.getElementById('modalClose')?.addEventListener('click', closeModal);
document.getElementById('lightbox')?.addEventListener('click', e => {
  if (e.target.id === 'lightbox') closeModal();
});
document.getElementById('modalNext')?.addEventListener('click', nextImage);
document.getElementById('modalPrev')?.addEventListener('click', prevImage);
document.addEventListener('keydown', e => {
  if (!document.getElementById('lightbox')?.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft') prevImage();
  if (e.key === 'ArrowRight') nextImage();
});

// ── MUSIC PLAYER ──
const audio = document.getElementById('mp-audio');
const playBtn = document.getElementById('mp-play');

if (audio && playBtn) {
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
    const track = TRACKS[index];
    audio.src = track.src;
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;
    coverEl.src = track.cover;
    audio.load();
  }

  function playTrack() { audio.play().catch(() => {}); isPlaying = true; playBtn.textContent = '❚❚'; }
  function pauseTrack() { audio.pause(); isPlaying = false; playBtn.textContent = '▶'; }
  function togglePlay() { if (isPlaying) pauseTrack(); else playTrack(); }
  function nextTrack() { currentIndex = (currentIndex + 1) % TRACKS.length; loadTrack(currentIndex); if (isPlaying) playTrack(); }
  function prevTrack() { currentIndex = (currentIndex - 1 + TRACKS.length) % TRACKS.length; loadTrack(currentIndex); if (isPlaying) playTrack(); }

  audio.addEventListener('ended', nextTrack);
  audio.addEventListener('timeupdate', () => { if (audio.duration) fillEl.style.width = (audio.currentTime / audio.duration) * 100 + '%'; });
  
  progressEl?.addEventListener('click', (e) => {
    if (!audio.duration) return;
    const rect = progressEl.getBoundingClientRect();
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
  });
  
  volSlider?.addEventListener('input', (e) => { audio.volume = e.target.value; });
  volumeBtn?.addEventListener('click', () => { audio.muted = !audio.muted; volumeBtn.textContent = audio.muted ? '🔇' : '🔊'; });
  
  playBtn.addEventListener('click', togglePlay);
  nextBtn?.addEventListener('click', nextTrack);
  prevBtn?.addEventListener('click', prevTrack);

  loadTrack(0);
  audio.volume = 0.5;
}