/* ── CONFIGURATION ─────────────────────────── */
// Change your content here!
const CONFIG = {
  contactUrl: "https://discord.gg/GHYsrwvaN7",
  music: {
    url: "music/song1.mp3", // Your song
    title: "Clarity (VALORANT x BUNT. Remix)",
    artist: "Zedd, Foxes",
    artwork: "music/cover1.jpg" // Your cover image
  },
  reviews: [
    { quote: "Absolutely phenomenal! Great communication, excellent work, very detailed and skilled work.", name: "𝔊𝔯𝔵𝔶" },
    { quote: "Best banners I've ever commissioned, no idea what I'd do without them.", name: "jakeonlyiikes" },
    { quote: "Design turned out great, fast with real effort put in.", name: "Sitexyz" },
    { quote: "Very good banners, didn't even take long.", name: "Mounitan" },
    { quote: "Very fast and high quality images. Will definitely be back.", name: "Slikly" },
    { quote: "A talented designer. Unique approach, vibrant colors, eye catching graphics every time.", name: "Cosmic" }
  ],
  work: [
    {
      id: "clothing",
      name: "Clothing",
      desc: "Custom uniforms, shirts and full clothing sets.",
      items: [
        { title: "Clothing 1", src: "assets/Clothings2.png" },
        { title: "Clothing 2", src: "assets/Clothings3.png" },
        { title: "Clothing 3", src: "assets/Clothings4.png" }
      ]
    },
    {
      id: "graphics",
      name: "Graphics",
      desc: "Banners, posters, logos and GFX.",
      items: [
        { title: "Graphics 1", src: "assets/Graphics2.png" },
        { title: "Graphics 2", src: "assets/Graphics3.png" },
        { title: "Graphics 3", src: "assets/Graphics4.png" },
        { title: "Graphics 4", src: "assets/Graphics5.png" },
        { title: "Graphics 5", src: "assets/Graphics6.png" }
      ]
    },
    {
      id: "development",
      name: "Development",
      desc: "Custom bots and websites.",
      items: [
        { title: "Dev 1", src: "assets/Development2.png" }
      ]
    }
  ]
};

/* ── INITIALIZATION ─────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileMenu();
  initViewCounter();
  renderWork();
  renderReviews();
  initMusicPlayer();
  initRevealAnimations();
  initBackground();
  document.getElementById("year").textContent = new Date().getFullYear();
});

/* ── THEME TOGGLE ───────────────────────────── */
function initTheme() {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);
  
  themeToggle.checked = root.getAttribute("data-theme") === "light";
  themeToggle.addEventListener("change", () => {
    const next = themeToggle.checked ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    
    // Update background colors if fibers exists
    if (window.fibersInstance) {
      window.fibersInstance.set({ lightMode: next === "light", brightness: next === "light" ? 2.4 : 1.4 });
    }
  });
}

/* ── MOBILE MENU ────────────────────────────── */
function initMobileMenu() {
  const nav = document.querySelector(".nav");
  const btn = document.getElementById("menuToggle");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
}

/* ── VIEW COUNTER ───────────────────────────── */
function initViewCounter() {
  const key = "zhar_views";
  const seenKey = "zhar_seen";
  let views = parseInt(localStorage.getItem(key) || "0", 10);
  
  if (!sessionStorage.getItem(seenKey)) {
    views += 1;
    localStorage.setItem(key, String(views));
    sessionStorage.setItem(seenKey, "1");
  }
  document.getElementById("viewCount").textContent = views.toLocaleString();
}

/* ── WORK GRID & MODAL ──────────────────────── */
let activeFilter = "all";
let activeProject = null;
let activeIndex = 0;

