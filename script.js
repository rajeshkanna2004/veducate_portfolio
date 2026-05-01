/* =============================================
   VEDUCATE — PREMIUM LANDING PAGE SCRIPTS
   ============================================= */

// ===== NAVBAR SCROLL =====
var nav = document.getElementById('nav');
window.addEventListener('scroll', function() {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== MOBILE NAV TOGGLE =====
var navToggle = document.getElementById('navToggle');
var navLinks = document.getElementById('navLinks');
if (navToggle) {
  navToggle.addEventListener('click', function() {
    navLinks.classList.toggle('open');
  });
}

// ===== SCROLL ANIMATIONS =====
var animEls = document.querySelectorAll('.anim');
function checkAnims() {
  var vh = window.innerHeight;
  for (var i = 0; i < animEls.length; i++) {
    var el = animEls[i];
    var rect = el.getBoundingClientRect();
    var delay = parseInt(el.getAttribute('data-delay')) || 0;
    if (rect.top < vh * 0.88) {
      setTimeout(function(e) { e.classList.add('visible'); }.bind(null, el), delay);
    }
  }
}
window.addEventListener('scroll', function() {
  requestAnimationFrame(checkAnims);
});
// Initial check
setTimeout(checkAnims, 100);

// ===== COUNTER ANIMATION =====
var counted = false;
function animateCounters() {
  if (counted) return;
  var cards = document.querySelectorAll('.outcome-num');
  if (!cards.length) return;
  var first = cards[0].getBoundingClientRect();
  if (first.top > window.innerHeight) return;
  counted = true;
  cards.forEach(function(el) {
    var target = parseInt(el.getAttribute('data-count'));
    if (target === 0) { el.textContent = '0'; return; }
    var duration = 2000;
    var start = performance.now();
    function tick(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
window.addEventListener('scroll', animateCounters);

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(function(a) {
  a.addEventListener('click', function(e) {
    var target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Close mobile nav if open
      if (navLinks) navLinks.classList.remove('open');
    }
  });
});

// ===== AUTO-SCROLL =====
var autoOn = false, autoRAF = null, speed = 0.7;
var btn = document.createElement('button');
btn.className = 'auto-scroll-btn';
btn.setAttribute('aria-label', 'Auto scroll');
btn.innerHTML = '<svg class="pi" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg><svg class="pa" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="5" y="4" width="4" height="16"/><rect x="15" y="4" width="4" height="16"/></svg>';
document.body.appendChild(btn);

function goScroll() {
  autoOn = true;
  btn.querySelector('.pi').style.display = 'none';
  btn.querySelector('.pa').style.display = 'block';
  function step() {
    if (!autoOn) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY >= max - 2) { noScroll(); return; }
    window.scrollBy(0, speed);
    autoRAF = requestAnimationFrame(step);
  }
  autoRAF = requestAnimationFrame(step);
}
function noScroll() {
  autoOn = false;
  btn.querySelector('.pi').style.display = 'block';
  btn.querySelector('.pa').style.display = 'none';
  if (autoRAF) { cancelAnimationFrame(autoRAF); autoRAF = null; }
}
function toggle() { if (autoOn) noScroll(); else goScroll(); }

btn.addEventListener('click', toggle);
window.addEventListener('wheel', function() { if (autoOn) noScroll(); }, { passive: true });
window.addEventListener('touchmove', function() { if (autoOn) noScroll(); }, { passive: true });
document.addEventListener('keydown', function(e) {
  if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggle(); }
});

// Auto-start after 4s
setTimeout(function() { if (window.scrollY < 10) goScroll(); }, 4000);

console.log('Veducate Premium v2.0 loaded');
