// ========== PARTICLES ==========
function createParticles(containerId, count = 25) {
  const container = document.getElementById(containerId);
  if (!container) return;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'fp';
    p.style.left = Math.random() * 100 + '%';
    p.style.top = (40 + Math.random() * 60) + '%';
    p.style.animationDelay = Math.random() * 10 + 's';
    p.style.animationDuration = (8 + Math.random() * 6) + 's';
    p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
    container.appendChild(p);
  }
}
createParticles('arrivalParticles');
createParticles('ctaParticles');

// ========== SCROLL-TRIGGERED ANIMATIONS ==========
const narrativeBlocks = document.querySelectorAll('.narrative-block');
const chapters = document.querySelectorAll('.chapter');
const chapterNum = document.getElementById('chapterNum');
const chapterProgress = document.querySelector('.chapter-progress');
const totalChapters = chapters.length;
const circumference = 2 * Math.PI * 28; // ~176

function updateNarrativeBlocks() {
  const vh = window.innerHeight;
  narrativeBlocks.forEach(block => {
    const rect = block.getBoundingClientRect();
    const enterThreshold = vh * 0.78;
    const exitThreshold = vh * 0.15;

    if (rect.top < enterThreshold && rect.bottom > exitThreshold) {
      block.classList.add('visible');
      block.classList.remove('exiting');
    } else if (rect.bottom <= exitThreshold) {
      block.classList.remove('visible');
      block.classList.add('exiting');
    } else {
      block.classList.remove('visible', 'exiting');
    }
  });
}

function updateChapterIndicator() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = Math.min(scrollTop / docHeight, 1);

  // Find current chapter
  let currentChapter = 1;
  chapters.forEach((ch, i) => {
    const rect = ch.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.5) {
      currentChapter = i + 1;
    }
  });

  chapterNum.textContent = currentChapter;
  const offset = circumference - (currentChapter / totalChapters) * circumference;
  chapterProgress.style.strokeDashoffset = offset;
}

function updateKenBurns() {
  chapters.forEach(ch => {
    const rect = ch.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      ch.classList.add('in-view');
    } else {
      ch.classList.remove('in-view');
    }
  });
}

// Throttled scroll handler
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateNarrativeBlocks();
      updateChapterIndicator();
      updateKenBurns();
      ticking = false;
    });
    ticking = true;
  }
});

// Initial call
updateNarrativeBlocks();
updateChapterIndicator();
updateKenBurns();

// ========== INFO MODAL ==========
const infoBtn = document.getElementById('infoBtn');
const infoModal = document.getElementById('infoModal');
const infoClose = document.getElementById('infoClose');

infoBtn.addEventListener('click', () => infoModal.classList.add('open'));
infoClose.addEventListener('click', () => infoModal.classList.remove('open'));
infoModal.addEventListener('click', (e) => {
  if (e.target === infoModal) infoModal.classList.remove('open');
});

// ========== KEYBOARD ==========
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') infoModal.classList.remove('open');
  if (e.key === ' ') { e.preventDefault(); toggleAutoScroll(); }
});

// ========== AUTO-SCROLL ==========
let autoScrollActive = false;
let autoScrollRAF = null;
let scrollSpeed = 40; // pixels per frame (~48px/sec at 60fps)
let userScrollTimeout = null;

// Create play/pause button
const playBtn = document.createElement('button');
playBtn.id = 'autoScrollBtn';
playBtn.className = 'auto-scroll-btn';
playBtn.innerHTML = `<svg class="play-icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg><svg class="pause-icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="5" y="4" width="4" height="16"/><rect x="15" y="4" width="4" height="16"/></svg>`;
document.body.appendChild(playBtn);

// Inject styles for the button
const autoStyle = document.createElement('style');
autoStyle.textContent = `
.auto-scroll-btn{position:fixed;bottom:40px;right:40px;z-index:100;width:56px;height:56px;border-radius:50%;border:1px solid rgba(212,175,55,0.4);background:rgba(10,10,10,0.7);backdrop-filter:blur(10px);color:#D4AF37;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.4s ease}
.auto-scroll-btn:hover{background:rgba(212,175,55,0.1);border-color:#D4AF37;transform:scale(1.05)}
.auto-scroll-btn.playing .play-icon{display:none!important}
.auto-scroll-btn.playing .pause-icon{display:block!important}
.auto-scroll-btn:not(.playing) .play-icon{display:block!important}
.auto-scroll-btn:not(.playing) .pause-icon{display:none!important}
`;
document.head.appendChild(autoStyle);

function startAutoScroll() {
  autoScrollActive = true;
  playBtn.classList.add('playing');
  function step() {
    if (!autoScrollActive) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY >= maxScroll - 1) {
      stopAutoScroll();
      return;
    }
    window.scrollBy(0, scrollSpeed);
    autoScrollRAF = requestAnimationFrame(step);
  }
  autoScrollRAF = requestAnimationFrame(step);
}

function stopAutoScroll() {
  autoScrollActive = false;
  playBtn.classList.remove('playing');
  if (autoScrollRAF) { cancelAnimationFrame(autoScrollRAF); autoScrollRAF = null; }
}

function toggleAutoScroll() {
  if (autoScrollActive) stopAutoScroll(); else startAutoScroll();
}

playBtn.addEventListener('click', toggleAutoScroll);

// Pause on manual scroll (wheel/touch)
let isAutoScrolling = false;
window.addEventListener('wheel', () => { if (autoScrollActive) stopAutoScroll(); }, { passive: true });
window.addEventListener('touchmove', () => { if (autoScrollActive) stopAutoScroll(); }, { passive: true });

// Auto-start after 3 seconds
setTimeout(() => { if (window.scrollY < 10) startAutoScroll(); }, 3000);