function renderWork() {
  const filtersEl = document.getElementById("workFilters");
  const gridEl = document.getElementById("workGrid");
  
  // Render Filters
  const all = [{ id: "all", name: "All" }, ...CONFIG.work.map(w => ({ id: w.id, name: w.name }))];
  filtersEl.innerHTML = all.map(f =>
    `<button class="filter" data-filter="${f.id}" aria-pressed="${activeFilter === f.id}">${f.name}</button>`
  ).join("");
  
  filtersEl.querySelectorAll(".filter").forEach(btn => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      renderWork();
    });
  });

  // Render Grid
  const projects = activeFilter === "all" ? CONFIG.work : CONFIG.work.filter(w => w.id === activeFilter);
  gridEl.innerHTML = projects.map(project => `
    <div class="work-card reveal" data-project="${project.id}">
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

  gridEl.querySelectorAll(".work-card").forEach(card => {
    card.addEventListener("click", () => openProject(card.dataset.project));
  });

  // Re-trigger reveal animations
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } });
  }, { threshold: .1 });
  gridEl.querySelectorAll(".reveal").forEach(el => io.observe(el));
}

function openProject(id) {
  const project = CONFIG.work.find(w => w.id === id);
  if (!project) return;
  activeProject = project;
  activeIndex = 0;
  
  const lb = document.getElementById("lightbox");
  lb.classList.add("open");
  document.body.style.overflow = "hidden";
  updateModal();
  document.getElementById("modalClose").focus();
}

function updateModal() {
  if (!activeProject) return;
  const item = activeProject.items[activeIndex];
  
  document.getElementById("modalImage").src = item.src;
  document.getElementById("modalImage").alt = item.title;
  document.getElementById("modalTitle").textContent = item.title;
  document.getElementById("modalSub").textContent = `${activeProject.name} · ${activeIndex + 1} / ${activeProject.items.length}`;
  
  document.getElementById("modalPrev").disabled = activeIndex === 0;
  document.getElementById("modalNext").disabled = activeIndex === activeProject.items.length - 1;

  document.getElementById("modalThumbs").innerHTML = activeProject.items.map((it, i) => `
    <button class="thumb${i === activeIndex ? ' active' : ''}" data-index="${i}">
      <img src="${it.src}" alt="${it.title}">
    </button>
  `).join("");
  
  document.querySelectorAll(".thumb").forEach(t => {
    t.addEventListener("click", () => { activeIndex = Number(t.dataset.index); updateModal(); });
  });
}

function closeModal() {
  document.getElementById("lightbox").classList.remove("open");
  document.body.style.overflow = "";
  activeProject = null;
}

// Global Modal Listeners
document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("lightbox").addEventListener("click", e => {
  if (e.target.id === "lightbox") closeModal();
});
document.getElementById("modalPrev").addEventListener("click", () => {
  if (activeIndex > 0) { activeIndex--; updateModal(); }
});
document.getElementById("modalNext").addEventListener("click", () => {
  if (activeProject && activeIndex < activeProject.items.length - 1) { activeIndex++; updateModal(); }
});
document.addEventListener("keydown", e => {
  if (!document.getElementById("lightbox").classList.contains("open")) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowLeft") document.getElementById("modalPrev").click();
  if (e.key === "ArrowRight") document.getElementById("modalNext").click();
});

/* ── REVIEWS ────────────────────────────────── */
function renderReviews() {
  const escapeHTML = v => String(v).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  document.getElementById("reviewGrid").innerHTML = CONFIG.reviews.map(r => `
    <article class="review-card">
      <p class="stars" aria-label="5 out of 5 stars">★★★★★</p>
      <blockquote>“${escapeHTML(r.quote)}”</blockquote>
      <p class="reviewer">— ${escapeHTML(r.name)}</p>
    </article>
  `).join("");
}

/* ── MUSIC PLAYER & LOOP ────────────────────── */
function initMusicPlayer() {
  const audio = new Audio();
  const playBtn = document.getElementById("musicPlay");
  const stopBtn = document.getElementById("musicStop");
  const loopBtn = document.getElementById("musicLoop");
  const volSlider = document.getElementById("musicVolume");
  const progSlider = document.getElementById("musicProgress");
  const statusEl = document.getElementById("musicStatus");

  document.getElementById("musicTrack").textContent = CONFIG.music.title;
  document.getElementById("musicArtist").textContent = CONFIG.music.artist;
  document.getElementById("albumArt").src = CONFIG.music.artwork;

  // Load Saved Loop State from Session
  let isLooping = sessionStorage.getItem("zhar_loop") === "true";
  audio.loop = isLooping;
  loopBtn.style.color = isLooping ? "var(--accent)" : "var(--text)";

  loopBtn.addEventListener("click", () => {
    audio.loop = !audio.loop;
    sessionStorage.setItem("zhar_loop", audio.loop);
    loopBtn.style.color = audio.loop ? "var(--accent)" : "var(--text)";
    loopBtn.title = audio.loop ? "Loop: ON" : "Loop: OFF";
  });

  if (CONFIG.music.url) {
    audio.src = CONFIG.music.url;
    audio.preload = "none";
    audio.volume = Number(volSlider.value) / 100;
    playBtn.disabled = false;
    stopBtn.disabled = false;
    volSlider.disabled = false;
    statusEl.textContent = "";

    playBtn.addEventListener("click", async () => {
      try { 
        await audio.play(); 
        statusEl.textContent = ""; 
        playBtn.textContent = "❚❚"; 
      } catch { 
        statusEl.textContent = "Could not play this track."; 
      }
    });

    stopBtn.addEventListener("click", () => { 
      audio.pause(); 
      audio.currentTime = 0; 
      playBtn.textContent = "▶"; 
    });

    audio.addEventListener("loadedmetadata", () => {
      progSlider.max = String(audio.duration);
      progSlider.disabled = !Number.isFinite(audio.duration);
    });
    
    audio.addEventListener("timeupdate", () => progSlider.value = String(audio.currentTime));
    audio.addEventListener("error", () => statusEl.textContent = "Could not load this track.");
    progSlider.addEventListener("input", () => audio.currentTime = Number(progSlider.value));
    
    volSlider.addEventListener("input", () => {
      audio.volume = Number(volSlider.value) / 100;
      document.getElementById("volumeValue").textContent = volSlider.value;
    });
  }
}

/* ── ANIMATIONS ─────────────────────────────── */
function initRevealAnimations() {
  const ro = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); ro.unobserve(e.target); } });
  }, { threshold: .1 });
  document.querySelectorAll(".reveal").forEach(el => ro.observe(el));
}

/* ── BACKGROUND FIBERS ──────────────────────── */
function initBackground() {
  if (window.GhostFibers) {
    const bg = document.getElementById("bg-fibers");
    window.fibersInstance = GhostFibers(bg, {
      glowColor: "#E74C3C",
      secondaryColor: "#ff6b5a",
      lineColor: "#ffb3a8",
      layers: 3,
      twist: 1.2,
      threads: 72,
      fiberStyle: "dots",
      depthOfField: 0.85,
      hoverEffect: "focus",
      intro: true,
      mouseInteraction: true,
      glow: 1.2,
      vignette: 0.25,
      lightMode: false,
      brightness: 1.4
    });
  }
}