// ── CONFIG ──
const DISCORD_ID = "1039160061689352294"; // Your Discord ID

const WORK_DATA = [
  {
    id: "graphics",
    name: "Graphics",
    desc: "Banners, logos, and brand kits.",
    items: [
      { title: "Banner Set", src: "assets/Graphics2.png" },
      { title: "Logo Design", src: "assets/Graphics3.png" },
      { title: "Brand Kit", src: "assets/Graphics4.png" }
    ]
  },
  {
    id: "clothing",
    name: "Clothing",
    desc: "Full sets or individual pieces.",
    items: [
      { title: "Uniform Pack", src: "assets/Clothings2.png" },
      { title: "Casual Wear", src: "assets/Clothings3.png" }
    ]
  },
  {
    id: "development",
    name: "Development",
    desc: "Custom bots and websites.",
    items: [
      { title: "Discord Bot", src: "assets/Development2.png" }
    ]
  }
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
themeToggle.checked = root.getAttribute('data-theme') === 'light';
themeToggle.addEventListener('change', () => {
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
    const isAnimated = avatarHash?.startsWith('a_');
    const ext = isAnimated ? 'gif' : 'png';
    const avatarUrl = avatarHash
      ? `https://cdn.discordapp.com/avatars/${DISCORD_ID}/${avatarHash}.${ext}?size=256`
      : `https://cdn.discordapp.com/embed/avatars/0.png`;

    // Update all avatars on the page
    document.getElementById('nav-avatar').src = avatarUrl;
    document.getElementById('hero-avatar').src = avatarUrl;
    document.getElementById('profile-avatar').src = avatarUrl;

    // Update status dot color
    const statusDot = document.getElementById('status-dot');
    const status = data.discord_status; // online, idle, dnd, offline
    const colors = { online: '#23a55a', idle: '#f0b232', dnd: '#ed4245', offline: '#80848e' };
    statusDot.style.background = colors[status] || colors.offline;

  } catch (e) {
    console.warn("Lanyard fetch failed", e);
  }
}
fetchLanyard();
setInterval(fetchLanyard, 30000); // refresh every 30s

// ── WORK GALLERY ──
let activeFilter = "all";
let activeProject = null;
let activeIndex = 0;

function renderWork() {
  const filtersEl = document.getElementById('workFilters');
  const gridEl = document.getElementById('workGrid');
  if (!filtersEl || !gridEl) return;

  const all = [{ id: "all", name: "All" }, ...WORK_DATA.map(w => ({ id: w.id, name: w.name }))];
  filtersEl.innerHTML = all.map(f =>
    `<button class="filter" data-filter="${f.id}" aria-pressed="${activeFilter === f.id}">${f.name}</button>`
  ).join("");

  filtersEl.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      renderWork();
    });
  });

  const projects = activeFilter === "all" ? WORK_DATA : WORK_DATA.filter(w => w.id === activeFilter);
  gridEl.innerHTML = projects.map(project => `
    <div class="work-card" data-project="${project.id}">
      <div class="work-visual">
        <img src="${project.items[0].src}" alt="${project.name}" loading="lazy">
      </div>
      <div class="work-meta">
        <div>
          <strong>${project.name}</strong>
          <small>${project.items.length} pieces · ${project.desc}</small>
        </div>
        <span class="work-arrow">→</span>
      </div>
    </div>
  `).join("");

  gridEl.querySelectorAll('.work-card').forEach(card => {
    card.addEventListener('click', () => openProject(card.dataset.project));
  });
}

function openProject(id) {
  const project = WORK_DATA.find(w => w.id === id);
  if (!project) return;
  activeProject = project;
  activeIndex = 0;
  const lb = document.getElementById('lightbox');
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
  updateModal();
}

function updateModal() {
  if (!activeProject) return;
  const item = activeProject.items[activeIndex];
  document.getElementById('modalImage').src = item.src;
  document.getElementById('modalTitle').textContent = item.title;
  document.getElementById('modalSub').textContent = `${activeProject.name} · ${activeIndex + 1} / ${activeProject.items.length}`;
  document.getElementById('modalPrev').disabled = activeIndex === 0;
  document.getElementById('modalNext').disabled = activeIndex === activeProject.items.length - 1;

  document.getElementById('modalThumbs').innerHTML = activeProject.items.map((it, i) => `
    <button class="thumb${i === activeIndex ? ' active' : ''}" data-index="${i}">
      <img src="${it.src}" alt="${it.title}">
    </button>
  `).join("");

  document.querySelectorAll('.thumb').forEach(t => {
    t.addEventListener('click', () => { activeIndex = Number(t.dataset.index); updateModal(); });
  });
}

function closeModal() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
  activeProject = null;
}

// Modal controls
document.getElementById('modalClose')?.addEventListener('click', closeModal);
document.getElementById('lightbox')?.addEventListener('click', e => {
  if (e.target.id === 'lightbox') closeModal();
});
document.getElementById('modalPrev')?.addEventListener('click', () => {
  if (activeIndex > 0) { activeIndex--; updateModal(); }
});
document.getElementById('modalNext')?.addEventListener('click', () => {
  if (activeProject && activeIndex < activeProject.items.length - 1) { activeIndex++; updateModal(); }
});
document.addEventListener('keydown', e => {
  const lb = document.getElementById('lightbox');
  if (!lb?.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft') document.getElementById('modalPrev')?.click();
  if (e.key === 'ArrowRight') document.getElementById('modalNext')?.click();
});

// Initialize Work
renderWork();

// ── MUSIC PLAYER ──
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
  const track = TRACKS[index];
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

function nextTrack() {
  currentIndex = (currentIndex + 1) % TRACKS.length;
  loadTrack(currentIndex);
  if (isPlaying) playTrack();
}

function prevTrack() {
  currentIndex = (currentIndex - 1 + TRACKS.length) % TRACKS.length;
  loadTrack(currentIndex);
  if (isPlaying) playTrack();
}

audio.addEventListener('ended', nextTrack);
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  fillEl.style.width = (audio.currentTime / audio.duration) * 100 + '%';
});
progressEl.addEventListener('click', (e) => {
  if (!audio.duration) return;
  const rect = progressEl.getBoundingClientRect();
  audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
});
volSlider.addEventListener('input', (e) => { audio.volume = e.target.value; });
volumeBtn.addEventListener('click', () => {
  audio.muted = !audio.muted;
  volumeBtn.textContent = audio.muted ? '🔇' : '🔊';
});
playBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);

// Init
loadTrack(0);
audio.volume = 0.5;