// TASKYNOV Сабақ — клиент
const C = window.TSK;
const HAS_SB = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
let sb = null;
if (HAS_SB) {
  const m = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  sb = m.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: true } });
}
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => n.toLocaleString('ru-RU').replace(/,/g, ' ');
const digits = s => String(s || '').replace(/\D/g, '');
const normPhone = s => { let d = digits(s); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; };
const phoneEmail = p => p + '@t.taskynov.kz';
const waLink = t => 'https://wa.me/' + C.WA + '?text=' + encodeURIComponent(t);
const dateStr = d => d ? new Date(d).toLocaleDateString(L === 'kk' ? 'kk-KZ' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

// ---------- subjects ----------
const SUBJ = [
  ['math', 'Математика', 'Математика', '#0a86b8', '∑', 1, 6], ['algebra', 'Алгебра', 'Алгебра', '#2d6cdf', 'x²', 7, 11], ['geom', 'Геометрия', 'Геометрия', '#5a4fcf', '△', 7, 11],
  ['kaz', 'Қазақ тілі', 'Казахский язык', '#0f8f6f', 'Ә', 1, 11], ['kazlit', 'Қазақ әдебиеті', 'Казахская литература', '#118a55', 'Қ', 5, 11], ['read', 'Әдебиеттік оқу', 'Литературное чтение', '#c96a12', 'Оқ', 1, 4],
  ['sauat', 'Сауат ашу', 'Обучение грамоте', '#d1495b', 'Аә', 1, 1], ['rus', 'Орыс тілі', 'Русский язык', '#b8336a', 'Ру', 1, 11], ['ruslit', 'Орыс әдебиеті', 'Русская литература', '#9b2f5c', 'Лит', 5, 11],
  ['eng', 'Ағылшын тілі', 'Английский язык', '#3366cc', 'En', 1, 11], ['dunie', 'Дүниетану', 'Познание мира', '#2e9d6a', 'Дт', 1, 4], ['zharat', 'Жаратылыстану', 'Естествознание', '#3a9d3a', 'Жр', 1, 6],
  ['bio', 'Биология', 'Биология', '#2f8f3a', 'Би', 7, 11], ['chem', 'Химия', 'Химия', '#8a5cd1', 'Хи', 7, 11], ['phys', 'Физика', 'Физика', '#1d6fa8', 'Фи', 7, 11],
  ['geo', 'География', 'География', '#16879b', 'Гео', 7, 11], ['histkz', 'Қазақстан тарихы', 'История Казахстана', '#b5651d', 'ҚТ', 5, 11], ['histw', 'Дүниежүзі тарихы', 'Всемирная история', '#8c5a2b', 'ДТ', 5, 11],
  ['law', 'Құқық негіздері', 'Основы права', '#5d6d7e', '§', 9, 11], ['inf', 'Информатика', 'Информатика', '#334e9e', '‹/›', 5, 11], ['cifr', 'Цифрлық сауаттылық', 'Цифровая грамотность', '#3b5bdb', 'Ц', 1, 4],
  ['music', 'Музыка', 'Музыка', '#c2185b', '♪', 1, 6], ['art', 'Көркем еңбек', 'Художественный труд', '#e0782b', 'Өн', 1, 9], ['pe', 'Дене шынықтыру', 'Физическая культура', '#d14b2a', 'Дш', 1, 11],
  ['tarbie', 'Тәрбие сағаты', 'Классный час', '#c9a10f', 'Тә', 1, 11]];
const sub = id => SUBJ.find(s => s[0] === id);

// ---------- texts ----------
const T = {
  kk: {
    mLessons: 'Сабақтар', mPricing: 'Тарифтер', mCab: 'Жеке кабинет', sideNote: 'Тегін сабақтар бәріне ашық. Тіркелсеңіз — 3 күн толық қолжетімділік.', login: 'Кіру', cab: 'Кабинет',
    h1: 'Қай пәннен сабақ бересіз?', hp: 'Пәнді таңдаңыз — сосын сынып пен тоқсан. Дайын сабақ үш басуда ашылады: презентация, тест, жұмыс парағы, ойын және тақтаға тапсырма.', start: 'Тегін тіркелу — 3 күн', try: 'Тегін сабақты көру',
    prim: 'Бастауыш сынып', mid: 'Орта және жоғары сынып', grade: 'сынып', qs: ['1 тоқсан', '2 тоқсан', '3 тоқсан', '4 тоқсан'], les: 'сабақ', lesN: 'Сабақ', none: 'әзірге жоқ', subjects: 'Пәндер',
    free: 'Тегін', locked: 'Толық қолжетімділік', soonH: 'Бұл тоқсанның сабақтары дайындалуда', soonP: 'Жаңа сабақтар әр апта қосылады. Қажет тақырыпты WhatsApp-қа жазыңыз — бірінші соны дайындаймыз.', ask: 'Тақырып сұрау', topic: 'Сәлеметсіз бе! Мына тақырыпқа сабақ керек:',
    minutes: 'минут', goalsH: 'Оқу мақсаттары', run: 'Сабақты бастау', runNote: 'Толық экранда ашылады: слайдтар, тест, ойын. Смартбордқа арналған.', inside: 'Ішінде не бар',
    mats: [['ПРЕЗ', 'Презентация', 'слайд — толық экранда көрсетуге'], ['ТЕСТ', 'Тест', 'сұрақ — бірден тексеріледі'], ['ПАРАҚ', 'Жұмыс парағы', 'тапсырма — басып шығаруға дайын'], ['ОЙЫН', 'Ойын', 'сыныппен бірге ойнауға'], ['ТАҚТА', 'Тақтаға тапсырма', 'интерактивті тақтаға']],
    open: 'Ашу', tabs: ['Презентация', 'Тест', 'Жұмыс парағы', 'Ойын', 'Тақтаға'], prev: 'Артқа', next: 'Келесі', close: 'Жабу', print: 'Басып шығару',
    check: 'Нәтиже', retry: 'Қайта бастау', again: 'Қайта ойнау', win: 'Керемет! Бәрі дұрыс 🎉', name: 'Аты-жөні', cls: 'Сынып', date: 'Күні', sheetT: 'Жұмыс парағы',
    needLogin: 'Сабақты ашу үшін кіріңіз. Тіркелгеннен кейін — 3 күн толық қолжетімділік.', needPay: 'Тегін кезеңіңіз аяқталды. Тарифті таңдаңыз — барлық сабақтар ашылады.',
    loginH: 'Мұғалімнің кіруі', regH: 'Тіркелу', phone: 'Телефон нөмірі', pass: 'Құпиясөз', pass2: 'Құпиясөз (кемі 6 таңба)', fio: 'Аты-жөні', school: 'Мектеп, қала', agree: 'Мен <a href="#oferta">офертаны</a> және <a href="#privacy">дербес деректерді өңдеу саясатын</a> қабылдаймын', doLogin: 'Кіру', doReg: 'Тіркелу және 3 күн тегін алу', noAcc: 'Аккаунт жоқ па? Тіркелу', hasAcc: 'Аккаунт бар ма? Кіру', forgot: 'Құпиясөзді ұмыттыңыз ба? WhatsApp-қа жазыңыз',
    eAgree: 'Офертаны қабылдаңыз', ePhone: 'Нөмірді толық жазыңыз: +7 7XX XXX XX XX', ePass: 'Құпиясөз кемі 6 таңба', eLogin: 'Нөмір немесе құпиясөз қате', eExists: 'Бұл нөмір тіркелген. Кіріңіз.', eNoDb: 'Сайт әлі базаға қосылмаған (тест режимі).',
    cabH: 'Жеке кабинет', status: 'Қолжетімділік', until: 'дейін', trial: 'Тегін кезең', pro: 'Pro', off: 'Жабық', hist: 'Төлемдер тарихы', noPay: 'Әзірге төлем жоқ', logout: 'Шығу', save: 'Сақтау', saved: 'Сақталды', extend: 'Ұзарту',
    prH: 'Тарифтер', prP: 'Барлық сабақтар, жұмыс парақтары, ойындар және жаңа материалдар. Тіркелгенде — 3 күн тегін.', perMonth: 'айына', buy: 'Сатып алу', hit: 'Тиімді',
    planInc: ['Барлық пәндер мен сыныптар', 'Презентация, тест, жұмыс парағы, ойын', 'Жаңа сабақтар әр апта', 'Қазақ тілінде'],
    howH: 'Қалай төлеймін?', how: ['«Сатып алу» батырмасын басыңыз — WhatsApp ашылады', 'Kaspi нөмірін жібереміз, аударым жасайсыз', 'Төлем түскен соң доступ 15 минут ішінде қосылады (жұмыс уақытында)'],
    buyMsg: (p, m) => `Сәлеметсіз бе! TASKYNOV Сабақ, тариф ${m} — ${p} ₸. Тіркелген нөмірім: `,
    oferta: 'Ұсыныс шарты', refund: 'Қайтару', privacy: 'Құпиялық', footer: 'TASKYNOV STUDIO · Орал'
  },
  ru: {
    mLessons: 'Уроки', mPricing: 'Тарифы', mCab: 'Личный кабинет', sideNote: 'Бесплатные уроки открыты всем. После регистрации — 3 дня полного доступа.', login: 'Войти', cab: 'Кабинет',
    h1: 'Какой предмет ведёте?', hp: 'Выберите предмет — дальше класс и четверть. Готовый урок откроется в три клика: презентация, тест, рабочий лист, игра и задание на доску.', start: 'Регистрация — 3 дня бесплатно', try: 'Смотреть бесплатный урок',
    prim: 'Начальные классы', mid: 'Средние и старшие классы', grade: 'класс', qs: ['1 четверть', '2 четверть', '3 четверть', '4 четверть'], les: 'урок', lesN: 'Урок', none: 'пока нет', subjects: 'Предметы',
    free: 'Бесплатно', locked: 'Полный доступ', soonH: 'Уроки этой четверти готовятся', soonP: 'Новые уроки добавляются каждую неделю. Напишите нужную тему в WhatsApp — подготовим её первой.', ask: 'Запросить тему', topic: 'Здравствуйте! Нужен урок на тему:',
    minutes: 'минут', goalsH: 'Цели обучения', run: 'Запустить урок', runNote: 'Откроется на весь экран: слайды, тест, игра. Для смартборда.', inside: 'Что внутри',
    mats: [['ПРЕЗ', 'Презентация', 'слайдов — показ на весь экран'], ['ТЕСТ', 'Тест', 'вопросов — проверка сразу'], ['ЛИСТ', 'Рабочий лист', 'заданий — готов к печати'], ['ИГРА', 'Игра', 'для всего класса'], ['ДОСКА', 'Задание на доску', 'для интерактивной доски']],
    open: 'Открыть', tabs: ['Презентация', 'Тест', 'Рабочий лист', 'Игра', 'На доску'], prev: 'Назад', next: 'Далее', close: 'Закрыть', print: 'Распечатать',
    check: 'Результат', retry: 'Начать заново', again: 'Сыграть ещё', win: 'Отлично! Всё верно 🎉', name: 'Ф. И.', cls: 'Класс', date: 'Дата', sheetT: 'Рабочий лист',
    needLogin: 'Войдите, чтобы открыть урок. После регистрации — 3 дня полного доступа.', needPay: 'Бесплатный период закончился. Выберите тариф — откроются все уроки.',
    loginH: 'Вход для учителя', regH: 'Регистрация', phone: 'Номер телефона', pass: 'Пароль', pass2: 'Пароль (не меньше 6 символов)', fio: 'Ф. И. О.', school: 'Школа, город', agree: 'Принимаю <a href="#oferta">оферту</a> и <a href="#privacy">политику обработки персональных данных</a>', doLogin: 'Войти', doReg: 'Зарегистрироваться и получить 3 дня', noAcc: 'Нет аккаунта? Регистрация', hasAcc: 'Уже есть аккаунт? Войти', forgot: 'Забыли пароль? Напишите в WhatsApp',
    eAgree: 'Примите оферту', ePhone: 'Введите номер полностью: +7 7XX XXX XX XX', ePass: 'Пароль — не меньше 6 символов', eLogin: 'Неверный номер или пароль', eExists: 'Этот номер уже зарегистрирован. Войдите.', eNoDb: 'Сайт ещё не подключён к базе (тестовый режим).',
    cabH: 'Личный кабинет', status: 'Доступ', until: 'до', trial: 'Пробный период', pro: 'Pro', off: 'Закрыт', hist: 'История оплат', noPay: 'Оплат пока нет', logout: 'Выйти', save: 'Сохранить', saved: 'Сохранено', extend: 'Продлить',
    prH: 'Тарифы', prP: 'Все уроки, рабочие листы, игры и новые материалы. При регистрации — 3 дня бесплатно.', perMonth: 'в месяц', buy: 'Купить', hit: 'Выгодно',
    planInc: ['Все предметы и классы', 'Презентация, тест, рабочий лист, игра', 'Новые уроки каждую неделю', 'На казахском языке'],
    howH: 'Как оплатить?', how: ['Нажмите «Купить» — откроется WhatsApp', 'Пришлём номер Kaspi, вы делаете перевод', 'После поступления оплаты доступ включается в течение 15 минут (в рабочее время)'],
    buyMsg: (p, m) => `Здравствуйте! TASKYNOV Сабақ, тариф ${m} — ${p} ₸. Мой номер в аккаунте: `,
    oferta: 'Оферта', refund: 'Возврат', privacy: 'Конфиденциальность', footer: 'TASKYNOV STUDIO · Уральск'
  }
};
let L = 'kk';
try { if (localStorage.getItem('tl') === 'ru') L = 'ru'; } catch (e) { }
const t = () => T[L];

// ---------- data ----------
let LESSONS = [], SEED = null, PROFILE = null, SESSION = null;
async function loadCatalog() {
  if (sb) {
    const { data, error } = await sb.from('lessons').select('id,subject,grade,quarter,num,title,title_ru,goal,goals,minutes,free').order('num');
    if (!error) { LESSONS = data.map(r => ({ ...r, s: r.subject, g: r.grade, q: r.quarter, n: r.num })); return; }
  }
  SEED = SEED || await fetch('seed.json').then(r => r.json());
  LESSONS = SEED.map(l => ({ id: l.id, s: l.s, g: l.g, q: l.q, n: l.n, title: l.title, title_ru: l.ru, goal: l.goal, goals: [], minutes: 45, free: l.free }));
}
const contentCache = {};
async function loadContent(id) {
  if (contentCache[id]) return contentCache[id];
  if (sb) {
    const { data } = await sb.from('lesson_content').select('content').eq('lesson_id', id).maybeSingle();
    // until the DB is re-imported, lessons upgraded to v2 in seed.json are taken from it (access already checked in openPlayer)
    if (!data || !data.content.sheet2) { SEED = SEED || await fetch('seed.json?v=' + Date.now()).then(r => r.json()).catch(() => []); const l = SEED.find(z => z.id === id); if (l && l.sheet2 && (data || l.free)) return (contentCache[id] = { slides: l.slides, quiz: l.quiz, sheet: l.sheet, sheet2: l.sheet2, key: l.key, games: l.games, board: l.board, video: l.video, poster: l.poster }); }
    if (data) return (contentCache[id] = data.content);
    return null;
  }
  SEED = SEED || await fetch('seed.json').then(r => r.json());
  const l = SEED.find(x => x.id === id);
  if (!l || !l.free) return null;
  return (contentCache[id] = { slides: l.slides, quiz: l.quiz, sheet: l.sheet, sheet2: l.sheet2, key: l.key, game: l.game, games: l.games, board: l.board, video: l.video, poster: l.poster });
}
async function loadProfile() {
  PROFILE = null;
  if (!sb) return;
  const { data: s } = await sb.auth.getSession(); SESSION = s.session;
  if (!SESSION) return;
  lastUid = SESSION.user.id;
  const q = sb.from('profiles').select('*').eq('id', SESSION.user.id).maybeSingle();
  const r = await Promise.race([q, new Promise(res => setTimeout(() => res({ data: null }), 8000))]);
  PROFILE = r.data;
}
const hasAccess = () => PROFILE && (PROFILE.is_admin || new Date(PROFILE.trial_until) > new Date() || (PROFILE.pro_until && new Date(PROFILE.pro_until) > new Date()));
const lt = l => L === 'kk' ? l.title : (l.title_ru || l.title);
const sname = s => L === 'kk' ? s[1] : s[2];
const cnt = id => LESSONS.filter(l => l.s === id).length;

// ---------- views ----------
const ray = `<svg viewBox="0 0 640 90" aria-label="Сан сәулесі"><line x1="20" y1="45" x2="620" y2="45" stroke="#fff" stroke-width="4"/><polygon points="620,35 638,45 620,55" fill="#fff"/>${[...Array(11)].map((_, i) => `<line x1="${30 + i * 56}" y1="33" x2="${30 + i * 56}" y2="57" stroke="#fff" stroke-width="3"/><text x="${30 + i * 56}" y="84" fill="${[3, 7].includes(i) ? '#ffc21a' : '#fff'}" font-size="22" font-weight="700" text-anchor="middle" font-family="Onest">${i}</text>`).join('')}<circle cx="198" cy="45" r="9" fill="#ffc21a"/><circle cx="422" cy="45" r="9" fill="#ffc21a"/></svg>`;
const foot = () => `<footer><span>${t().footer}</span><a href="#oferta">${t().oferta}</a><a href="#refund">${t().refund}</a><a href="#privacy">${t().privacy}</a><span>WhatsApp: +${C.WA}</span></footer>`;
const scene = `<svg class="scene" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><radialGradient id="sg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient>
<linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cfe3"/><stop offset="1" stop-color="#c9e4ef"/></linearGradient>
<linearGradient id="h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d37a"/><stop offset="1" stop-color="#e7b955"/></linearGradient>
<linearGradient id="h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c060"/><stop offset="1" stop-color="#d9a441"/></linearGradient></defs>
<circle cx="980" cy="120" r="150" fill="url(#sg)"/><circle cx="980" cy="120" r="58" fill="#ffc21a"/>
<g fill="#ffffff" opacity=".9"><ellipse cx="200" cy="90" rx="70" ry="22"/><ellipse cx="250" cy="78" rx="46" ry="24"/><ellipse cx="660" cy="60" rx="60" ry="18"/><ellipse cx="700" cy="50" rx="38" ry="20"/></g>
<path d="M0 330 L120 250 L210 300 L330 200 L450 290 L560 230 L700 300 L820 220 L940 290 L1060 240 L1200 300 L1200 340 L0 340Z" fill="url(#m1)"/>
<path d="M330 200 L360 220 L345 222 L330 212 L312 226 L300 222Z M820 220 L846 238 L832 240 L820 232 L806 242 L796 238Z" fill="#fff" opacity=".85"/>
<path d="M0 340 C200 300 380 350 600 326 C820 302 1000 345 1200 322 L1200 560 L0 560Z" fill="url(#h1)"/>
<path d="M0 420 C260 380 520 440 760 410 C960 386 1080 420 1200 404 L1200 560 L0 560Z" fill="url(#h2)"/>
<g transform="translate(560 424) scale(.9)"><ellipse cx="60" cy="58" rx="74" ry="9" fill="#b98a33" opacity=".45"/><path d="M0 56 L0 22 Q60 -12 120 22 L120 56Z" fill="#fbf6ea"/><path d="M0 22 Q60 -12 120 22" fill="none" stroke="#c0392b" stroke-width="5"/><path d="M8 30 H112" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 6"/><rect x="48" y="28" width="24" height="28" rx="3" fill="#c0392b"/><path d="M60 -2 L60 6" stroke="#8a5a2b" stroke-width="4"/></g>
<g transform="translate(760 470) scale(1.3)" fill="#6b4a2b"><path d="M0 20 q6 -14 22 -12 l18 0 q8 -10 14 -2 l-4 4 q-4 6 -10 8 l0 22 -4 0 -2 -16 -16 0 -2 16 -4 0 0 -18 q-8 0 -12 -2z"/></g>
</svg>`;
const IC = { math: '∑', algebra: 'x²', geom: '△', kaz: 'Ә', kazlit: 'Қ', read: '📖', sauat: 'Аә', rus: 'Ру', ruslit: 'Лит', eng: 'En', dunie: '🌍', zharat: '🌱', bio: '🧬', chem: '⚗', phys: '⚡', geo: '🗺', histkz: '🏛', histw: '🏺', law: '§', inf: '‹/›', cifr: '💻', music: '♪', art: '✂', pe: '⚽', tarbie: '⭐' };
const IMG = 'img/';
const subjCard = s => `<a class="sc" href="#s-${s[0]}" style="--c:${s[3]}"><span class="im"><img src="${IMG}s/${s[0]}.webp" alt="" loading="lazy" width="240" height="240" onerror="this.remove()"><span class="ic">${IC[s[0]] || esc(s[4])}</span></span><span class="tx"><b>${esc(sname(s))}</b><small>${s[5] === s[6] ? s[5] : s[5] + '–' + s[6]} ${t().grade}</small></span>${cnt(s[0]) ? `<span class="cnt">${cnt(s[0])}</span>` : ''}</a>`;
const lessonCard = l => { const s = sub(l.s), x = t(); return `<a class="lc" href="#l-${l.id}"><span class="cv" style="--c:${s[3]}"><img src="${IMG}s/${l.s}.webp" alt="" loading="lazy" onerror="this.remove()"><em class="badge ${l.free ? 'free' : 'lk'}">${l.free ? x.free : 'Pro'}</em></span><span class="lt"><small>${esc(sname(s))} · ${l.g} ${x.grade}</small><b>${esc(lt(l))}</b><span>${x.tabs.slice(0, 4).join(' · ')}</span></span></a>`; };
const HOME = {
  kk: { stats: [['25', 'пән'], ['1–11', 'сынып'], ['3 күн', 'тегін, тіркелгенде'], ['ҚАЗ · РУС', 'интерфейс']],
    whyH: 'Неліктен TASKYNOV', why: [['#0a86b8', '▶', 'Үш басуда дайын сабақ', 'Пән → сынып → тоқсан. Сабақ бірден толық экранда ашылады.'], ['#1f9d55', '✓', 'Тест бірден тексеріледі', 'Оқушылар жауап береді, нәтиже сол сәтте көрінеді.'], ['#e0782b', '🖨', 'Басып шығаруға дайын', 'Жұмыс парағы А4 форматта, бір батырмамен басылады.'], ['#c9a10f', '🎲', 'Сабақтағы ойындар', 'Жұптау, рет бойынша қою — бүкіл сыныппен смартбордта.']],
    howH: 'Қалай жұмыс істейді', how: [['Тіркеліңіз', 'Телефон нөмірі мен құпиясөз — 3 күн толық қолжетімділік.'], ['Сабақты таңдаңыз', 'Пәнді, сыныпты, тоқсанды таңдап, «Сабақты бастау» басыңыз.'], ['Тарифті қосыңыз', 'Kaspi аударымы — және барлық сабақтар ашық.']],
    ctaH: 'Ертеңгі сабаққа дайынсыз ба?', ctaP: 'Тіркеліңіз — 3 күн барлық сабақтар тегін.', ctaB: 'Тегін бастау' },
  ru: { stats: [['25', 'предметов'], ['1–11', 'классы'], ['3 дня', 'бесплатно после регистрации'], ['ҚАЗ · РУС', 'интерфейс']],
    whyH: 'Почему TASKYNOV', why: [['#0a86b8', '▶', 'Готовый урок в три клика', 'Предмет → класс → четверть. Урок сразу открывается на весь экран.'], ['#1f9d55', '✓', 'Тест проверяется сразу', 'Ученики отвечают — результат виден в ту же секунду.'], ['#e0782b', '🖨', 'Готово к печати', 'Рабочий лист формата А4 печатается одной кнопкой.'], ['#c9a10f', '🎲', 'Игры на уроке', 'Найди пару, расставь по порядку — всем классом на смартборде.']],
    howH: 'Как это работает', how: [['Зарегистрируйтесь', 'Телефон и пароль — 3 дня полного доступа.'], ['Выберите урок', 'Предмет, класс, четверть — и «Запустить урок».'], ['Подключите тариф', 'Перевод Kaspi — и все уроки открыты.']],
    ctaH: 'Готовы к завтрашнему уроку?', ctaP: 'Зарегистрируйтесь — 3 дня все уроки бесплатно.', ctaB: 'Начать бесплатно' }
};
const H2 = {
  kk: { h1: 'Ертеңгі сабақ дайын. Тек «Бастау» батырмасын басыңыз', chips: ['25 пән', '1–11 сынып', 'Қазақ тілінде', '3 күн тегін'],
    fmtH: 'Бір сабақта — 5 дайын материал', fmtP: 'Сабақты ашасыз да, смартбордта бірден жүргізесіз. Ештеңе жүктеп, түрлендірудің қажеті жоқ.',
    fmt: [['shot-slides', 'Презентация', 'Түрлі түсті слайдтар, толық экранда'], ['shot-quiz', 'Тест', 'Жауап бірден тексеріледі'], ['sheet', 'Жұмыс парағы', 'А4, бір батырмамен басып шығару'], ['game', 'Ойын', 'Бүкіл сыныппен тақтада'], ['shot-game', 'Тақтаға тапсырма', 'Жұптау, рет бойынша қою']],
    befH: 'Кешті дәптер мен слайдқа емес, отбасыңызға арнаңыз', bef: [['evening', 'Бұрын', 'Әр сабаққа кешке дейін слайд, тест, үлестірме дайындау. Интернеттен орыс тіліндегі материалды аударып отыру.'], ['teacher', 'TASKYNOV-пен', 'Пәнді, сыныпты, тоқсанды таңдайсыз — дайын сабақ 1 минутта ашылады. Қазақ тілінде, тоқсан бойынша реттелген.']],
    subjH: 'Пәндер', freeH: 'Тегін сабақтар — қазір көріп шығыңыз', freeP: 'Тіркелмей-ақ ашылады',
    holH: 'Мерекелер мен тәрбие сағаттары', holP: 'Наурыз, Тәуелсіздік күні, Жаңа жыл, 1 қыркүйек — дайын сабақтар, ойындар және AI-видеолар. TASKYNOV STUDIO-ның өз анимациясы.', holB: 'Жаңа жыл сабағын ашу',
    prH: 'Тарифтер', prP: 'Барлық пәндер мен сабақтар. Тіркелгенде — 3 күн тегін.', month: ['1 ай', '6 ай', '12 ай'], prB: 'Толығырақ',
    faqH: 'Жиі қойылатын сұрақтар', faq: [['Тегін көруге бола ма?', 'Иә. Тегін сабақтар бәріне ашық. Тіркелсеңіз — 3 күн бойы барлық сабақтар толық ашылады.'], ['Қалай төлеймін?', '«Сатып алу» батырмасын басасыз — WhatsApp ашылады. Kaspi аударымы түскен соң қолжетімділік жұмыс уақытында 15 минут ішінде қосылады.'], ['Смартбордта жұмыс істей ме?', 'Иә. Сайт кез келген браузерде ашылады: смартборд, ноутбук, телефон. Ештеңе орнатудың қажеті жоқ.'], ['Қай тілде?', 'Сабақтар қазақ тілінде. Сайт интерфейсін орыс тіліне ауыстыруға болады.'], ['Маған керек тақырып жоқ болса?', 'WhatsApp-қа жазыңыз — сол тақырыптың сабағын бірінші болып дайындаймыз. Жаңа сабақтар әр апта қосылады.']],
    ctaH: 'Ертеңгі сабаққа дайынсыз ба?', ctaP: 'Тіркеліңіз — 3 күн барлық сабақтар тегін.', ctaB: 'Тегін бастау' },
  ru: { h1: 'Завтрашний урок уже готов. Осталось нажать «Начать»', chips: ['25 предметов', '1–11 классы', 'На казахском', '3 дня бесплатно'],
    fmtH: 'В одном уроке — 5 готовых материалов', fmtP: 'Открываете урок и сразу ведёте его на смартборде. Ничего не нужно скачивать и переделывать.',
    fmt: [['shot-slides', 'Презентация', 'Яркие слайды на весь экран'], ['shot-quiz', 'Тест', 'Ответ проверяется сразу'], ['sheet', 'Рабочий лист', 'А4, печать одной кнопкой'], ['game', 'Игра', 'Всем классом у доски'], ['shot-game', 'Задание на доску', 'Найди пару, расставь по порядку']],
    befH: 'Вечер — семье, а не слайдам и тетрадям', bef: [['evening', 'Раньше', 'Каждый вечер — слайды, тест и раздатка к уроку. Перевод материалов из интернета с русского языка.'], ['teacher', 'С TASKYNOV', 'Выбираете предмет, класс и четверть — готовый урок открывается за минуту. На казахском, по четвертям.']],
    subjH: 'Предметы', freeH: 'Бесплатные уроки — посмотрите прямо сейчас', freeP: 'Открываются без регистрации',
    holH: 'Праздники и классные часы', holP: 'Наурыз, День Независимости, Новый год, 1 сентября — готовые уроки, игры и AI-видео. Собственная анимация TASKYNOV STUDIO.', holB: 'Открыть новогодний урок',
    prH: 'Тарифы', prP: 'Все предметы и уроки. После регистрации — 3 дня бесплатно.', month: ['1 месяц', '6 месяцев', '12 месяцев'], prB: 'Подробнее',
    faqH: 'Частые вопросы', faq: [['Можно посмотреть бесплатно?', 'Да. Бесплатные уроки открыты всем. После регистрации 3 дня открыты все уроки.'], ['Как оплатить?', 'Нажимаете «Купить» — откроется WhatsApp. После перевода Kaspi доступ включается в течение 15 минут в рабочее время.'], ['Работает на смартборде?', 'Да. Сайт открывается в любом браузере: смартборд, ноутбук, телефон. Ничего устанавливать не нужно.'], ['На каком языке уроки?', 'Уроки на казахском языке. Интерфейс сайта можно переключить на русский.'], ['Нет нужной темы?', 'Напишите в WhatsApp — подготовим урок по этой теме в первую очередь. Новые уроки добавляются каждую неделю.']],
    ctaH: 'Готовы к завтрашнему уроку?', ctaP: 'Зарегистрируйтесь — 3 дня все уроки бесплатно.', ctaB: 'Начать бесплатно' }
};
function vHome() {
  const x = t(), h = H2[L]; const prim = SUBJ.filter(s => s[5] <= 4), mid = SUBJ.filter(s => s[6] >= 5);
  const free = LESSONS.filter(l => l.free), paid = LESSONS.filter(l => !l.free).slice(0, 8 - Math.min(free.length, 8));
  const ny = LESSONS.find(l => l.id === 't2-2-ny') || free[0];
  return `<section class="hero3"><img class="bg" src="${IMG}hero.webp" alt="${L === 'kk' ? 'Мұғалім смартбордта сабақ жүргізіп тұр' : 'Учительница ведёт урок у смартборда'}" fetchpriority="high"><div class="txt"><h1>${h.h1}</h1><p>${x.hp}</p><div class="row">${PROFILE ? '' : `<a class="btn sun big" href="#reg">${x.start}</a>`}<a class="btn glass big" href="#l-m5-1">▶ ${x.try}</a></div><div class="chips">${h.chips.map(c => `<span>${c}</span>`).join('')}</div></div></section>
  <section class="blk"><div class="hd"><h2>${h.fmtH}</h2><p>${h.fmtP}</p></div><div class="fmt">${h.fmt.map((f, i) => `<figure class="${i === 0 ? 'wide' : ''}"><img src="${IMG}${f[0]}.webp" alt="${esc(f[1])}" loading="lazy"><figcaption><b>${f[1]}</b><span>${f[2]}</span></figcaption></figure>`).join('')}</div></section>
  <section class="blk"><div class="hd"><h2>${h.subjH}</h2></div><div class="grp"><h3>${x.prim}</h3><span>1–4</span></div><div class="subj">${prim.map(subjCard).join('')}</div>
  <div class="grp"><h3>${x.mid}</h3><span>5–11</span></div><div class="subj">${mid.map(subjCard).join('')}</div></section>
  <section class="blk bef"><h2>${h.befH}</h2><div class="two">${h.bef.map((z, i) => `<div class="bc ${i ? 'now' : ''}"><img src="${IMG}${z[0]}.webp" alt="" loading="lazy"><div><em>${z[1]}</em><p>${z[2]}</p></div></div>`).join('')}</div></section>
  ${free.length + paid.length ? `<section class="blk"><div class="hd"><h2>${h.freeH}</h2><p>${h.freeP}</p></div><div class="lcs">${[...free, ...paid].slice(0, 8).map(lessonCard).join('')}</div></section>` : ''}
  <section class="blk hol"><img src="${IMG}holiday.webp" alt="" loading="lazy"><div class="txt"><h2>${h.holH}</h2><p>${h.holP}</p>${ny ? `<a class="btn sun big" href="#l-${ny.id}">${h.holB}</a>` : ''}</div></section>
  <section class="blk"><div class="hd"><h2>${h.prH}</h2><p>${h.prP}</p></div><div class="pls">${C.PLANS.map((p, i) => `<a class="pl ${p.hit ? 'hit' : ''}" href="#pricing">${p.hit ? `<em>${x.hit}</em>` : ''}<span>${h.month[i] || p.months}</span><b>${fmt(p.price)} ₸</b><small>${fmt(Math.round(p.price / p.months))} ₸ / ${x.perMonth}</small></a>`).join('')}</div></section>
  <section class="blk"><div class="hd"><h2>${h.faqH}</h2></div><div class="faq">${h.faq.map(q => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}</div></section>
  ${PROFILE ? '' : `<section class="cta2"><img src="${IMG}newyear.webp" alt="" loading="lazy"><div class="txt"><h2>${h.ctaH}</h2><p>${h.ctaP}</p><a class="btn sun big" href="#reg">${h.ctaB}</a></div></section>`}${foot()}`;
}
function vSubject(id) {
  const x = t(), s = sub(id); if (!s) return vHome();
  const gs = []; for (let g = s[5]; g <= s[6]; g++) gs.push(g);
  return `<div class="crumbs"><a href="#home">${x.subjects}</a>›<span>${esc(sname(s))}</span></div><div class="sban" style="--c:${s[3]}"><div><h1 class="t">${esc(sname(s))}</h1><p>${s[5] === s[6] ? s[5] : s[5] + '–' + s[6]} ${x.grade} · ${cnt(id)} ${x.les}</p></div><img src="${IMG}s/${id}.webp" alt="" onerror="this.remove()"></div>
  <div class="grades">${gs.map(g => `<div class="gcard"><h3>${g} ${x.grade}</h3><div class="qs">${[1, 2, 3, 4].map(q => { const n = LESSONS.filter(l => l.s === id && l.g === g && l.q === q).length; return `<a class="${n ? 'has' : ''}" href="#q-${id}-${g}-${q}">${x.qs[q - 1]}<small>${n ? n + ' ' + x.les : x.none}</small></a>` }).join('')}</div></div>`).join('')}</div>${foot()}`;
}
function vQuarter(id, g, q) {
  const x = t(), s = sub(id); if (!s) return vHome();
  const ls = LESSONS.filter(l => l.s === id && l.g === g && l.q === q).sort((a, b) => a.n - b.n);
  return `<div class="crumbs"><a href="#home">${x.subjects}</a>›<a href="#s-${id}">${esc(sname(s))}</a>›<span>${g} ${x.grade}, ${x.qs[q - 1]}</span></div>
  <h1 class="t">${esc(sname(s))}, ${g} ${x.grade}, ${x.qs[q - 1]}</h1>
  ${ls.length ? `<div class="lessons">${ls.map(l => `<a class="lrow" href="#l-${l.id}"><span class="th" style="--c:${s[3]}"><img src="${IMG}s/${id}.webp" alt="" loading="lazy" onerror="this.remove()"><i>${l.n}</i></span><span class="tt"><b>${x.lesN} ${l.n}. ${esc(lt(l))}</b><small>${l.minutes} ${x.minutes} · ${x.tabs.join(' · ')}</small></span><span class="badge ${l.free ? 'free' : 'lk'}">${l.free ? x.free : x.locked}</span></a>`).join('')}</div>`
      : `<div class="empty"><h3>${x.soonH}</h3><p class="sub" style="margin:0 auto 16px">${x.soonP}</p><a class="btn wa" href="${waLink(x.topic + ' ' + sname(s) + ', ' + g + ' ' + x.grade + ', ' + x.qs[q - 1])}">${x.ask}</a></div>`}${foot()}`;
}
async function vLesson(id) {
  const x = t(), l = LESSONS.find(z => z.id === id); if (!l) return vHome();
  const s = sub(l.s);
  const content = (l.free || hasAccess()) ? await loadContent(id) : null;
  const n = content ? [content.slides.length, content.quiz.length, content.sheet.length, '', ''] : ['', '', '', '', ''];
  const sl = content ? content.slides : null;
  return `<div class="crumbs"><a href="#home">${x.subjects}</a>›<a href="#s-${l.s}">${esc(sname(s))}</a>›<a href="#q-${l.s}-${l.g}-${l.q}">${l.g} ${x.grade}, ${x.qs[l.q - 1]}</a>›<span>${x.lesN} ${l.n}</span></div>
  <div class="lhero" style="--c:${s[3]}"><div class="txt"><div class="meta1">${esc(sname(s))} · ${l.g} ${x.grade} · ${x.lesN} ${l.n} · ${l.minutes} ${x.minutes} · ${l.free ? x.free : x.locked}</div>
  <h1 class="t">${esc(lt(l))}</h1>
  <div class="goals"><b style="background:none;color:var(--mut);padding:0">${x.goalsH}:</b><span>${esc(l.goal)}</span></div>
  <button class="btn blue big" data-run="0">▶ ${x.run}</button><p class="sub" style="margin:10px 0 0">${x.runNote}</p></div><img src="${IMG}s/${l.s}.webp" alt="" onerror="this.remove()"></div>
  <h2 style="font-size:24px;margin-top:22px">${x.inside}</h2>
  <div class="mats">${x.mats.map((m, i) => `<div class="mat"><div class="ico" style="background:${['#dff1fa', '#fff1c7', '#fde7d6', '#d8f3e3', '#e3e9ff'][i]};color:${['#0a5f86', '#6b4e00', '#8a3d0a', '#115c33', '#2b3a9e'][i]}">${m[0]}</div><div class="tx"><b>${m[1]}</b><small>${n[i] ? n[i] + ' ' : ''}${m[2]}</small>${i === 0 && sl ? `<div class="outline">${sl.map(z => `<div>${esc(z.h)}</div>`).join('')}</div>` : ''}</div><button class="btn ghost" data-run="${i}">${x.open}</button></div>`).join('')}</div>${foot()}`;
}
function vLogin(reg) {
  const x = t();
  if (PROFILE) { location.hash = '#cabinet'; return ''; }
  const next = new URLSearchParams(location.hash.split('?')[1] || '').get('next') || '';
  return `<h1 class="t">${reg ? x.regH : x.loginH}</h1>
  ${next ? `<div class="alert">${x.needLogin}</div>` : ''}${HAS_SB ? '' : `<div class="alert">${x.eNoDb}</div>`}
  <form class="form" id="authForm" novalidate>
    ${reg ? `<label>${x.fio}<input class="inp" id="fName" autocomplete="name" required></label>` : ''}
    <label>${x.phone}<input class="inp" id="fPhone" type="tel" inputmode="tel" placeholder="+7 7__ ___ __ __" autocomplete="tel" required></label>
    <label>${reg ? x.pass2 : x.pass}<input class="inp" id="fPass" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required></label>
    ${reg ? `<label>${x.school}<input class="inp" id="fSchool"></label><label class="chk"><input type="checkbox" id="fAgree"><span>${x.agree}</span></label>` : ''}
    <div class="msg err" id="fMsg"></div>
    <button class="btn blue big" type="submit">${reg ? x.doReg : x.doLogin}</button>
    <a href="${reg ? '#login' : '#reg'}${next ? '?next=' + encodeURIComponent(next) : ''}">${reg ? x.hasAcc : x.noAcc}</a>
    ${reg ? '' : `<a href="${waLink(x.forgot)}">${x.forgot}</a>`}
  </form>${foot()}`;
}
async function vCabinet() {
  const x = t();
  if (!PROFILE) { location.hash = '#login'; return ''; }
  const now = new Date(), tr = new Date(PROFILE.trial_until), pr = PROFILE.pro_until ? new Date(PROFILE.pro_until) : null;
  const st = pr && pr > now ? `${x.pro} · ${x.until} ${dateStr(pr)}` : tr > now ? `${x.trial} · ${x.until} ${dateStr(tr)}` : x.off;
  const { data: pays } = await sb.from('payments').select('months,amount,method,created_at,pro_until_after').order('created_at', { ascending: false });
  return `<h1 class="t">${x.cabH}</h1>
  <div class="kpis"><div class="kpi"><small>${x.status}</small><b>${esc(st)}</b></div><div class="kpi"><small>${x.phone}</small><b>+${esc(PROFILE.phone)}</b></div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px"><a class="btn sun" href="#pricing">${x.extend}</a><button class="btn ghost" id="logout">${x.logout}</button>${PROFILE.is_admin ? '<a class="btn ghost" href="admin.html">Админ</a>' : ''}</div>
  <div class="panel"><form class="form" id="profForm"><label>${x.fio}<input class="inp" id="pName" value="${esc(PROFILE.name)}"></label><label>${x.school}<input class="inp" id="pSchool" value="${esc(PROFILE.school)}"></label><div class="msg" id="pMsg"></div><button class="btn blue" type="submit">${x.save}</button></form></div>
  <h2 style="font-size:24px;margin:26px 0 10px">${x.hist}</h2>
  ${pays && pays.length ? `<div style="overflow-x:auto"><table><tr><th>${x.date}</th><th>Тариф</th><th>₸</th><th>${x.until}</th></tr>${pays.map(p => `<tr><td>${dateStr(p.created_at)}</td><td>${p.months} ${L === 'kk' ? 'ай' : 'мес.'}</td><td>${fmt(p.amount)}</td><td>${dateStr(p.pro_until_after)}</td></tr>`).join('')}</table></div>` : `<p class="sub">${x.noPay}</p>`}${foot()}`;
}
function vPricing() {
  const x = t(), base = C.PLANS[0].price;
  return `<h1 class="t">${x.prH}</h1><p class="sub">${x.prP}</p>
  ${PROFILE && !hasAccess() ? `<div class="alert">${x.needPay}</div>` : ''}
  <div class="plans">${C.PLANS.map(p => { const pm = Math.round(p.price / p.months), save = Math.round((1 - pm / base) * 100); return `<div class="plan ${p.hit ? 'hit' : ''}">${p.hit ? `<span class="tag">${x.hit}</span>` : ''}<h3>${p[L]}</h3><div class="pr">${fmt(p.price)} ₸</div><div class="pm">${fmt(pm)} ₸ ${x.perMonth}${save > 0 ? ` · −${save}%` : ''}</div><ul>${x.planInc.map(i => `<li>${i}</li>`).join('')}</ul><a class="btn ${p.hit ? 'sun' : 'blue'}" href="${waLink(x.buyMsg(fmt(p.price), p[L]) + (PROFILE ? '+' + PROFILE.phone : ''))}">${x.buy}</a></div>` }).join('')}</div>
  <h2 style="font-size:24px;margin:28px 0 10px">${x.howH}</h2><ol>${x.how.map(h => `<li style="margin-bottom:6px">${h}</li>`).join('')}</ol>${foot()}`;
}
let LEGAL = null;
async function vLegal(k) {
  LEGAL = LEGAL || await fetch('legal.json').then(r => r.json());
  const d = LEGAL[k][L] || LEGAL[k].ru, S = C.SELLER;
  const fill = s => (S.iin && !/_/.test(S.iin) ? s : s.replace(/ \((ИИН\/БИН|ЖСН\/БСН) \{iin\}, /g, ' (')).replace(/\{seller\}/g, esc(S.name)).replace(/\{iin\}/g, esc(S.iin)).replace(/\{city\}/g, esc(S.city)).replace(/\{wa\}/g, '+' + C.WA).replace(/\{trial\}/g, C.TRIAL_DAYS).replace(/\{plans\}/g, C.PLANS.map(p => `${p.ru} — ${fmt(p.price)} ₸`).join('; '));
  return `<article class="legal"><h1 class="t">${esc(d.title)}</h1><p class="sub">${esc(d.date)}</p>${d.body.map(b => b.h ? `<h2>${esc(b.h)}</h2>` : `<p>${fill(esc(b.p))}</p>`).join('')}</article>${foot()}`;
}

// ---------- player ----------
let P = null;
async function openPlayer(id, tab) {
  const x = t(), l = LESSONS.find(z => z.id === id);
  if (!l.free) {
    if (!PROFILE) { location.hash = '#login?next=' + encodeURIComponent('l-' + id); return; }
    if (!hasAccess()) { location.hash = '#pricing'; return; }
  }
  const c = await loadContent(id);
  if (!c) { toast(x.needPay); return; }
  P = { l, c, tab, si: 0, qa: {}, gs: {} };
  drawPlayer();
  document.body.style.overflow = 'hidden';
}
function closePlayer() { P = null; $('player').innerHTML = ''; document.body.style.overflow = ''; }
function drawPlayer() {
  const x = t(); if (!P) return;
  $('player').innerHTML = `<div class="player" id="pl"><div class="pbar"><span class="ttl">${esc(lt(P.l))}</span><div class="tabs" role="tablist">${(P.c.video ? [...x.tabs, L === 'kk' ? '▶ Видео' : '▶ Видео'] : x.tabs).map((y, i) => `<button role="tab" data-tab="${i}" aria-selected="${i === P.tab}">${y}</button>`).join('')}</div><button class="x" id="pFull" title="Fullscreen">⛶</button><button class="x" id="pX" aria-label="${x.close}">✕</button></div><div class="body" id="pb"></div></div>`;
  $('pX').onclick = closePlayer;
  $('pFull').onclick = () => { const e = $('pl'); try { document.fullscreenElement ? document.exitFullscreen() : (e.requestFullscreen || e.webkitRequestFullscreen).call(e) } catch (_) { } };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { P.tab = +b.dataset.tab; document.querySelectorAll('[data-tab]').forEach(z => z.setAttribute('aria-selected', z === b)); stage(); });
  stage();
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } if (a.length > 1 && a.every((v, i) => v === i)) [a[0], a[1]] = [a[1], a[0]]; return a }
function shake(b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake') }
// ---------- visuals (code-drawn pictures for lessons) ----------
function vis(v, sz) {
  if (!v) return '';
  const E = z => `<i>${esc(z)}</i>`, cls = 'vis' + (sz ? ' ' + sz : '');
  if (v.t === 'groups') return `<div class="${cls} groups">${Array.from({ length: v.n }, () => `<span class="plate">${Array.from({ length: v.k }, () => E(v.e)).join('')}</span>`).join('')}</div>`;
  if (v.t === 'array') return `<div class="${cls} arr" style="--c:${v.c}">${Array.from({ length: v.r * v.c }, () => E(v.e)).join('')}</div>`;
  if (v.t === 'eq') return `<div class="${cls} eq">${v.s.split('|').map((z, i) => `<span class="e${i}">${esc(z)}</span>`).join('')}</div>`;
  if (v.t === 'parts') return `<div class="${cls} parts"><div><b>${v.a}</b><small>${esc(v.la)}</small></div><em>·</em><div><b>${v.b}</b><small>${esc(v.lb)}</small></div><em>=</em><div class="r"><b>${v.c}</b><small>${esc(v.lc)}</small></div></div>`;
  if (v.t === 'light') return `<div class="${cls} light">${v.items.map(z => `<div><span style="background:${z[0]}"></span>${esc(z[1])}</div>`).join('')}</div>`;
  return '';
}
const QV = q => Array.isArray(q) ? { q: q[0], o: q[1], a: q[2] } : q;
function gamesOf(c) { return c.games || (c.game ? [c.game] : []) }
function stage() {
  const st = $('pb'), x = t(), c = P.c, kk = L === 'kk';
  if (P.tab === 0) {
    const s = c.slides[P.si], rev = P.rev === P.si;
    st.innerHTML = `<div class="slide${s.cover ? ' cover' : ''}${s.kind ? ' k-' + s.kind : ''}${s.vis ? ' hasvis' : ''}">${s.icon ? `<span class="sicon" aria-hidden="true">${esc(s.icon)}</span>` : ''}${s.tag ? `<span class="stag">${esc(s.tag)}</span>` : ''}<h2>${esc(s.h)}</h2>${s.big ? `<div class="big">${esc(s.big)}</div>` : ''}${vis(s.vis)}${(s.p || []).map(z => `<p>${esc(z)}</p>`).join('')}${s.ask ? `<div class="ask"><b>❓ ${esc(s.ask.q)}</b>${rev ? `<div class="ans">✅ ${esc(s.ask.a)}</div>` : `<button class="btn sun" id="rv">${kk ? 'Жауабын көрсету' : 'Показать ответ'}</button>`}</div>` : ''}<span class="pg">${P.si + 1} / ${c.slides.length}</span><span class="prog" style="width:${(P.si + 1) / c.slides.length * 100}%"></span></div><div class="ctrl"><button class="btn ghost" id="sp" ${P.si ? '' : 'disabled'}>← ${x.prev}</button><button class="btn sun" id="sn" ${P.si < c.slides.length - 1 ? '' : 'disabled'}>${x.next} →</button></div>`;
    $('sp').onclick = () => { P.si = Math.max(0, P.si - 1); stage() }; $('sn').onclick = () => { P.si = Math.min(c.slides.length - 1, P.si + 1); stage() };
    if ($('rv')) $('rv').onclick = () => { P.rev = P.si; stage() };
  }
  if (P.tab === 1) {
    const Q = c.quiz.map(QV), a = P.qa; P.qi = P.qi || 0;
    const right = Q.filter((q, i) => a[i] === q.a).length;
    if (P.qi >= Q.length) {
      const pct = right / Q.length, stars = pct >= .9 ? 3 : pct >= .6 ? 2 : 1;
      st.innerHTML = `<div class="quiz qend"><div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><div class="score">${x.check}: ${right} / ${Q.length}</div><div class="rev">${Q.map((q, i) => `<div class="${a[i] === q.a ? 'ok' : 'no'}">${i + 1}. ${esc(q.q)} — <b>${esc(q.o[q.a])}</b></div>`).join('')}</div><div class="ctrl"><button class="btn sun" id="qr">${x.retry}</button></div></div>`;
      $('qr').onclick = () => { P.qa = {}; P.qi = 0; stage() };
    } else {
      const i = P.qi, q = Q[i], done = a[i] !== undefined;
      st.innerHTML = `<div class="quiz qone"><div class="qprog">${Q.map((z, j) => `<span class="${a[j] === undefined ? (j === i ? 'cur' : '') : a[j] === Q[j].a ? 'ok' : 'no'}"></span>`).join('')}</div><div class="q"><small>${i + 1} / ${Q.length}</small><b>${esc(q.q)}</b>${vis(q.vis, 'sm')}<div class="opts">${q.o.map((o, j) => { let k = ''; if (done) { if (j === q.a) k = 'ok'; else if (j === a[i]) k = 'no' } return `<button data-o="${j}" class="${k}" ${done ? 'disabled' : ''}><span class="lt">${'ABCD'[j]}</span>${esc(o)}</button>` }).join('')}</div>${done && q.why ? `<div class="why ${a[i] === q.a ? 'ok' : 'no'}">${a[i] === q.a ? '✅' : '💡'} ${esc(q.why)}</div>` : ''}</div><div class="ctrl">${i ? `<button class="btn ghost" id="qp">← ${x.prev}</button>` : ''}${done ? `<button class="btn sun" id="qn">${i < Q.length - 1 ? x.next + ' →' : x.check}</button>` : ''}</div></div>`;
      st.querySelectorAll('.opts button').forEach(b => b.onclick = () => { a[i] = +b.dataset.o; stage() });
      if ($('qn')) $('qn').onclick = () => { P.qi++; stage() }; if ($('qp')) $('qp').onclick = () => { P.qi--; stage() };
    }
  }
  if (P.tab === 2) {
    const head = `<h3>${x.sheetT}: ${esc(lt(P.l))}</h3><div class="mt"><span>${x.name}: ____________________</span><span>${x.cls}: ______</span><span>${x.date}: ________</span></div>`;
    let body;
    if (c.sheet2) {
      const box = '<span class="bx"></span>';
      body = `<div class="tasks">${c.sheet2.map((z, n) => {
        let in_ = '';
        if (z.k === 'pic') in_ = `<div class="pics">${z.items.map(v => `<div class="pc">${vis(v, 'xs')}<div class="wr">${Array.from({ length: v.n }, () => '<u></u>').join(' + ')} = <u></u></div><div class="wr">${'<u></u> · <u></u> = <u></u>'}</div></div>`).join('')}</div>`;
        if (z.k === 'fill') in_ = `<div class="fills">${z.rows.map(r => `<div>${esc(r).replace(/□/g, box)}</div>`).join('')}</div>`;
        if (z.k === 'match') in_ = `<div class="match"><div>${z.left.map(r => `<span>${esc(r)}<i></i></span>`).join('')}</div><div>${z.right.map(r => `<span><i></i>${esc(r)}</span>`).join('')}</div></div>`;
        if (z.k === 'draw') in_ = `<div class="draws">${z.rows.map(r => `<div><b>${esc(r)}</b><span class="dbox"></span><div class="wr">= <u></u></div></div>`).join('')}</div>`;
        if (z.k === 'text') in_ = `<div class="txt">${(z.p || []).map(r => `<p>${esc(r)}</p>`).join('')}${Array.from({ length: z.lines || 2 }, () => '<span class="ln"></span>').join('')}</div>`;
        return `<section class="tk${z.star ? ' star' : ''}"><h4><span>${n + 1}</span>${z.star ? '⭐ ' : ''}${esc(z.h)}</h4>${in_}</section>`
      }).join('')}</div>${c.key ? `<details class="key"><summary>${kk ? 'Мұғалімге: жауаптары' : 'Для учителя: ответы'}</summary><ol>${c.key.map(k => `<li>${esc(k)}</li>`).join('')}</ol></details>` : ''}`;
    } else body = `<ol>${c.sheet.map(z => `<li>${esc(z)}<span class="ln"></span><span class="ln"></span></li>`).join('')}</ol>`;
    st.innerHTML = `<div class="sheet${c.sheet2 ? ' v2' : ''}">${head}${body}</div><div class="ctrl"><button class="btn sun" id="prn">🖨 ${x.print}</button></div>`;
    $('prn').onclick = () => window.print();
  }
  if (P.tab === 3) {
    const G = gamesOf(c); P.gi = P.gi || 0; const g = G[P.gi], S = P.gs;
    const sw = G.length > 1 ? `<div class="gsw">${G.map((z, i) => `<button data-g="${i}" class="${i === P.gi ? 'on' : ''}">${esc(z.name || z.h)}</button>`).join('')}</div>` : '';
    const again = `<div class="ctrl"><button class="btn sun" id="ga">${x.again}</button></div>`;
    if (g.type === 'order') {
      S.ord = S.ord || shuffle(g.items.map((_, i) => i)); S.k = S.k || 0;
      st.innerHTML = `${sw}<div class="game"><h2>${esc(g.h)}</h2><div class="pool">${S.ord.map(i => `<button data-i="${i}" class="${i < S.k ? 'done' : ''}">${esc(g.items[i])}</button>`).join('')}</div>${S.k >= g.items.length ? `<div class="score">${x.win}</div>${again}` : ''}</div>`;
      st.querySelectorAll('.pool button').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i < S.k) return; if (i === S.k) { S.k++; stage() } else shake(b) });
    }
    if (g.type === 'pairs') {
      S.r = S.r || shuffle(g.right.map((_, i) => i)); S.ok = S.ok || [];
      st.innerHTML = `${sw}<div class="game"><h2>${esc(g.h)}</h2><div class="pairs"><div class="col">${g.left.map((z, i) => `<button data-l="${i}" class="${S.ok.includes(i) ? 'done' : S.sl === i ? 'sel' : ''}">${esc(z)}</button>`).join('')}</div><div class="col">${S.r.map(i => `<button data-r="${i}" class="${S.ok.includes(i) ? 'done' : ''}">${esc(g.right[i])}</button>`).join('')}</div></div>${S.ok.length === g.left.length ? `<div class="score">${x.win}</div>${again}` : ''}</div>`;
      st.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const i = +b.dataset.l; if (S.ok.includes(i)) return; S.sl = i; stage() });
      st.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const i = +b.dataset.r; if (S.ok.includes(i) || S.sl === undefined) return; if (i === S.sl) { S.ok.push(i); S.sl = undefined; stage() } else shake(b) });
    }
    if (g.type === 'tf') {
      S.ord = S.ord || shuffle(g.items.map((_, i) => i)); S.i = S.i || 0; S.sc = S.sc || 0;
      if (S.i >= g.items.length) st.innerHTML = `${sw}<div class="game"><h2>${esc(g.h)}</h2><div class="stars">${S.sc}/${g.items.length}</div><div class="score">${S.sc === g.items.length ? x.win : (kk ? 'Жақсы! Тағы байқап көр' : 'Хорошо! Попробуй ещё')}</div>${again}</div>`;
      else {
        const it = g.items[S.ord[S.i]], res = S.last;
        st.innerHTML = `${sw}<div class="game tf"><h2>${esc(g.h)}</h2><div class="tfc ${res === undefined ? '' : res ? 'ok' : 'no'}">${esc(it[0])}</div><div class="tfb"><button class="t" data-v="1" ${res !== undefined ? 'disabled' : ''}>✔ ${kk ? 'ШЫН' : 'ВЕРНО'}</button><button class="f" data-v="0" ${res !== undefined ? 'disabled' : ''}>✘ ${kk ? 'ЖАЛҒАН' : 'НЕВЕРНО'}</button></div>${res !== undefined ? `<div class="why ${res ? 'ok' : 'no'}">${res ? '✅' : '💡'} ${esc(it[2] || '')}</div><div class="ctrl"><button class="btn sun" id="tn">${x.next} →</button></div>` : ''}<div class="gsc">${S.i + 1} / ${g.items.length} · ⭐ ${S.sc}</div></div>`;
        st.querySelectorAll('.tfb button').forEach(b => b.onclick = () => { const ok = (+b.dataset.v === 1) === it[1]; S.last = ok; if (ok) S.sc++; stage() });
        if ($('tn')) $('tn').onclick = () => { S.i++; S.last = undefined; stage() };
      }
    }
    if (g.type === 'race') {
      const mk = () => { const n = 2 + Math.floor(Math.random() * (g.max - 1)), k = 2 + Math.floor(Math.random() * (g.max - 1)), r = n * k; const o = new Set([r]); while (o.size < 3) { const d = r + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 4)); if (d > 0) o.add(d) } return { n, k, r, o: shuffle([...o]), e: g.emoji[Math.floor(Math.random() * g.emoji.length)] } };
      if (!S.on && S.end === undefined) {
        st.innerHTML = `${sw}<div class="game race"><h2>${esc(g.h)}</h2><p class="rp">${esc(g.p)}</p><div class="ctrl"><button class="btn sun big" id="rs">▶ ${kk ? 'Бастау' : 'Старт'}</button></div></div>`;
        $('rs').onclick = () => { S.on = 1; S.sc = 0; S.t = g.sec; S.cur = mk(); clearInterval(P.tm); P.tm = setInterval(() => { if (!P || P.tab !== 3) { clearInterval(P && P.tm); return } S.t--; if (S.t <= 0) { clearInterval(P.tm); S.on = 0; S.end = 1 } stage() }, 1000); stage() };
      } else if (S.end) {
        st.innerHTML = `${sw}<div class="game race"><h2>${esc(g.h)}</h2><div class="stars">${S.sc}</div><div class="score">${kk ? 'дұрыс жауап!' : 'правильных ответов!'}</div><div class="ctrl"><button class="btn sun" id="ga">${x.again}</button></div></div>`;
      } else {
        const q = S.cur;
        st.innerHTML = `${sw}<div class="game race"><div class="rtop"><span>⏱ ${S.t}</span><span>⭐ ${S.sc}</span></div>${vis({ t: 'groups', n: q.k, k: q.n, e: q.e }, 'sm')}<div class="rq">${q.n} · ${q.k} = ?</div><div class="ropts">${q.o.map(v => `<button data-v="${v}">${v}</button>`).join('')}</div></div>`;
        st.querySelectorAll('.ropts button').forEach(b => b.onclick = () => { if (+b.dataset.v === q.r) { S.sc++; S.cur = mk(); stage() } else shake(b) });
      }
    }
    st.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { clearInterval(P.tm); P.gi = +b.dataset.g; P.gs = {}; stage() });
    if ($('ga')) $('ga').onclick = () => { clearInterval(P.tm); P.gs = {}; stage() };
  }
  if (P.tab === 4) { const b = c.board; st.innerHTML = `<div class="board"><h2>${esc(b.h)}</h2>${b.p.map(z => `<p>• ${esc(z)}</p>`).join('')}</div>` }
  if (P.tab === 5 && c.video) { st.innerHTML = `<div class="vid"><video src="${esc(c.video)}" controls playsinline preload="metadata" poster="${esc(c.poster || '')}"></video></div>` }
}
document.addEventListener('keydown', e => {
  if (!P) return;
  if (e.key === 'Escape' && !document.fullscreenElement) { closePlayer(); return; }
  if (P.tab !== 0) return;
  if (e.key === 'ArrowRight' && P.si < P.c.slides.length - 1) { P.si++; stage() }
  if (e.key === 'ArrowLeft' && P.si > 0) { P.si--; stage() }
});

