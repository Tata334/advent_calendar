// ============================================================
//  8 ЗАДАНИЙ (20–27 ДЕКАБРЯ). 28 ДЕКАБРЯ — ФИНАЛ И НАГРАЖДЕНИЕ!
// ============================================================
const TASKS = [
  {
    n: 1, day: 20,
    title: 'Детектор Нового года',
    desc: 'Сфотографируй 3 предмета, в которых спрятался Новый год там, где его обычно нет (тень похожа на ёлку, узор на окне, облако, узор на чашке).',
    hint: 'Загрузи один коллаж из 3 кадров и подпиши, что где нашёл.'
  },
  {
    n: 2, day: 21,
    title: 'Оживи снеговика',
    desc: 'Слепи снеговика (из снега, носков, бумаги — неважно) и придумай ему имя, характер и одну смешную и добрую фразу, которую он бы сказал.',
    hint: '+5 баллов за смешную фразу или в рифму.'
  },
  {
    n: 3, day: 22,
    title: 'Новогодний квест для одноклассника',
    desc: 'Спрячь небольшой сюрприз (конфета, записка, наклейка) и нарисуй мини-карту из 3 шагов «где искать». Отдай карту другу, пусть ищет.',
    hint: 'Загрузи фото карты + фото друга с находкой.'
  },
  {
    n: 4, day: 23,
    title: 'Звук зимы',
    desc: 'Запиши видео на 10 секунд со «зимним» звуком, который найдёшь (хруст снега, скрип двери, кипящий чайник, шуршание мишуры).',
    hint: '+5 баллов за самый атмосферный и необычный звук.'
  },
  {
    n: 5, day: 24,
    title: 'Повтори классику',
    desc: 'Повтори известную новогоднюю картину или кадр из фильма («Ирония судьбы», «Один дома», открытка с Дедом Морозом) — из подручных вещей.',
    hint: 'Загрузи коллаж: оригинал + твоя версия.'
  },
  {
    n: 6, day: 25,
    title: 'Загадка-перевёртыш',
    desc: 'Придумай свою загадку про зиму так, чтобы ответ был неочевидным. Оформи её на картинке или в коротком видео.',
    hint: '+5 баллов за самую хитрую загадку.'
  },
  {
    n: 7, day: 26,
    title: 'Упакуй невозможное',
    desc: 'Возьми самый непраздничный предмет (тарелку, учебник, ботинок, кота — с разрешения родителя) и упакуй его как подарок: бумага, бант, открытка.',
    hint: 'Загрузи фото результата.'
  },
  {
    n: 8, day: 27,
    title: 'Мандарин-эстафета',
    desc: 'Придумай эстафету с мандарином (пронести на голове, перекатить по столу, попасть в мишень) и сними видео прохождения — минимум 3 попытки.',
    hint: 'Финальное задание перед награждением 28 декабря!'
  }
];

// ============================================================
//  ВРЕМЯ ПО КЕМЕРОВО (UTC+7)
// ============================================================
function getKemerovoNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Novokuznetsk',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).formatToParts(new Date());

  const get = t => +parts.find(p => p.type === t)?.value;
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute')
  };
}

// Проверка: наступил ли финал (28 декабря или позже)
function isFinaleDay() {
  const k = getKemerovoNow();
  if (k.month === 1) return true;
  if (k.month === 12 && k.day >= 28) return true;
  return false;
}

// Проверка: открыто ли окошко дня (в 08:00 по Кемерово)
function isDoorOpen(day) {
  const k = getKemerovoNow();
  if (k.month === 1) return true;
  if (k.month !== 12) return false;
  if (k.day > 28) return true;

  const nowK  = new Date(k.year, k.month - 1, k.day, k.hour, k.minute);
  const openK = new Date(k.year, 11, day, 8, 0);
  return nowK >= openK;
}

// ============================================================
//  ЛОКАЛЬНЫЕ ДАННЫЕ УЧЕНИКА (чтобы не вводить имя каждый раз)
// ============================================================
const PROFILE_KEY = 'advent_student_profile_v1';
const SENT_KEY = 'advent_sent_days_v1';

