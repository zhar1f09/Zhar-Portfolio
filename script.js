// ── CONFIG ──
const DISCORD_ID = "1039160061689352294";

// 1. ALL images for the 3-box randomizer on the home page.
// ONLY put the actual work images here (remove the *1.png title cards)
const ALL_IMAGES = [
  "assets/Clothings2.png", 
  "assets/Clothings3.png",
  "assets/Clothings4.png",
  "assets/Graphics2.png",
  "assets/Graphics3.png",
  "assets/Graphics4.png",
  "assets/Graphics5.png",
  "assets/Development2.png",
  "assets/Modeling2.png"
];

// 2. The categories for work.html (These KEEP the *1.png files as covers)
const WORK_DATA = [
  {
    id: "clothing",
    name: "Clothing",
    cover: "assets/Clothings1.png", // This is the title card for the category
    images: [
      "assets/Clothings2.png", 
      "assets/Clothings3.png", 
      "assets/Clothings4.png"
    ]
  },
  {
    id: "graphics",
    name: "Graphics",
    cover: "assets/Graphics1.png", // Title card
    images: [
      "assets/Graphics2.png", 
      "assets/Graphics3.png", 
      "assets/Graphics4.png", 
      "assets/Graphics5.png"
    ]
  },
  {
    id: "development",
    name: "Development",
    cover: "assets/Development1.png", // Title card
    images: [
      "assets/Development2.png"
    ]
  },
  {
    id: "modeling",
    name: "3D Modeling",
    cover: "assets/Modeling1.png", // Title card
    images: [
      "assets/Modeling2.png"
    ]
  }
];

const TRACKS = [
  { title: "Clarity (VALORANT x BUNT. Remix)", artist: "Zedd, Foxes", cover: "assets/cover1.jpg", src: "music/song1.mp3" },
  { title: "Aku Dah Lupa", artist: "Mikky, Zia", cover: "assets/cover2.jpg", src: "music/song2.mp3" },
  { title: "Kasih Aba Aba", artist: "Naykilla, Tenxi, Jemsii", cover: "assets/cover3.jpg", src: "music/song3.mp3" }
];

// ── THEME & LANYARD ──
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

async function fetchLanyard() {
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
    const { data } = await res.json();
    if (!data) return;
    const avatarHash = data.discord_user.avatar;
    const ext = avatarHash?.startsWith('a_') ? 'gif' : 'png';
    const avatarUrl = avatarHash ? `https://cdn.discordapp.com/avatars/${DISCORD_ID}/${avatarHash}.${ext}?size=256` : `https://cdn.discordapp.com/embed/avatars/0.png`;
    
    ['nav-avatar', 'hero-avatar', 'profile-avatar'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.src = avatarUrl;
    });

    const statusDot = document.getElementById('status-dot');
    if (statusDot) {
      const colors = { online: '#23a55a', idle: '#f0b232', dnd: '#ed4245', offline: '#80848e' };
      statusDot.style.background = colors[data.discord_status] || colors.offline;
    }
  } catch (e) {}
}
fetchLanyard();
setInterval(fetchLanyard, 30000);

// ── HOME PAGE: 3-BOX GIF RANDOMIZER ──
const boxes = document.querySelectorAll('.featured-box');
if (boxes.length > 0) {
  // Initialize all boxes with a random image
  boxes.forEach(box => {
    const cur = box.querySelector('.img-current');
    const nxt = box.querySelector('.img-next');
    const randomImg = ALL_IMAGES[Math.floor(Math.random() * ALL_IMAGES.length)];
    
    cur.src = randomImg;
    nxt.src = randomImg;
    nxt.style.opacity = 0;
  });

  // Function to change one random box at a time
  function changeRandomBox() {
    const box = boxes[Math.floor(Math.random() * boxes.length)];
    const cur = box.querySelector('.img-current');
    const nxt = box.querySelector('.img-next');
    
    // Pick a new image that isn't the current one
    let newSrc = ALL_IMAGES[Math.floor(Math.random() * ALL_IMAGES.length)];
    while (newSrc === cur.src && ALL_IMAGES.length > 1) {
      newSrc = ALL_IMAGES[Math.floor(Math.random() * ALL_IMAGES.length)];
    }

    // Set the hidden top image to the new picture
    nxt.src = newSrc;
    
    // Trigger the fade effect
    setTimeout(() => {
      nxt.style.opacity = 1; // Fade in the new image over 1.5s
      
      // After fade completes, swap the base image and hide the top one again
      setTimeout(() => {
        cur.src = newSrc;
        nxt.style.opacity = 0;
      }, 1500); 
    }, 50);
  }

  // Change a random box every 2.5 seconds
  setInterval(changeRandomBox, 2500); 
}

// ── WORK PAGE: CATEGORY SYSTEM & LIGHTBOX ──
const categoryGrid = document.getElementById('categoryGrid');
let activeProject = null;
let activeIndex = 0;

if (categoryGrid) {
  categoryGrid.innerHTML = WORK_DATA.map(cat => `
    <div class="category-card" data-id="${cat.id}">
      <div class="category-visual">
        <img src="${cat.cover}" alt="${cat.name}">
      </div>
      <div class="category-info">
        <h3>${cat.name}</h3>
        <span class="work-arrow">→</span>
      </div>
    </div>
  `).join("");

  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      activeProject = WORK_DATA.find(w => w.id === card.dataset.id);
      activeIndex = 0;
      openLightbox();
    });
  });
}

function openLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
  updateModal();
}

function updateModal() {
  const img = document.getElementById('modalImage');
  const title = document.getElementById('modalTitle');
  const sub = document.getElementById('modalSub');
  
  if (!activeProject || !img) return;
  
  img.src = activeProject.images[activeIndex];
  title.textContent = activeProject.name;
  sub.textContent = `${activeIndex + 1} / ${activeProject.images.length}`;
  
  document.getElementById('modalPrev').disabled = activeIndex === 0;
  document.getElementById('modalNext').disabled = activeIndex === activeProject.images.length - 1;
}

function closeModal() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.classList.remove('open');
  document.body.style.overflow = '';
  activeProject = null;
}

document.getElementById('modalClose')?.addEventListener('click', closeModal);
document.getElementById('lightbox')?.addEventListener('click', e => {
  if (e.target.id === 'lightbox') closeModal();
});
document.getElementById('modalNext')?.addEventListener('click', () => {
  if (activeProject && activeIndex < activeProject.images.length - 1) {
    activeIndex++; updateModal();
  }
});
document.getElementById('modalPrev')?.addEventListener('click', () => {
  if (activeProject && activeIndex > 0) {
    activeIndex--; updateModal();
  }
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