// ---------- auth actions ----------
async function submitAuth(reg) {
  const x = t(), msg = $('fMsg'); msg.textContent = '';
  if (!sb) { msg.textContent = x.eNoDb; return; }
  const phone = normPhone($('fPhone').value), pass = $('fPass').value;
  if (!/^77\d{9}$/.test(phone)) { msg.textContent = x.ePhone; return; }
  if (pass.length < 6) { msg.textContent = x.ePass; return; }
  const next = new URLSearchParams(location.hash.split('?')[1] || '').get('next');
  if (reg) {
    if (!$('fAgree').checked) { msg.textContent = x.eAgree; return; }
    const { error } = await sb.auth.signUp({ email: phoneEmail(phone), password: pass, options: { data: { phone, name: $('fName').value.trim(), school: $('fSchool').value.trim() } } });
    if (error) { msg.textContent = /registered|exists/i.test(error.message) ? x.eExists : error.message; return; }
  } else {
    const { error } = await sb.auth.signInWithPassword({ email: phoneEmail(phone), password: pass });
    if (error) { msg.textContent = x.eLogin; return; }
  }
  await loadProfile(); chrome();
  location.hash = next ? '#' + next : '#home';
}

// ---------- router ----------
const app = $('app');
function toast(s) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = s; document.body.appendChild(d); setTimeout(() => d.remove(), 3000) }
async function route() {
  const h = location.hash.slice(1).split('?')[0] || 'home'; let m;
  $('side').classList.remove('open');
  document.querySelectorAll('.side a.m').forEach(a => a.classList.toggle('on', a.dataset.r === (h.startsWith('l-') || h.startsWith('s-') || h.startsWith('q-') ? 'home' : h)));
  let html;
  if ((m = h.match(/^l-(.+)$/))) html = await vLesson(m[1]);
  else if ((m = h.match(/^q-([a-z]+)-(\d+)-(\d)$/))) html = vQuarter(m[1], +m[2], +m[3]);
  else if ((m = h.match(/^s-([a-z]+)$/))) html = vSubject(m[1]);
  else if (h === 'login') html = vLogin(false);
  else if (h === 'reg') html = vLogin(true);
  else if (h === 'cabinet') html = await vCabinet();
  else if (h === 'pricing') html = vPricing();
  else if (['oferta', 'refund', 'privacy'].includes(h)) html = await vLegal(h);
  else html = vHome();
  app.innerHTML = html; window.scrollTo(0, 0);
  document.querySelectorAll('[data-run]').forEach(b => b.onclick = () => openPlayer(m[1], +b.dataset.run));
  if ($('authForm')) $('authForm').onsubmit = e => { e.preventDefault(); submitAuth(h === 'reg') };
  if ($('logout')) $('logout').onclick = async () => { await sb.auth.signOut(); PROFILE = null; chrome(); location.hash = '#home' };
  if ($('profForm')) $('profForm').onsubmit = async e => { e.preventDefault(); const { error } = await sb.from('profiles').update({ name: $('pName').value.trim(), school: $('pSchool').value.trim() }).eq('id', PROFILE.id); $('pMsg').className = 'msg ' + (error ? 'err' : 'ok'); $('pMsg').textContent = error ? error.message : t().saved; };
}
function chrome() {
  const x = t(); document.documentElement.lang = L === 'kk' ? 'kk' : 'ru';
  document.querySelectorAll('[data-t]').forEach(e => { if (typeof x[e.dataset.t] === 'string') e.textContent = x[e.dataset.t] });
  $('lkk').setAttribute('aria-pressed', L === 'kk'); $('lru').setAttribute('aria-pressed', L === 'ru');
  const a = $('authBtn'); a.textContent = PROFILE ? x.cab : x.login; a.href = PROFILE ? '#cabinet' : '#login';
}
$('lkk').onclick = () => { L = 'kk'; try { localStorage.setItem('tl', 'kk') } catch (e) { } chrome(); route(); if (P) drawPlayer() };
$('lru').onclick = () => { L = 'ru'; try { localStorage.setItem('tl', 'ru') } catch (e) { } chrome(); route(); if (P) drawPlayer() };
$('burger').onclick = () => $('side').classList.toggle('open');
window.addEventListener('hashchange', route);
// NB: never await supabase calls inside onAuthStateChange — it deadlocks the auth lock and the site hangs. Defer instead.
let lastUid = null;
if (sb) sb.auth.onAuthStateChange((ev, session) => {
  const uid = session?.user?.id || null;
  if ((ev === 'SIGNED_OUT' || ev === 'SIGNED_IN') && uid !== lastUid) { lastUid = uid; setTimeout(async () => { await loadProfile(); chrome(); route(); }, 0); }
});
await Promise.all([loadCatalog(), loadProfile()]);
chrome(); route();
