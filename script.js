const photoNumbers = Array.from({ length: 43 }, (_, index) => index + 2);
const notes = [
  "这一刻被留下来，是因为它足够普通，也足够值得以后反复想起。",
  "护理三班的日常，往往就在这样不经意的镜头里变得很有重量。",
  "照片会记住站位、笑容和光线，也会记住那天我们在一起。",
  "很多年后再看，也许先想起的不是场景，而是身边同学当时的表情。",
  "把一段青春收进图片里，是毕业回忆录最安静也最可靠的保存方式。",
  "那些一起走过的课业、实训和闲聊，都在这张照片背后继续存在。"
];
const tags = ["课堂片段", "班级日常", "同窗合影", "青春留影", "毕业时刻", "护理记忆"];
const sizes = ["square", "tall", "wide", "square", "square", "tall"];

const memories = photoNumbers.map((number, index) => ({
  id: number,
  src: number === 3 || number === 14 ? `${number}.jpeg` : `${number}.jpg`,
  title: `回忆碎片 ${String(index + 1).padStart(2, "0")}`,
  tag: tags[index % tags.length],
  note: notes[index % notes.length]
}));

const footerDate = document.getElementById("footerDate");
const revealElements = document.querySelectorAll(".reveal");
const wallGrid = document.getElementById("memoryWallGrid");
const shuffleWallButton = document.getElementById("shuffleWall");

const spotlightImage = document.getElementById("spotlightImage");
const spotlightCounter = document.getElementById("spotlightCounter");
const spotlightTitle = document.getElementById("spotlightTitle");
const spotlightNote = document.getElementById("spotlightNote");
const openSpotlight = document.getElementById("openSpotlight");
const openCurrent = document.getElementById("openCurrent");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxNote = document.getElementById("lightboxNote");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const lightboxPanel = document.querySelector(".lightbox-panel");

const state = {
  order: memories.map((_, index) => index),
  current: 0,
  lightboxOpen: false
};

function formatCounter(index) {
  return `回忆 ${String(index + 1).padStart(2, "0")} / ${memories.length}`;
}

function getRotation(position) {
  const rotationMap = [-2.2, 1.6, -1.2, 2.1, -1.8, 1.2, -0.8, 1.9];
  return rotationMap[position % rotationMap.length];
}

function updateSpotlight(index) {
  const memory = memories[index];
  state.current = index;

  if (spotlightImage) {
    spotlightImage.src = memory.src;
    spotlightImage.alt = `${memory.title} 聚焦预览`;
  }

  if (spotlightCounter) {
    spotlightCounter.textContent = formatCounter(index);
  }

  if (spotlightTitle) {
    spotlightTitle.textContent = `${memory.title} · ${memory.tag}`;
  }

  if (spotlightNote) {
    spotlightNote.textContent = memory.note;
  }

  const cards = wallGrid ? wallGrid.querySelectorAll(".memory-card") : [];
  cards.forEach((card) => {
    card.classList.toggle("is-current", Number(card.dataset.index) === index);
  });
}

function renderWall() {
  if (!wallGrid) {
    return;
  }

  wallGrid.innerHTML = "";
  const fragment = document.createDocumentFragment();

  state.order.forEach((memoryIndex, position) => {
    const memory = memories[memoryIndex];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.dataset.index = String(memoryIndex);
    card.dataset.size = sizes[position % sizes.length];
    card.style.setProperty("--rotate", `${getRotation(position)}deg`);
    card.setAttribute("aria-label", `查看${memory.title}`);

    const image = document.createElement("img");
    image.src = memory.src;
    image.alt = memory.title;
    image.loading = "lazy";

    const meta = document.createElement("div");
    meta.className = "memory-meta";
    meta.innerHTML = `<strong>${memory.title}</strong><span>${memory.tag}</span>`;

    card.append(image, meta);
    card.addEventListener("mouseenter", () => updateSpotlight(memoryIndex));
    card.addEventListener("focus", () => updateSpotlight(memoryIndex));
    card.addEventListener("click", () => openLightbox(memoryIndex));
    fragment.appendChild(card);
  });

  wallGrid.appendChild(fragment);
  updateSpotlight(state.current);
}

function shuffleWall() {
  for (let index = state.order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [state.order[index], state.order[swapIndex]] = [state.order[swapIndex], state.order[index]];
  }

  renderWall();
}

function updateLightbox(index) {
  const memory = memories[index];

  if (lightboxImage) {
    lightboxImage.src = memory.src;
    lightboxImage.alt = `${memory.title} 大图预览`;
  }

  if (lightboxCounter) {
    lightboxCounter.textContent = formatCounter(index);
  }

  if (lightboxTitle) {
    lightboxTitle.textContent = `${memory.title} · ${memory.tag}`;
  }

  if (lightboxNote) {
    lightboxNote.textContent = memory.note;
  }
}

function openLightbox(index) {
  state.current = index;
  updateSpotlight(index);
  updateLightbox(index);

  if (lightbox) {
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    state.lightboxOpen = true;
  }
}

function closeLightbox() {
  if (lightbox) {
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    state.lightboxOpen = false;
  }
}

function navigateLightbox(step) {
  const currentOrderIndex = state.order.indexOf(state.current);
  const nextOrderIndex = (currentOrderIndex + step + state.order.length) % state.order.length;
  const nextMemoryIndex = state.order[nextOrderIndex];
  openLightbox(nextMemoryIndex);
}

if (shuffleWallButton) {
  shuffleWallButton.addEventListener("click", shuffleWall);
}

if (openSpotlight) {
  openSpotlight.addEventListener("click", () => openLightbox(state.current));
}

if (openCurrent) {
  openCurrent.addEventListener("click", () => openLightbox(state.current));
}

if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}

if (lightboxPrev) {
  lightboxPrev.addEventListener("click", () => navigateLightbox(-1));
}

if (lightboxNext) {
  lightboxNext.addEventListener("click", () => navigateLightbox(1));
}

if (lightbox) {
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
}

if (lightboxPanel) {
  lightboxPanel.addEventListener("click", (event) => {
    event.stopPropagation();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.lightboxOpen) {
    closeLightbox();
  }

  if (event.key === "ArrowLeft") {
    if (state.lightboxOpen) {
      navigateLightbox(-1);
    }
  }

  if (event.key === "ArrowRight") {
    if (state.lightboxOpen) {
      navigateLightbox(1);
    }
  }
});

if (footerDate) {
  const today = new Date();
  footerDate.textContent = `页面生成于 ${today.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  })}`;
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.14
});

revealElements.forEach((element) => observer.observe(element));
renderWall();

