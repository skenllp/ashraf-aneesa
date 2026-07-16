// ---- Countdown target ----
const weddingDate = new Date("2026-08-17T11:00:00+05:30").getTime();

const cd = {
  days:  document.getElementById('cd-days'),
  hours: document.getElementById('cd-hours'),
  mins:  document.getElementById('cd-mins'),
  secs:  document.getElementById('cd-secs'),
};
function pad(n){ return String(n).padStart(2,'0'); }
function updateCountdown(){
  const dist = Math.max(0, weddingDate - Date.now());
  cd.days.textContent  = pad(Math.floor(dist/86400000));
  cd.hours.textContent = pad(Math.floor((dist%86400000)/3600000));
  cd.mins.textContent  = pad(Math.floor((dist%3600000)/60000));
  cd.secs.textContent  = pad(Math.floor((dist%60000)/1000));
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ---- Scroll progress ----
const progressBar = document.querySelector('.scroll-progress');
function updateProgress(){
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });

// ---- Reveal on scroll ----
const revealItems = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('is-visible'); });
}, { threshold: 0.16 });
revealItems.forEach(el => io.observe(el));

// ---- Gate open + Music autoplay ----
const openBtn  = document.getElementById('openGate');
const bgMusic  = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');

openBtn.addEventListener('click', () => {
  // Play music — triggered by user gesture so browsers allow it
  bgMusic.volume = 0.55;
  bgMusic.play().catch(() => {/* silently ignore if blocked */});

  document.body.classList.add('opened');
  document.body.classList.remove('locked');
  setTimeout(() => {
    document.getElementById('hero').scrollIntoView({ behavior: 'smooth' });
  }, 700);
});

// Music toggle button
musicBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
    musicBtn.classList.remove('paused');
  } else {
    bgMusic.pause();
    musicBtn.classList.add('paused');
  }
});

updateProgress();

// ---- Falling Particles (canvas) ----
(function(){
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas.getContext('2d');

  // Resize canvas to full viewport
  function resize(){
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Particle shapes: 'star' | 'petal' | 'dot'
  const SHAPES  = ['star', 'star', 'petal', 'dot'];
  const COLORS  = [
    'rgba(200,57,58,',    // red (gold equiv)
    'rgba(230,33,23,',    // bright red
    'rgba(245,235,230,',  // cream
  ];
  const COUNT   = 55;

  class Particle {
    constructor(fromTop){
      this.reset(fromTop);
    }
    reset(fromTop){
      this.x      = Math.random() * canvas.width;
      this.y      = fromTop ? -Math.random() * canvas.height : Math.random() * canvas.height;
      this.size   = 3 + Math.random() * 9;            // 3–12 px
      this.speedY = 0.4 + Math.random() * 0.9;        // fall speed
      this.speedX = (Math.random() - 0.5) * 0.4;      // slight drift
      this.rot    = Math.random() * Math.PI * 2;
      this.rotSpd = (Math.random() - 0.5) * 0.025;
      this.alpha  = 0.08 + Math.random() * 0.22;
      this.color  = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.shape  = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      this.wobble = Math.random() * Math.PI * 2;      // phase for horizontal sway
      this.wobbleSpd = 0.01 + Math.random() * 0.015;
    }
    update(){
      this.wobble += this.wobbleSpd;
      this.x      += this.speedX + Math.sin(this.wobble) * 0.5;
      this.y      += this.speedY;
      this.rot    += this.rotSpd;
      // recycle when off-screen
      if (this.y > canvas.height + 20) this.reset(true);
      if (this.x < -20 || this.x > canvas.width + 20) this.reset(true);
    }
    draw(){
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.fillStyle = this.color + this.alpha + ')';

      if (this.shape === 'star'){
        drawStar(ctx, 0, 0, 4, this.size / 2, this.size / 4.5);
      } else if (this.shape === 'petal'){
        drawPetal(ctx, 0, 0, this.size);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Draw a 4-pointed star (like the existing SVG star motif)
  function drawStar(ctx, cx, cy, spikes, outerR, innerR){
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++){
      const r     = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      if (i === 0) ctx.moveTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
      else         ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    }
    ctx.closePath();
    ctx.fill();
  }

  // Draw a simple teardrop petal
  function drawPetal(ctx, cx, cy, size){
    const h = size * 0.9, w = size * 0.38;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2);
    ctx.bezierCurveTo(cx + w, cy - h / 4, cx + w, cy + h / 3, cx, cy + h / 2);
    ctx.bezierCurveTo(cx - w, cy + h / 3, cx - w, cy - h / 4, cx, cy - h / 2);
    ctx.closePath();
    ctx.fill();
  }

  // Create particles spread across the screen initially
  const particles = Array.from({ length: COUNT }, () => new Particle(false));

  function animate(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();

})();
