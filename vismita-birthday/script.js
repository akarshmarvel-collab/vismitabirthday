// =========================================================
// Happy Birthday, Vismita — interaction layer
// =========================================================
(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. SCROLL PROGRESS BAR
  --------------------------------------------------------- */
  const scrollBar = document.getElementById('scrollBar');
  function updateScrollProgress(){
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
    scrollBar.style.width = `${Math.min(1, Math.max(0, scrolled)) * 100}%`;
  }
  document.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  document.getElementById('scrollCue')?.addEventListener('click', () => {
    document.getElementById('cake-section')?.scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------------------------------------------------------
     2. SCROLL REVEAL (IntersectionObserver)
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------------------------------------------------------
     3. AMBIENT STARFIELD (background canvas)
  --------------------------------------------------------- */
  const starCanvas = document.getElementById('starfield');
  const starCtx = starCanvas.getContext('2d');
  let stars = [];

  function sizeStarCanvas(){
    starCanvas.width = window.innerWidth;
    starCanvas.height = document.documentElement.scrollHeight;
    const count = Math.floor((starCanvas.width * starCanvas.height) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * starCanvas.width,
      y: Math.random() * starCanvas.height,
      r: Math.random() * 1.3 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.015 + 0.005
    }));
  }

  function drawStars(t){
    starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    starCtx.fillStyle = 'rgba(251,244,231,1)';
    for (const s of stars) {
      const twinkle = prefersReducedMotion ? 0.7 : 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      starCtx.globalAlpha = 0.15 + twinkle * 0.55;
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      starCtx.fill();
    }
    starCtx.globalAlpha = 1;
    if (!prefersReducedMotion) requestAnimationFrame(drawStars);
  }

  sizeStarCanvas();
  requestAnimationFrame(drawStars);
  window.addEventListener('resize', debounce(sizeStarCanvas, 200));

  /* ---------------------------------------------------------
     4. FX CANVAS — confetti + fireworks (shared engine)
  --------------------------------------------------------- */
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let fxParticles = [];
  let fxRunning = false;

  function sizeFxCanvas(){
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  sizeFxCanvas();
  window.addEventListener('resize', debounce(sizeFxCanvas, 200));

  const FX_COLORS = ['#F2B705', '#F7D774', '#FF7A94', '#C4B6EA', '#FBF4E7'];

  function spawnConfettiBurst(originX, originY, count = 140){
    for (let i = 0; i < count; i++){
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 3;
      fxParticles.push({
        type: 'confetti',
        x: originX, y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: Math.random() * 7 + 4,
        color: FX_COLORS[Math.floor(Math.random() * FX_COLORS.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 14,
        gravity: 0.18,
        life: 0,
        maxLife: 140 + Math.random() * 60
      });
    }
    kickFx();
  }

  function spawnFirework(x, y){
    const count = 60;
    const color = FX_COLORS[Math.floor(Math.random() * FX_COLORS.length)];
    for (let i = 0; i < count; i++){
      const angle = (Math.PI * 2 * i) / count;
      const speed = Math.random() * 5 + 3;
      fxParticles.push({
        type: 'spark',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 2.5 + 1.5,
        color,
        gravity: 0.05,
        drag: 0.96,
        life: 0,
        maxLife: 70 + Math.random() * 30
      });
    }
    kickFx();
  }

  function kickFx(){
    if (!fxRunning){
      fxRunning = true;
      requestAnimationFrame(stepFx);
    }
  }

  function stepFx(){
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    fxParticles.forEach(p => {
      p.life++;
      p.vy += p.gravity;
      if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
      p.x += p.vx;
      p.y += p.vy;
      const lifeRatio = 1 - p.life / p.maxLife;

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, lifeRatio);
      fxCtx.translate(p.x, p.y);

      if (p.type === 'confetti'){
        p.rotation += p.rotSpeed;
        fxCtx.rotate((p.rotation * Math.PI) / 180);
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    });

    fxParticles = fxParticles.filter(p => p.life < p.maxLife && p.y < fxCanvas.height + 40);

    if (fxParticles.length > 0){
      requestAnimationFrame(stepFx);
    } else {
      fxRunning = false;
    }
  }

  /* ---------------------------------------------------------
     5. CAKE — blow out candles
  --------------------------------------------------------- */
  const candles = Array.from(document.querySelectorAll('.candle'));
  const cakeHint = document.getElementById('cakeHint');
  const wishReveal = document.getElementById('wishReveal');
  let blownCount = 0;

  candles.forEach(candle => {
    candle.addEventListener('click', () => {
      if (candle.dataset.lit === 'false') return;
      candle.dataset.lit = 'false';
      blownCount++;

      const remaining = candles.length - blownCount;
      cakeHint.textContent = remaining > 0
        ? `${remaining} candle${remaining === 1 ? '' : 's'} left to blow out`
        : 'All candles out — make your wish ✨';

      if (blownCount === candles.length){
        setTimeout(() => {
          const rect = document.getElementById('cake').getBoundingClientRect();
          spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 180);
          wishReveal.classList.add('show');
        }, 300);
      }
    });
  });

  /* ---------------------------------------------------------
     5b. PHOTO GALLERY — lightbox
  --------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxPhoto = document.getElementById('lightboxPhoto');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastFocusedPolaroid = null;

  function openLightbox(polaroid){
    lastFocusedPolaroid = polaroid;
    const photoEl = polaroid.querySelector('.polaroid-photo');
    const gradientClass = Array.from(photoEl.classList).find(c => c.startsWith('ph-'));
    lightboxPhoto.className = 'lightbox-photo ' + (gradientClass || '');
    // Copies whatever is inside the polaroid frame — works for both the
    // placeholder emoji AND a real <img> once you've swapped one in.
    lightboxPhoto.innerHTML = photoEl.innerHTML;
    lightboxCaption.textContent = polaroid.dataset.caption || '';
    lightbox.classList.add('show');
    lightbox.setAttribute('aria-hidden', 'false');
    lightboxClose.focus();
  }

  function closeLightbox(){
    lightbox.classList.remove('show');
    lightbox.setAttribute('aria-hidden', 'true');
    lastFocusedPolaroid?.focus();
  }

  document.querySelectorAll('.polaroid').forEach(p => {
    p.addEventListener('click', () => openLightbox(p));
  });
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('show')) closeLightbox();
  });

  /* ---------------------------------------------------------
     5c. NAV RAIL — active section tracking + back to top
  --------------------------------------------------------- */
  const navDots = document.querySelectorAll('.nav-dot');
  const trackedSections = ['hero','cake-section','letter-section','gallery-section','memories-section','sky-section','finale-section']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        navDots.forEach(dot => dot.classList.toggle('active', dot.dataset.section === entry.target.id));
      }
    });
  }, { threshold: 0.5 });
  trackedSections.forEach(sec => navObserver.observe(sec));

  const backToTop = document.getElementById('backToTop');
  document.addEventListener('scroll', debounce(() => {
    backToTop.classList.toggle('show', window.scrollY > window.innerHeight * 0.8);
  }, 50), { passive: true });
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------------------------------------------------------
     6. ENVELOPE / LETTER
  --------------------------------------------------------- */
  const envelope = document.getElementById('envelope');
  envelope?.addEventListener('click', () => {
    const isOpen = envelope.getAttribute('aria-expanded') === 'true';
    envelope.setAttribute('aria-expanded', String(!isOpen));
    envelope.setAttribute('aria-label', isOpen ? 'Open the letter' : 'Close the letter');
  });

  /* ---------------------------------------------------------
     7. FLIP CARDS
  --------------------------------------------------------- */
  document.querySelectorAll('[data-flip]').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });

  /* ---------------------------------------------------------
     8. WISH SKY — click to launch shooting stars
  --------------------------------------------------------- */
  const skyCanvas = document.getElementById('skyCanvas');
  const skyCtx = skyCanvas.getContext('2d');
  const skyHint = document.getElementById('skyHint');
  let skyShooters = [];
  let skyBgStars = [];
  let skyRunning = false;

  const WISHES = [
    'joy that lasts all year',
    'adventures worth remembering',
    'people who feel like home',
    'dreams that come true',
    'endless good laughs',
    'a year softer on you',
    'courage for the big leaps',
    'quiet, happy moments'
  ];

  function sizeSkyCanvas(){
    const rect = skyCanvas.getBoundingClientRect();
    skyCanvas.width = rect.width * devicePixelRatio;
    skyCanvas.height = rect.height * devicePixelRatio;
    skyCtx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    skyBgStars = Array.from({ length: 70 }, () => ({
      x: Math.random() * rect.width,
      y: Math.random() * rect.height,
      r: Math.random() * 1.2 + 0.3,
      a: Math.random() * 0.6 + 0.2
    }));
  }

  function launchShootingStar(x, y){
    const angle = Math.PI * 0.75 + (Math.random() - 0.5) * 0.4;
    const speed = 7 + Math.random() * 3;
    skyShooters.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 60,
      text: WISHES[Math.floor(Math.random() * WISHES.length)],
      trail: []
    });
    if (!skyRunning){ skyRunning = true; requestAnimationFrame(stepSky); }
  }

  function stepSky(){
    const rect = skyCanvas.getBoundingClientRect();
    skyCtx.clearRect(0, 0, rect.width, rect.height);

    // background twinkle
    skyBgStars.forEach(s => {
      skyCtx.globalAlpha = s.a;
      skyCtx.fillStyle = '#FBF4E7';
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();
    });
    skyCtx.globalAlpha = 1;

    skyShooters.forEach(s => {
      s.life++;
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 14) s.trail.shift();
      s.x += s.vx;
      s.y += s.vy;

      skyCtx.strokeStyle = 'rgba(247,215,116,0.8)';
      skyCtx.lineWidth = 2;
      skyCtx.beginPath();
      s.trail.forEach((p, i) => {
        skyCtx.globalAlpha = i / s.trail.length;
        if (i === 0) skyCtx.moveTo(p.x, p.y); else skyCtx.lineTo(p.x, p.y);
      });
      skyCtx.stroke();
      skyCtx.globalAlpha = 1;

      skyCtx.fillStyle = '#FFF6D0';
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, 3, 0, Math.PI * 2);
      skyCtx.fill();

      if (s.life > 18 && s.life < 55){
        skyCtx.globalAlpha = Math.min(1, (55 - s.life) / 15);
        skyCtx.fillStyle = '#FBF4E7';
        skyCtx.font = '13px Poppins, sans-serif';
        skyCtx.textAlign = 'center';
        skyCtx.fillText(s.text, s.x, s.y - 14);
        skyCtx.globalAlpha = 1;
      }
    });

    skyShooters = skyShooters.filter(s => s.life < s.maxLife);

    if (skyShooters.length > 0){
      requestAnimationFrame(stepSky);
    } else {
      skyRunning = false;
    }
  }

  skyCanvas.addEventListener('click', (e) => {
    const rect = skyCanvas.getBoundingClientRect();
    launchShootingStar(e.clientX - rect.left, rect.height - 10);
    skyHint.style.opacity = '0';
  });

  sizeSkyCanvas();
  window.addEventListener('resize', debounce(sizeSkyCanvas, 200));
  requestAnimationFrame(() => drawSkyIdle());
  function drawSkyIdle(){
    if (!skyRunning) stepSky();
  }

  /* ---------------------------------------------------------
     9. FINALE — celebrate button
  --------------------------------------------------------- */
  document.getElementById('celebrateBtn')?.addEventListener('click', (e) => {
    const rect = e.target.getBoundingClientRect();
    spawnFirework(window.innerWidth * 0.25, window.innerHeight * 0.35);
    spawnFirework(window.innerWidth * 0.75, window.innerHeight * 0.3);
    spawnFirework(window.innerWidth * 0.5, window.innerHeight * 0.5);
    spawnConfettiBurst(rect.left + rect.width / 2, rect.top, 100);
  });

  /* ---------------------------------------------------------
     10. AMBIENT TUNE — Web Audio synthesized "Happy Birthday"
  --------------------------------------------------------- */
  const musicToggle = document.getElementById('musicToggle');
  let audioCtx = null;
  let isPlaying = false;
  let tuneTimeouts = [];

  // Simple note-frequency map
  const NOTES = { C4:261.63, D4:293.66, E4:329.63, F4:349.23, G4:392.00, A4:440.00, B4:493.88, C5:523.25 };
  // "Happy Birthday" melody (note, beats)
  const MELODY = [
    ['C4',0.75],['C4',0.25],['D4',1],['C4',1],['F4',1],['E4',2],
    ['C4',0.75],['C4',0.25],['D4',1],['C4',1],['G4',1],['F4',2],
    ['C4',0.75],['C4',0.25],['C5',1],['A4',1],['F4',1],['E4',1],['D4',2],
    ['B4',0.75],['B4',0.25],['A4',1],['F4',1],['G4',1],['F4',2]
  ];

  function playTune(){
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const beatLength = 0.34;
    let t = audioCtx.currentTime + 0.05;

    MELODY.forEach(([note, beats]) => {
      const freq = NOTES[note];
      const dur = beats * beatLength;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur;
    });

    const totalMs = (t - audioCtx.currentTime) * 1000;
    const loopId = setTimeout(() => { if (isPlaying) playTune(); }, totalMs);
    tuneTimeouts.push(loopId);
  }

  function stopTune(){
    tuneTimeouts.forEach(clearTimeout);
    tuneTimeouts = [];
  }

  musicToggle?.addEventListener('click', () => {
    isPlaying = !isPlaying;
    musicToggle.classList.toggle('playing', isPlaying);
    musicToggle.setAttribute('aria-label', isPlaying ? 'Pause birthday tune' : 'Play birthday tune');
    if (isPlaying){
      if (audioCtx?.state === 'suspended') audioCtx.resume();
      playTune();
    } else {
      stopTune();
    }
  });

  /* ---------------------------------------------------------
     UTIL
  --------------------------------------------------------- */
  function debounce(fn, wait){
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }
})();