function getSavedProfile() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
    // Обратная совместимость: если сохранено старое поле name без firstName/lastName
    if (raw.name && !raw.firstName) {
      const parts = raw.name.trim().split(/\s+/);
      raw.firstName = parts[0] || '';
      raw.lastName = parts.slice(1).join(' ') || '';
    }
    return raw;
  } catch {
    return {};
  }
}

function saveProfile(firstName, lastName, cls) {
  const fullName = `${firstName} ${lastName}`.trim();
  localStorage.setItem(PROFILE_KEY, JSON.stringify({
    firstName,
    lastName,
    name: fullName,
    cls
  }));
}

function getSentDays() {
  try { return JSON.parse(localStorage.getItem(SENT_KEY) || '[]'); }
  catch { return []; }
}

function markDaySent(day) {
  const arr = getSentDays();
  if (!arr.includes(day)) {
    arr.push(day);
    localStorage.setItem(SENT_KEY, JSON.stringify(arr));
  }
}

// Форматирование слова с заглавной буквы: "иван" -> "Иван"
function capitalizeWord(str) {
  const clean = (str || '').trim();
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

// Умная нормализация ключа ученика:
// "Иван Иванов" и "Иванов Иван" + "7 А" -> "иван иванов|7а" (слова отсортированы по алфавиту)
function makeStudentKey(fullName, cls) {
  const sortedWords = (fullName || '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(' ');
  const cleanClass = (cls || '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9]/g, '');
  return `${sortedWords}|${cleanClass}`;
}

// ============================================================
//  ОТРИСОВКА КАЛЕНДАРЯ ИЛИ ФИНАЛА 28 ДЕКАБРЯ
// ============================================================
const grid = document.getElementById('grid');

function initPage() {
  if (isFinaleDay()) {
    grid.style.display = 'none';
    document.getElementById('calBadge').textContent = '🎉 28 декабря · Финал и награждение';
    document.getElementById('calHeading').innerHTML = 'Топ-5<br><span class="light-word">победителей</span>';
    document.getElementById('calSubtitle').innerHTML =
      'Приём заданий завершён. Поздравляем самых активных и креативных участников!';
    document.getElementById('finaleSection').style.display = 'block';
    loadLeaderboardInto('finaleLeaderboard');
  } else {
    renderCalendar();
  }
}

function renderCalendar() {
  grid.innerHTML = '';
  const sentDays = getSentDays();

  TASKS.forEach(t => {
    const open = isDoorOpen(t.day);
    const done = sentDays.includes(t.day);

    const door = document.createElement('div');
    door.className = 'door' + (!open ? ' locked' : done ? ' done' : ' open');
    door.innerHTML = `
      <div class="day">${t.day}</div>
      <div class="status">${!open ? '🔒 08:00' : done ? 'Отправлено' : 'Открыть'}</div>
      ${!open ? '<div class="lock-icon">🔒</div>' : done ? '<div class="done-check">✓</div>' : ''}
    `;
    door.addEventListener('click', () => {
      if (!open) {
        alert('Это окошко откроется ' + t.day + ' декабря в 08:00 по Кемерово');
        return;
      }
      openModal(t);
    });
    grid.appendChild(door);
  });
}

// ============================================================
//  МОДАЛЬНОЕ ОКНО ЗАДАНИЯ И ЗАГРУЗКА ФАЙЛА
// ============================================================
let currentTask = null;

async function openModal(t) {
  currentTask = t;

  document.getElementById('modalDay').textContent = t.day + ' декабря · Задание №' + t.n;
  document.getElementById('modalTitle').textContent = t.title;
  document.getElementById('modalDesc').textContent = t.desc;
  document.getElementById('modalHint').textContent = t.hint || '';

  const prof = getSavedProfile();
  const firstNameInput = document.getElementById('studentFirstName');
  const lastNameInput = document.getElementById('studentLastName');
  const classInput = document.getElementById('studentClass');

  if (prof.firstName && firstNameInput) firstNameInput.value = prof.firstName;
  if (prof.lastName && lastNameInput) lastNameInput.value = prof.lastName;
  if (prof.cls && classInput) classInput.value = prof.cls;

  document.getElementById('workFile').value = '';
  document.getElementById('fileLabelText').textContent = 'Нажми, чтобы выбрать фото или видео';
  document.getElementById('workComment').value = '';

  const statusBox = document.getElementById('submissionStatus');
  const form = document.getElementById('submitForm');
  statusBox.style.display = 'none';
  form.style.display = 'block';

  if (prof.firstName && prof.lastName && prof.cls) {
    const fullName = `${prof.firstName} ${prof.lastName}`;
    const key = makeStudentKey(fullName, prof.cls);
    const { data } = await sb
      .from('submissions')
      .select('*')
      .eq('day', t.day)
      .eq('student_key', key)
      .maybeSingle();

    if (data) {
      statusBox.style.display = 'block';
      if (data.reviewed) {
        statusBox.className = 'sub-status reviewed';
        statusBox.innerHTML = `✅ Работа проверена! Начислено: <b>${data.score} баллов</b>.`;
        form.style.display = 'none';
      } else {
        statusBox.className = 'sub-status pending';
        statusBox.innerHTML = `⏳ Работа уже отправлена и ждёт проверки. При желании можно загрузить заново.`;
      }
    }
  }

  document.getElementById('modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  document.body.style.overflow = '';
}

async function handleSubmission(e) {
  e.preventDefault();
  if (!currentTask) return;

  const rawFirst = document.getElementById('studentFirstName').value.trim();
  const rawLast = document.getElementById('studentLastName').value.trim();
  const cls = document.getElementById('studentClass').value.trim().toUpperCase().replace(/\s+/g, '');
  const comment = document.getElementById('workComment').value.trim();
  const fileInput = document.getElementById('workFile');
  const file = fileInput.files[0];

  if (!rawFirst || !rawLast) {
    alert('Введи и имя, и фамилию!');
    return;
  }

  const firstName = capitalizeWord(rawFirst);
  const lastName = capitalizeWord(rawLast);
  const fullName = `${firstName} ${lastName}`;

  if (!file) {
    alert('Выбери фото или видео!');
    return;
  }

  if (file.size > 40 * 1024 * 1024) {
    alert('Файл слишком большой (максимум 40 МБ). Сожми видео или выбери файл поменьше.');
    return;
  }

  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Загружаем файл...';

  try {
    saveProfile(firstName, lastName, cls);
    const studentKey = makeStudentKey(fullName, cls);

    const ext = file.name.split('.').pop() || 'bin';
    const filePath = `day-${currentTask.day}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await sb.storage
      .from('submissions')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) throw uploadError;

    const { data: urlData } = sb.storage.from('submissions').getPublicUrl(filePath);
    const fileUrl = urlData.publicUrl;
    const fileType = file.type.startsWith('video/') ? 'video' : 'image';

    btn.textContent = '⏳ Сохраняем ответ...';

    const { error: dbError } = await sb
      .from('submissions')
      .upsert({
        day: currentTask.day,
        task_num: currentTask.n,
        student_name: fullName,
        student_class: cls,
        student_key: studentKey,
        file_url: fileUrl,
        file_type: fileType,
        comment: comment,
        score: 0,
        reviewed: false
      }, { onConflict: 'day,student_key' });

    if (dbError) throw dbError;

    markDaySent(currentTask.day);
    alert('Готово! Работа отправлена организатору на проверку.');
    closeModal();
    renderCalendar();

  } catch (err) {
    console.error(err);
    alert('Ошибка при отправке: ' + (err.message || 'попробуй ещё раз'));
  } finally {
    btn.disabled = false;
    btn.textContent = '📤 Отправить работу на проверку';
  }
}

// ============================================================
//  РЕЙТИНГ ТОП-5 И ЛИЧНЫЕ БАЛЛЫ УЧАСТНИКА
// ============================================================
async function loadLeaderboardInto(containerId) {
  const box = document.getElementById(containerId);
  box.innerHTML = '<div class="lb-loading">Загрузка рейтинга...</div>';

  const { data, error } = await sb.from('leaderboard').select('*').limit(5);

  if (error) {
    box.innerHTML = '<div class="lb-empty">Не удалось загрузить рейтинг.</div>';
    return;
  }

  if (!data || data.length === 0) {
    box.innerHTML = '<div class="lb-empty">Пока нет проверенных работ — будь первым!</div>';
    return;
  }

  const medals = ['🥇', '🥈', '🥉'];
  box.innerHTML = data.map((row, idx) => `
    <div class="lb-row ${idx < 3 ? 'top-' + (idx + 1) : ''}">
      <div class="lb-rank">${medals[idx] || (idx + 1)}</div>
      <div class="lb-info">
        <div class="lb-name">${escapeHtml(row.student_name)}</div>
        <div class="lb-meta">${escapeHtml(row.student_class)} класс · заданий: ${row.tasks_done}</div>
      </div>
      <div class="lb-score">${row.total_score} б.</div>
    </div>
  `).join('');
}

function openLeaderboardModal() {
  document.getElementById('lbModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  loadLeaderboardInto('modalLeaderboard');
  checkStudentScore();
}

function closeLbModal() {
  document.getElementById('lbModal').classList.remove('open');
  document.body.style.overflow = '';
}

async function checkStudentScore(customName, customCls) {
  const prof = getSavedProfile();
  const name = customName || (prof.firstName && prof.lastName ? `${prof.firstName} ${prof.lastName}` : prof.name);
  const cls = customCls || prof.cls;

  const infoBox = document.getElementById('myScoreInfo');
  const searchRow = document.getElementById('manualSearchRow');
  if (!infoBox || !searchRow) return;

  if (!name || !cls) {
    infoBox.innerHTML = 'Введи имя, фамилию и класс, чтобы посмотреть свои баллы:';
    searchRow.style.display = 'flex';
    return;
  }

  infoBox.innerHTML = 'Считаем твои баллы...';
  const key = makeStudentKey(name, cls);

  const { data, error } = await sb
    .from('submissions')
    .select('score, reviewed')
    .eq('student_key', key);

  if (error || !data || data.length === 0) {
    infoBox.innerHTML = `По запросу <b>${escapeHtml(name)} (${escapeHtml(cls)})</b> работ пока нет.`;
    searchRow.style.display = 'flex';
    return;
  }

  const total = data.reduce((sum, item) => sum + (item.reviewed ? item.score : 0), 0);
  const reviewedCount = data.filter(item => item.reviewed).length;
  const pendingCount = data.filter(item => !item.reviewed).length;

  infoBox.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <span>⭐ <b>${escapeHtml(name)} (${escapeHtml(cls)}):</b> <b style="color:#ffcb47; font-size:15px;">${total} б.</b></span>
      <button type="button" onclick="showManualScoreSearch()" style="background:none; border:none; color:#8cceff; font-size:12px; text-decoration:underline; cursor:pointer;">Другой ученик</button>
    </div>
    <div style="font-size: 12px; opacity: 0.75; margin-top: 4px;">
      Проверено работ: ${reviewedCount}${pendingCount > 0 ? ` · ⏳ На проверке: ${pendingCount}` : ''}
    </div>
  `;
  searchRow.style.display = 'none';
}

function showManualScoreSearch() {
  const searchRow = document.getElementById('manualSearchRow');
  if (searchRow) {
    searchRow.style.display = 'flex';
    document.getElementById('searchFirstNameInput')?.focus();
  }
}

function searchMyScore() {
  const rawFirst = document.getElementById('searchFirstNameInput').value.trim();
  const rawLast = document.getElementById('searchLastNameInput').value.trim();
  const cls = document.getElementById('searchClassInput').value.trim().toUpperCase().replace(/\s+/g, '');

  if (!rawFirst || !rawLast || !cls) {
    alert('Введи имя, фамилию и класс!');
    return;
  }

  const firstName = capitalizeWord(rawFirst);
  const lastName = capitalizeWord(rawLast);
  const fullName = `${firstName} ${lastName}`;

  saveProfile(firstName, lastName, cls);
  checkStudentScore(fullName, cls);
}

// ============================================================
//  АДМИН-ПАНЕЛЬ ДЛЯ ВЫСТАВЛЕНИЯ БАЛЛОВ
// ============================================================
let adminPin = '';
let allAdminWorks = [];

function openAdminModal() {
  document.getElementById('adminModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  if (adminPin) {
    loadAdminSubmissions();
  }
}

function closeAdminModal() {
  document.getElementById('adminModal').classList.remove('open');
  document.body.style.overflow = '';
}

async function loginAdmin() {
  const pin = document.getElementById('adminPinInput').value.trim();
  if (!pin) return;
  adminPin = pin;
  await loadAdminSubmissions();
}

async function loadAdminSubmissions() {
  const listBox = document.getElementById('adminWorksList');
  listBox.innerHTML = '<div class="lb-loading">Загружаем работы...</div>';

  const { data, error } = await sb.rpc('admin_get_submissions', { p_pin: adminPin });

  if (error) {
    adminPin = '';
    alert('Ошибка входа: ' + error.message);
    listBox.innerHTML = '';
    return;
  }

  document.getElementById('adminLoginBox').style.display = 'none';
  document.getElementById('adminPanelBox').style.display = 'block';

  allAdminWorks = data || [];
  renderAdminList();
}

function renderAdminList() {
  const filter = document.getElementById('adminDayFilter').value;
  const listBox = document.getElementById('adminWorksList');

  const filtered = allAdminWorks.filter(w => {
    if (filter === 'all') return true;
    if (filter === 'unreviewed') return !w.reviewed;
    return String(w.day) === filter;
  });

  if (filtered.length === 0) {
    listBox.innerHTML = '<div class="lb-empty">Работ по этому фильтру нет.</div>';
    return;
  }

  listBox.innerHTML = filtered.map(w => `
    <div class="admin-card ${w.reviewed ? 'is-reviewed' : ''}">
      <div class="admin-card-head">
        <div>
          <b>${escapeHtml(w.student_name)}</b> (${escapeHtml(w.student_class)})
          <div style="font-size:12px; opacity:.7;">${w.day} декабря · Задание №${w.task_num}</div>
        </div>
        <span class="badge-state">${w.reviewed ? '✅ ' + w.score + ' б.' : '⏳ Ждёт оценки'}</span>
      </div>

      ${w.comment ? `<div class="admin-comment">«${escapeHtml(w.comment)}»</div>` : ''}

      <div class="admin-media">
        ${w.file_type === 'video'
          ? `<video src="${w.file_url}" controls preload="metadata"></video>`
          : `<a href="${w.file_url}" target="_blank"><img src="${w.file_url}" alt="работа"></a>`
        }
      </div>

      <div class="admin-grade-row">
        <input type="number" id="score-${w.id}" min="0" max="30" value="${w.reviewed ? w.score : 10}" placeholder="Баллы">
        <button class="btn-vk" style="border:none; cursor:pointer; padding:10px 16px;" onclick="gradeWork('${w.id}')">
          Сохранить баллы
        </button>
      </div>
    </div>
  `).join('');
}

async function gradeWork(id) {
  const input = document.getElementById(`score-${id}`);
  const score = parseInt(input.value, 10);
  if (isNaN(score) || score < 0) {
    alert('Введи корректное число баллов');
    return;
  }

  const { error } = await sb.rpc('admin_grade_submission', {
    p_pin: adminPin,
    p_id: id,
    p_score: score
  });

  if (error) {
    alert('Ошибка сохранения: ' + error.message);
    return;
  }

  const item = allAdminWorks.find(x => x.id === id);
  if (item) {
    item.score = score;
    item.reviewed = true;
  }
  renderAdminList();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Закрытие модалок по фону и Escape
['modal', 'lbModal', 'adminModal'].forEach(id => {
  document.getElementById(id).addEventListener('click', e => {
    if (e.target.id === id) {
      e.target.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    ['modal', 'lbModal', 'adminModal'].forEach(id => {
      document.getElementById(id).classList.remove('open');
    });
    document.body.style.overflow = '';
  }
});

initPage();
