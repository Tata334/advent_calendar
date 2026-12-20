// ============================================================
//  1. СНЕГ НА CANVAS
// ============================================================
(function initSnow() {
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  const flakes = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const NUM = window.innerWidth < 600 ? 50 : 90;

  function makeFlake() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2 + 0.6,
      vy: Math.random() * 0.8 + 0.3,
      vx: Math.random() * 0.4 - 0.2,
      o: Math.random() * 0.6 + 0.3,
      wobble: Math.random() * Math.PI * 2
    };
  }
  for (let i = 0; i < NUM; i++) flakes.push(makeFlake());

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.wobble += 0.01;
      f.x += f.vx + Math.sin(f.wobble) * 0.3;
      f.y += f.vy;

      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      if (f.x > W + 5) f.x = -5;
      if (f.x < -5)    f.x = W + 5;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.o})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
})();


// ============================================================
//  2. ПОСЛЕДОВАТЕЛЬНЫЙ ТАЙМЕР ДО КАЖДОГО ЗАДАНИЯ (Кемерово, UTC+7)
// ============================================================
(function initTimer() {
  const el = {
    d: document.getElementById('d'),
    h: document.getElementById('h'),
    m: document.getElementById('m'),
    s: document.getElementById('s'),
    badge: document.getElementById('badge'),
    label: document.querySelector('.timer-label'),
    note: document.getElementById('ctaNote')
  };
  if (!el.d) return;

  const year = new Date().getFullYear();

  // Список этапов: 10 заданий (20–29 декабря в 08:00 по Кемерово = 01:00 UTC) + финал 30 декабря
  const MILESTONES = [];
  for (let taskNum = 1; taskNum <= 10; taskNum++) {
    const day = 19 + taskNum; // 20..29 декабря
    MILESTONES.push({
      time: Date.UTC(year, 11, day, 1, 0, 0),
      label: `До открытия ${taskNum}-го задания (${day} декабря в 08:00)`,
      badge: taskNum === 1
        ? '🎄 Скоро старт · 20 декабря в 08:00'
        : `🎄 Календарь открыт · доступно заданий: ${taskNum - 1} из 10`,
      isStarted: taskNum > 1
    });
  }

  // Финал 30 декабря в 08:00 по Кемерово (01:00 UTC)
  MILESTONES.push({
    time: Date.UTC(year, 11, 30, 1, 0, 0),
    label: 'До подведения итогов и Топ-5 (30 декабря в 08:00)',
    badge: '🔥 Открыты все 10 заданий! Успей отправить до 30 декабря',
    isStarted: true
  });

  const pad = n => String(n).padStart(2, '0');

  function getNextMilestone(now) {
    return MILESTONES.find(m => m.time > now) || null;
  }

  function tick() {
    const now = Date.now();
    const next = getNextMilestone(now);

    // Если наступило 30 декабря 08:00 или позже
    if (!next) {
      el.d.textContent = '00';
      el.h.textContent = '00';
      el.m.textContent = '00';
      el.s.textContent = '00';
      if (el.badge) el.badge.textContent = '🏆 Итоги подведены! Смотри Топ-5';
      if (el.label) el.label.textContent = 'Адвент-календарь завершён';
      if (el.note) el.note.textContent = 'Победители уже опубликованы в календаре!';
      return;
    }

    if (el.label && el.label.textContent !== next.label) {
      el.label.textContent = next.label;
    }
    if (el.badge && el.badge.textContent !== next.badge) {
      el.badge.textContent = next.badge;
    }
    if (next.isStarted && el.note) {
      el.note.textContent = 'Новые задания открываются каждый день в 08:00';
    }

    const diff = next.time - now;
    const total = Math.max(0, Math.floor(diff / 1000));

    el.d.textContent = pad(Math.floor(total / 86400));
    el.h.textContent = pad(Math.floor((total % 86400) / 3600));
    el.m.textContent = pad(Math.floor((total % 3600) / 60));
    el.s.textContent = pad(total % 60);

    requestAnimationFrame(tick);
  }

  tick();
})();


// ============================================================
//  3. КНОПКА «ОТКРЫТЬ КАЛЕНДАРЬ»
// ============================================================
(function initStartBtn() {
  const btn = document.getElementById('startBtn');
  const note = document.getElementById('ctaNote');
  if (!btn) return;

  const CALENDAR_URL = 'calendar.html';

  btn.addEventListener('click', (e) => {
    if (CALENDAR_URL) {
      btn.setAttribute('href', CALENDAR_URL);
      return;
    }
    e.preventDefault();
    if (note) {
      note.textContent = '⏳ Календарь откроется 20 декабря в 08:00 — загляни сюда!';
      note.style.color = '#ffcb47';
    }
  });
})();
