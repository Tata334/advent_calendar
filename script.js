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
//  2. ТАЙМЕР ДО 20 ДЕКАБРЯ 08:00 (Кемерово, UTC+7)
// ============================================================
(function initTimer() {
  const el = {
    d: document.getElementById('d'),
    h: document.getElementById('h'),
    m: document.getElementById('m'),
    s: document.getElementById('s'),
    badge: document.getElementById('badge')
  };
  if (!el.d) return;

  // 20 декабря 08:00 по Кемерово = 20.12.YYYY 01:00 UTC
  function getTarget() {
    const year = new Date().getFullYear();
    return new Date(Date.UTC(year, 11, 20, 1, 0, 0));
  }

  let target = getTarget();
  if (Date.now() > target.getTime()) {
    target = new Date(Date.UTC(new Date().getFullYear() + 1, 11, 20, 1, 0, 0));
  }

  const pad = n => String(n).padStart(2, '0');

  function tick() {
    const diff = target.getTime() - Date.now();

    if (diff <= 0) {
      el.d.textContent = '00';
      el.h.textContent = '00';
      el.m.textContent = '00';
      el.s.textContent = '00';
      if (el.badge) el.badge.textContent = '🎄 Календарь открыт!';
      return;
    }

    const total = Math.floor(diff / 1000);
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

  // ⬇️ Когда сделаете основной index.html с календарём,
  //    просто поменяйте значение ниже на нужный адрес.
  //    Например: const CALENDAR_URL = 'calendar.html';
  const CALENDAR_URL = 'calendar.html';

  btn.addEventListener('click', (e) => {
    if (CALENDAR_URL) {
      // Если ссылка задана — переходим
      btn.setAttribute('href', CALENDAR_URL);
      return; // браузер сам перейдёт по ссылке
    }
    // Иначе показываем подсказку
    e.preventDefault();
    if (note) {
      note.textContent = '⏳ Календарь откроется 20 декабря в 08:00 — загляни сюда!';
      note.style.color = '#ffcb47';
    }
  });
})();