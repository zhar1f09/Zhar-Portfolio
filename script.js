// ==========================================
// 1. CODE PROTECTION (Anti-Theft)
// ==========================================
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('copy', e => e.preventDefault());
document.addEventListener('cut', e => e.preventDefault());
document.addEventListener('dragstart', e => e.preventDefault());
document.addEventListener('keydown', function(e) {
  if (e.key === "F12" || e.keyCode === 123) { e.preventDefault(); return false; }
  if ((e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i')) || (e.metaKey && e.altKey && (e.key === 'I' || e.key === 'i'))) { e.preventDefault(); return false; }
  if ((e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j')) || (e.metaKey && e.altKey && (e.key === 'J' || e.key === 'j'))) { e.preventDefault(); return false; }
  if ((e.ctrlKey && e.shiftKey && (e.key === 'C' || e.key === 'c')) || (e.metaKey && e.altKey && (e.key === 'C' || e.key === 'c'))) { e.preventDefault(); return false; }
  if ((e.ctrlKey && (e.key === 'U' || e.key === 'u')) || (e.metaKey && e.altKey && (e.key === 'U' || e.key === 'u'))) { e.preventDefault(); return false; }
});

// ==========================================
// 2. INITIALIZE FIBERS BACKGROUND
// ==========================================
if (window.GhostFibers) {
  GhostFibers(document.getElementById("bg-fibers"), {
    glowColor: "#E74C3C", // Accent color
    layers: 3,
    twist: 1.2,
    threads: 72,
    fiberStyle: "dots",
    depthOfField: 0.85,
    hoverEffect: "focus",
    intro: true,
    mouseInteraction: true,
    glow: 1.2,
    vignette: 0.15,
    brightness: 3
  });
}

// ==========================================
// 3. REVEAL ANIMATIONS
// ==========================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ==========================================
// 4. PROMO BANNER
// ==========================================
const promoBanner = document.getElementById("promoBanner");
const closePromo = document.getElementById("closePromo");
if (closePromo) {
  closePromo.addEventListener("click", () => {
    promoBanner.style.display = "none";
  });
}

// ==========================================
// 5. MUSIC PLAYER
// ==========================================
const audio = new Audio();
const playBtn = document.getElementById("musicPlay");
const stopBtn = document.getElementById("musicStop");
const volumeSlider = document.getElementById("musicVolume");

const musicTrack = {
  title: "Clarity (VALORANT x BUNT. Remix)",
  artist: "Zedd, Foxes",
  src: "music/song1.mp3", // Ensure you have this file
  art: "music/cover1.jpg" // Ensure you have this file
};

document.getElementById("musicTrack").textContent = musicTrack.title;
document.getElementById("musicArtist").textContent = musicTrack.artist;
document.getElementById("albumArt").src = musicTrack.art;
audio.src = musicTrack.src;
audio.volume = 0.5;

playBtn.addEventListener("click", () => {
  if (audio.paused) {
    audio.play().catch(() => alert("Music file not found."));
    playBtn.textContent = "❚❚";
  } else {
    audio.pause();
    playBtn.textContent = "▶";
  }
});

stopBtn.addEventListener("click", () => {
  audio.pause();
  audio.currentTime = 0;
  playBtn.textContent = "▶";
});

volumeSlider.addEventListener("input", (e) => {
  audio.volume = e.target.value / 100;
});

// ==========================================
// 6. PROJECT GALLERY (MODAL)
// ==========================================
const projectsData = {
  "graphics": {
    title: "Graphics Design",
    images: [
      "assets/Graphics2.png", "assets/Graphics3.png", 
      "assets/Graphics4.png", "assets/Graphics5.png", 
      "assets/Graphics6.png"
    ]
  },
  "clothing": {
    title: "Clothing Design",
    images: [
      "assets/Clothings2.png", "assets/Clothings3.png", 
      "assets/Clothings4.png"
    ]
  },
  "development": {
    title: "Development",
    images: ["assets/Development2.png"]
  },
  "modeling": {
    title: "3D Modeling",
    images: ["assets/Modeling2.png"]
  }
};

// Render Project Cards
const projectGrid = document.getElementById("projectGrid");
projectGrid.innerHTML = Object.keys(projectsData).map(key => {
  const cat = projectsData[key];
  return `
    <div class="project-card" data-cat="${key}">
      <div class="project-img-wrap">
        <img src="assets/${key}1.png" alt="${cat.title}" onerror="this.src='https://placehold.co/600x400/222/fff?text=No+Image'">
        <span class="project-badge">${cat.images.length} Items</span>
      </div>
      <div class="project-info">
        <h3>${cat.title}</h3>
      </div>
    </div>
  `;
}).join("");

// Modal Logic
const modal = document.getElementById("galleryModal");
const galleryTitle = document.getElementById("galleryTitle");
const galleryImage = document.getElementById("galleryImage");
const galleryCounter = document.getElementById("galleryCounter");
const galleryThumbs = document.getElementById("galleryThumbs");
const btnPrev = document.getElementById("galleryPrev");
const btnNext = document.getElementById("galleryNext");
const btnClose = document.getElementById("galleryClose");
const backdrop = document.getElementById("galleryBackdrop");

let currentCat = null;
let currentIdx = 0;

projectGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".project-card");
  if (!card) return;
  
  currentCat = card.dataset.cat;
  currentIdx = 0;
  openGallery();
});

function openGallery() {
  const cat = projectsData[currentCat];
  modal.classList.add("open");
  galleryTitle.textContent = cat.title;
  
  // Render thumbs
  galleryThumbs.innerHTML = cat.images.map((src, i) => `
    <img src="${src}" data-idx="${i}" class="${i === 0 ? 'active' : ''}">
  `).join("");
  
  updateGallery();
}

function updateGallery() {
  const cat = projectsData[currentCat];
  const imgSrc = cat.images[currentIdx];
  galleryImage.src = imgSrc;
  galleryCounter.textContent = `${currentIdx + 1} / ${cat.images.length}`;
  
  // Update thumbs
  document.querySelectorAll(".gallery-thumbs img").forEach((thumb, i) => {
    thumb.classList.toggle("active", i === currentIdx);
  });
}

btnNext.addEventListener("click", () => {
  const len = projectsData[currentCat].images.length;
  currentIdx = (currentIdx + 1) % len;
  updateGallery();
});

btnPrev.addEventListener("click", () => {
  const len = projectsData[currentCat].images.length;
  currentIdx = (currentIdx - 1 + len) % len;
  updateGallery();
});

galleryThumbs.addEventListener("click", (e) => {
  if (e.target.tagName === "IMG") {
    currentIdx = parseInt(e.target.dataset.idx);
    updateGallery();
  }
});

function closeGallery() {
  modal.classList.remove("open");
}
btnClose.addEventListener("click", closeGallery);
backdrop.addEventListener("click", closeGallery);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeGallery();
});

