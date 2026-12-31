(() => {
  const quotes = [
    {
      text: '«Кто предлагает Мне с любовью и преданностью лист, цветок, плод или воду — Я принимаю этот дар».',
      source: '— Бхагавад-гита, 9.26',
    },
    {
      text: '«Ты имеешь право лишь на действие, но никогда — на его плоды. Пусть плоды труда не будут твоим мотивом».',
      source: '— Бхагавад-гита, 2.47',
    },
    {
      text: '«Лишь тот обретает истинный покой, кто, подобно океану, остаётся безмятежным, когда в него вливаются потоки желаний».',
      source: '— Бхагавад-гита, 2.70',
    },
    {
      text: '«Кто умерен в еде и отдыхе, в труде и бодрствовании, тот через практику йоги избавляется от всех страданий».',
      source: '— Бхагавад-гита, 6.17',
    },
    {
      text: '«Там, где Кришна — Повелитель мистиков, и где Арджуна — великий лучник, там непременно будут изобилие, победа, необычайная сила и нравственность».',
      source: '— Бхагавад-гита, 18.78',
    },
  ];

  const greetingCopyText = [
    'С Новым 2027 годом, Александр!',
    '',
    'Харе Кришна! От всей души желаю тебе, чтобы этот год был светлым, спокойным и по-настоящему вдохновляющим.',
    'Пусть ежедневная садхана приносит живую радость и ясность, Святое Имя тепло звучит в сердце, а рядом всегда будут искренние друзья, добрые вайшнавы, уютные киртаны и вкусный прасад.',
    'Крепкого здоровья, сил для благих замыслов, лёгкости в уме и тихой благодарности за каждый новый день.',
    '',
    'Сарве бхаванту сукхинах — пусть все будут счастливы!',
    'С теплом и уважением, твой друг.',
  ].join('\n');

  // --- Accessible Motion Preference & Pause Control ---
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isPaused = reducedMotionQuery.matches;

  const toggleMotionBtn = document.getElementById('toggle-motion');
  const motionIcon = toggleMotionBtn.querySelector('.chip-btn__icon');
  const motionLabel = toggleMotionBtn.querySelector('.chip-btn__label');

  function syncMotionUI() {
    document.body.classList.toggle('motion-paused', isPaused);
    if (isPaused) {
      motionIcon.textContent = '▶';
      motionLabel.textContent = 'Анимация';
      toggleMotionBtn.setAttribute('aria-label', 'Включить анимацию');
    } else {
      motionIcon.textContent = '⏸';
      motionLabel.textContent = 'Пауза';
      toggleMotionBtn.setAttribute('aria-label', 'Поставить анимацию на паузу');
    }
  }

  toggleMotionBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    syncMotionUI();
    if (isPaused) {
      drawStaticScene();
    } else {
      startLoop();
    }
  });

  reducedMotionQuery.addEventListener('change', (event) => {
    isPaused = event.matches;
    syncMotionUI();
    if (isPaused) {
      drawStaticScene();
    } else {
      startLoop();
    }
  });

  // --- Canvas Snowflakes, Stars & Foreground Lotus Petals ---
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  const burstCanvas = document.getElementById('burst-canvas');
  const bctx = burstCanvas.getContext('2d');
  let width = 0;
  let height = 0;
  let rafId = null;

  const flakes = [];
  const stars = [];
  const burstPetals = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    burstCanvas.width = Math.floor(width * dpr);
    burstCanvas.height = Math.floor(height * dpr);
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedSky() {
    flakes.length = 0;
    stars.length = 0;

    const flakeCount = Math.min(68, Math.max(28, Math.floor((width * height) / 19000)));
    for (let i = 0; i < flakeCount; i += 1) {
      const isGold = Math.random() < 0.24;
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: isGold ? 1.4 + Math.random() * 2.2 : 1.1 + Math.random() * 2.6,
        vy: 0.35 + Math.random() * 0.72,
        vx: (Math.random() - 0.5) * 0.38,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.008 + Math.random() * 0.015,
        alpha: 0.35 + Math.random() * 0.55,
        isGold,
      });
    }

    const starCount = Math.min(44, Math.max(18, Math.floor(width / 28)));
    for (let i = 0; i < starCount; i += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.018,
      });
    }
  }

  function spawnPetalBurst(originX, originY, count = 40) {
    const palette = ['#ffd97d', '#f5b84b', '#f4a7b9', '#5be8c9', '#fff4d4'];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 2.6 + Math.random() * 5.2;
      burstPetals.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: 5 + Math.random() * 6.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        alpha: 1,
        decay: 0.0085 + Math.random() * 0.006,
        color: palette[i % palette.length],
        isPetal: Math.random() > 0.3,
      });
    }

    if (isPaused) {
      // Allow a brief one-shot burst render even if ambient motion is paused
      startBurstOnlyLoop();
    } else if (!rafId) {
      startLoop();
    }
  }

  function drawPetal(p) {
    bctx.save();
    bctx.translate(p.x, p.y);
    bctx.rotate(p.rot);
    bctx.globalAlpha = Math.max(0, p.alpha);
    bctx.fillStyle = p.color;
    bctx.shadowColor = p.color;
    bctx.shadowBlur = 8;
    if (p.isPetal) {
      bctx.beginPath();
      bctx.moveTo(0, -p.size);
      bctx.quadraticCurveTo(p.size * 0.9, 0, 0, p.size);
      bctx.quadraticCurveTo(-p.size * 0.9, 0, 0, -p.size);
      bctx.fill();
    } else {
      bctx.beginPath();
      bctx.arc(0, 0, p.size * 0.52, 0, Math.PI * 2);
      bctx.fill();
    }
    bctx.restore();
  }

  function renderFrame(animateAmbient) {
    ctx.clearRect(0, 0, width, height);
    bctx.clearRect(0, 0, width, height);

    // Subtle twinkling stars
    for (const s of stars) {
      if (animateAmbient) s.phase += s.speed;
      const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.fillStyle = `rgba(255, 238, 190, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle snow & golden dust
    for (const f of flakes) {
      if (animateAmbient) {
        f.driftPhase += f.driftSpeed;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.driftPhase) * 0.25;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x < -8) f.x = width + 8;
        if (f.x > width + 8) f.x = -8;
      }

      ctx.fillStyle = f.isGold
        ? `rgba(255, 217, 125, ${f.alpha.toFixed(3)})`
        : `rgba(232, 246, 255, ${f.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Interactive lotus petals & sparks
    for (let i = burstPetals.length - 1; i >= 0; i -= 1) {
      const p = burstPetals[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.065;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        burstPetals.splice(i, 1);
      } else {
        drawPetal(p);
      }
    }
  }

  function drawStaticScene() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    renderFrame(false);
  }

  function tick() {
    renderFrame(true);
    if (!isPaused) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function startBurstOnlyLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    function step() {
      renderFrame(false);
      if (burstPetals.length > 0 && isPaused) {
        rafId = requestAnimationFrame(step);
      } else if (!isPaused) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }
    rafId = requestAnimationFrame(step);
  }

  resizeCanvas();
  seedSky();
  syncMotionUI();
  if (isPaused) {
    drawStaticScene();
  } else {
    startLoop();
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    seedSky();
    if (isPaused) drawStaticScene();
  });

  // --- Quote Rotator ---
  const quoteBox = document.getElementById('quote-box');
  const quoteText = document.getElementById('quote-text');
  const quoteSource = document.getElementById('quote-source');
  const nextQuoteBtn = document.getElementById('next-quote');
  let quoteIndex = 0;

  nextQuoteBtn.addEventListener('click', () => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteBox.classList.add('is-switching');
    window.setTimeout(() => {
      quoteText.textContent = quotes[quoteIndex].text;
      quoteSource.textContent = quotes[quoteIndex].source;
      quoteBox.classList.remove('is-switching');
    }, 180);
  });

  // --- Petal Burst Button & Diya Lamps ---
  const burstBtn = document.getElementById('burst-petals');
  burstBtn.addEventListener('click', () => {
    const rect = burstBtn.getBoundingClientRect();
    spawnPetalBurst(rect.left + rect.width / 2, rect.top, 42);
  });

  document.querySelectorAll('[data-diya]').forEach((diya) => {
    diya.addEventListener('click', () => {
      const rect = diya.getBoundingClientRect();
      spawnPetalBurst(rect.left + rect.width / 2, rect.top + 8, 28);
    });
  });

  // --- Accessible Native Dialog Controls ---
  const dialog = document.getElementById('letter-dialog');
  const openLetterBtn = document.getElementById('open-letter');
  const closeLetterBtn = document.getElementById('close-letter');

  openLetterBtn.addEventListener('click', () => {
    dialog.showModal();
  });

  closeLetterBtn.addEventListener('click', () => {
    dialog.close();
  });

  // Fallback light dismiss for browsers that don't yet support closedby="any"
  if (!('closedBy' in dialog)) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  // --- Copy Greeting Text + Toast ---
  const copyBtn = document.getElementById('copy-greeting');
  const copyLabel = document.getElementById('copy-label');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(greetingCopyText);
      copyLabel.textContent = 'Скопировано!';
      showToast('Текст поздравления скопирован');
      window.setTimeout(() => {
        copyLabel.textContent = 'Скопировать текст';
      }, 2200);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = greetingCopyText;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      showToast(ok ? 'Текст поздравления скопирован' : 'Не удалось скопировать текст');
    }
  });

  // --- Gentle Bansuri-inspired Pentatonic Melody (Web Audio API) ---
  const musicBtn = document.getElementById('toggle-music');
  const musicLabel = musicBtn.querySelector('.music-label');
  let audioCtx = null;
  let masterGain = null;
  let delayNode = null;
  let delayFeedback = null;
  let melodyTimer = null;
  let activeNodes = [];
  let isPlaying = false;
  let noteStep = 0;

  // Airy Bhupali raga-inspired pentatonic melody in clear flute register (D5-B5 & A4)
  // Frequencies chosen well above phone/laptop bass roll-off so every note rings clearly.
  const melody = [
    { f: 587.33, d: 0.72 }, // D5
    { f: 659.25, d: 0.56 }, // E5
    { f: 739.99, d: 0.72 }, // F#5
    { f: 880.0, d: 1.0 },   // A5
    { f: 739.99, d: 0.62 }, // F#5
    { f: 659.25, d: 0.62 }, // E5
    { f: 587.33, d: 0.85 }, // D5
    { f: 440.0, d: 0.75 },  // A4
    { f: 493.88, d: 0.62 }, // B4
    { f: 587.33, d: 0.78 }, // D5
    { f: 659.25, d: 0.72 }, // E5
    { f: 739.99, d: 0.68 }, // F#5
    { f: 880.0, d: 0.82 },  // A5
    { f: 987.77, d: 1.1 },  // B5
    { f: 880.0, d: 0.72 },  // A5
    { f: 739.99, d: 0.72 }, // F#5
    { f: 659.25, d: 0.68 }, // E5
    { f: 587.33, d: 1.3 },  // D5
  ];

  function ensureAudioGraph() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return false;
      audioCtx = new AudioContextCtor();

      // Master compressor prevents clipping while keeping the flute comfortably audible
      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
      compressor.knee.setValueAtTime(18, audioCtx.currentTime);
      compressor.ratio.setValueAtTime(3.5, audioCtx.currentTime);
      compressor.attack.setValueAtTime(0.01, audioCtx.currentTime);
      compressor.release.setValueAtTime(0.18, audioCtx.currentTime);

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.75, audioCtx.currentTime);

      // Soft airy echo for a peaceful temple-flute feel
      delayNode = audioCtx.createDelay(1.0);
      delayNode.delayTime.setValueAtTime(0.32, audioCtx.currentTime);
      delayFeedback = audioCtx.createGain();
      delayFeedback.gain.setValueAtTime(0.28, audioCtx.currentTime);
      const delayFilter = audioCtx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(2200, audioCtx.currentTime);

      masterGain.connect(compressor);
      masterGain.connect(delayNode);
      delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      delayFilter.connect(compressor);

      compressor.connect(audioCtx.destination);
    }
    return true;
  }

  function playFluteNote(freq, duration) {
    if (!audioCtx || !masterGain || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime + 0.02;

    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const subTone = audioCtx.createOscillator();
    const vibrato = audioCtx.createOscillator();
    const vibratoGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    const overtoneGain = audioCtx.createGain();
    const subGain = audioCtx.createGain();
    const env = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.992, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.055);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.16, now);

    // Subtle warm body one octave below
    subTone.type = 'sine';
    subTone.frequency.setValueAtTime(freq * 0.5, now);
    subGain.gain.setValueAtTime(0.22, now);

    // Gentle expressive vibrato
    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(5.2, now);
    vibratoGain.gain.setValueAtTime(0.0, now);
    vibratoGain.gain.linearRampToValueAtTime(4.2, now + 0.18);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.Q.setValueAtTime(0.7, now);

    // Proper ADSR envelope so notes sustain clearly instead of vanishing immediately
    const peak = 0.34;
    const sustain = 0.24;
    const attackEnd = now + 0.08;
    const sustainEnd = now + Math.max(0.22, duration * 0.72);
    const releaseEnd = now + duration + 0.32;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, attackEnd);
    env.gain.linearRampToValueAtTime(sustain, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    subTone.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    const stopAt = releaseEnd + 0.05;
    osc.start(now);
    overtone.start(now);
    subTone.start(now);
    vibrato.start(now);

    osc.stop(stopAt);
    overtone.stop(stopAt);
    subTone.stop(stopAt);
    vibrato.stop(stopAt);

    const group = [osc, overtone, subTone, vibrato];
    activeNodes.push(...group);
    osc.onended = () => {
      activeNodes = activeNodes.filter((n) => !group.includes(n));
    };
  }

  function stopAllNotes() {
    window.clearTimeout(melodyTimer);
    melodyTimer = null;
    for (const node of activeNodes) {
      try {
        node.stop();
      } catch {
        // Already stopped
      }
    }
    activeNodes = [];
  }

  function scheduleNextNote() {
    if (!isPlaying) return;
    const note = melody[noteStep];
    playFluteNote(note.f, note.d);
    noteStep = (noteStep + 1) % melody.length;
    melodyTimer = window.setTimeout(scheduleNextNote, Math.round(note.d * 920));
  }

  musicBtn.addEventListener('click', async () => {
    if (!ensureAudioGraph()) {
      showToast('Аудио не поддерживается этим браузером');
      return;
    }

    if (isPlaying) {
      isPlaying = false;
      musicBtn.classList.remove('is-playing');
      musicLabel.textContent = 'Мелодия флейты';
      stopAllNotes();
      return;
    }

    // Resume must be called directly inside the user gesture handler
    let resumedOk = true;
    if (audioCtx.state !== 'running') {
      try {
        await audioCtx.resume();
      } catch {
        resumedOk = false;
      }
    }

    if (!resumedOk || audioCtx.state !== 'running') {
      showToast('Браузер заблокировал звук — нажмите ещё раз или проверьте вкладку');
      return;
    }

    isPlaying = true;
    musicBtn.classList.add('is-playing');
    musicLabel.textContent = 'Стоп мелодия';
    noteStep = 0;
    scheduleNextNote();
    showToast('Играет мелодия флейты');
  });
})();