// ==========================================
// 7. REVIEWS (JSONBin Integration)
// ==========================================
const reviewGrid = document.getElementById("reviewGrid");

// Replace this URL with your actual JSONBin endpoint
const JSONBIN_URL = "https://api.jsonbin.io/v3/b/YOUR_BIN_ID/latest";
const JSONBIN_KEY = "$2b$10$YOUR_MASTER_KEY"; // Optional if public

const fallbackReviews = [
  {
    name: "𝔊𝔯𝔵𝔶",
    avatar: "https://cdn.discordapp.com/embed/avatars/0.png",
    stars: 5,
    text: "Absolutely phenomenal! Great communication, excellent work...",
    date: new Date().toISOString()
  }
];

async function loadReviews() {
  try {
    const res = await fetch(JSONBIN_URL, {
      headers: JSONBIN_KEY ? { "X-Master-Key": JSONBIN_KEY } : {}
    });
    if (!res.ok) throw new Error("Failed to fetch");
    const data = await res.json();
    renderReviews(data.record.reviews || fallbackReviews);
  } catch (err) {
    console.warn("Using fallback reviews:", err);
    renderReviews(fallbackReviews);
  }
}

function renderReviews(reviews) {
  reviewGrid.innerHTML = reviews.map(r => `
    <div class="review-card">
      <div class="review-top">
        <div class="review-user">
          <img src="${r.avatar}" alt="${r.name}">
          <div>
            <h4>${r.name}</h4>
            <span>Client - Nocturne Designs</span>
          </div>
        </div>
        <div class="review-stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
      </div>
      <p class="review-text">"${r.text}"</p>
      <div class="review-date">${new Date(r.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>
    </div>
  `).join("");
}

loadReviews();

// ==========================================
// 8. VIEW COUNTER (LocalStorage)
// ==========================================
const viewCountEl = document.getElementById("viewCount");
let views = parseInt(localStorage.getItem("zhar_views") || "0");
views++;
localStorage.setItem("zhar_views", views);
viewCountEl.textContent = views.toLocaleString();