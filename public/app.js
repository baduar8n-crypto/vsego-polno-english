const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const paths = {
  logo: '<path d="M5 5h14v10H11l-5 4v-4H5z"/><path d="M9 10h6m-3-3v6"/>',
  route: '<circle cx="6" cy="17" r="2"/><circle cx="18" cy="7" r="2"/><path d="M8 17h5a2.5 2.5 0 0 0 0-5H11a2.5 2.5 0 0 1 0-5h5"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/>',
  user: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6l1-8z"/>',
  flame: '<path d="M12 22c-4 0-7-2.8-7-6.6 0-2.8 1.5-4.8 3-6.4.2 1.7 1 2.7 2 3.1-.4-4.3 2-7.7 4.5-10.1-.3 4.2 4.5 6.7 4.5 13.4 0 3.8-3 6.6-7 6.6z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  chat: '<path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 10.6 10.6 0 0 1-3.5-.7L4 21l1.2-4a8.5 8.5 0 1 1 15.3-5.5Z"/><path d="M8.5 11.5h.1m3.4 0h.1m3.4 0h.1" stroke-width="2.7"/>',
  coffee: '<path d="M4 9h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm13 1h2a2 2 0 0 1 0 4h-2M3 21h16M8 3v3m5-3v3"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-11 5h2m3 0h2"/>',
  bag: '<path d="M5 8h14l1 13H4Zm4 2V6a3 3 0 0 1 6 0v4"/>',
  train: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="m8 18-2 3m10-3 2 3M5 10h14M9 14h.1m5.9 0h.1"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  crown: '<path d="m3 7 4 4 5-7 5 7 4-4-2 12H5zM5 16h14"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  star: '<path d="m12 2 2.9 6 6.6.9-4.8 4.7 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6-4.8-4.7L9.1 8z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  logout: '<path d="M10 4H5v16h5m5-12 4 4-4 4m-5-4h9"/>',
  filter: '<circle cx="10" cy="10" r="5.8"/><path d="m15 15 4 4"/>',
};

const icon = (name, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.route}</svg>`;
const html = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const number = new Intl.NumberFormat('ru');
const dayLetter = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
const dayFull = new Intl.DateTimeFormat('ru', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const plural = (amount, forms) => forms[amount % 100 >= 11 && amount % 100 <= 14 ? 2 : amount % 10 === 1 ? 0 : [2, 3, 4].includes(amount % 10) ? 1 : 2];
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const nav = [['route', 'route', 'Маршрут'], ['catalog', 'crown', 'Полный курс'], ['words', 'book', 'Словарь'], ['profile', 'user', 'Личный кабинет']];
const types = { choice: 'Значение', listen: 'На слух', build: 'Порядок слов', scene: 'Диалог', pairs: 'Словарь', write: 'Письмо' };
let state;
let run;
let busy = false;
let activeAudio;
let flashTimer;
let selectedUnit;
let muted = localStorage.getItem('quiet') === 'yes';
let synth;

function enableEffects() {
  if (muted || !window.AudioContext) return;
  synth ??= new AudioContext();
  if (synth.state === 'suspended') synth.resume().catch(() => {});
}

function effect(kind) {
  if (!synth || muted) return;
  const melody = { yes: [659, 988], no: [220, 165], finish: [392, 494, 587, 784, 988, 1175], tick: [440] }[kind];
  melody.forEach((pitch, i) => {
    const tone = synth.createOscillator();
    const volume = synth.createGain();
    const start = synth.currentTime + i * .11;
    const end = start + (kind === 'tick' ? .065 : kind === 'no' ? .25 : .55);
    tone.type = kind === 'finish' ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(kind === 'tick' ? pitch * 2 : pitch, start);
    tone.frequency.exponentialRampToValueAtTime(kind === 'no' ? pitch * .65 : pitch, end);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(.075, start + .012);
    volume.gain.exponentialRampToValueAtTime(.0001, end);
    tone.connect(volume).connect(synth.destination);
    tone.start(start);
    tone.stop(end);
  });
}

function muteControl() {
  const label = muted ? 'Включить звуки ответов' : 'Отключить звуки ответов';
  return `<button class="effects" data-action="mute" title="${label}" aria-label="${label}" aria-pressed="${muted}">${icon('volume', 20)}</button>`;
}

function route() {
  const page = location.hash.slice(1);
  if (page === 'admin') return state.user?.admin ? 'admin' : 'profile';
  if (['terms','privacy','support'].includes(page)) return page;
  return nav.some(([id]) => id === page) ? page : 'route';
}

async function api(path, data) {
  const response = await fetch('/api/' + path, {
    method: data ? 'POST' : 'GET',
    headers: { 'X-Time-Zone': zone, ...(window.parent !== window ? { 'X-Course-View': 'embedded' } : {}), ...(data ? { 'Content-Type': 'application/json' } : {}) },
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Не удалось выполнить запрос.');
  return result;
}

function flash(text) {
  clearTimeout(flashTimer);
  toast.textContent = text;
  toast.hidden = false;
  flashTimer = setTimeout(() => { toast.hidden = true; }, 4400);
}

function initials(name) {
  return html(name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase());
}

function play(url, slow = false) {
  if (activeAudio) activeAudio.pause();
  window.speechSynthesis?.cancel();
  if(url.startsWith('speech:')){
    if(!window.speechSynthesis) return flash('Браузер не поддерживает синтез речи');
    const voice=new SpeechSynthesisUtterance(url.slice(7));
    voice.lang='en-GB';
    voice.rate=slow ? 0.72 : 0.94;
    speechSynthesis.speak(voice);
    return;
  }
  const audio = new Audio(url);
  activeAudio = audio;
  audio.playbackRate = slow ? 0.75 : 1;
  audio.play().catch(error => {
    if (error.name !== 'AbortError') flash('Не удалось воспроизвести звук. Попробуй ещё раз.');
  });
}

function sound(url, label, slow = false, soundClass = 'audio-button') {
  return `<button type="button" class="${soundClass}" data-action="sound" data-audio="${html(url)}" ${slow ? 'data-slow="true"' : ''} aria-label="${html(label)}" title="${html(label)}">${icon('volume', 22)}${slow ? '<span>0,75×</span>' : ''}</button>`;
}

function brand() {
  return `<a class="brand" href="#route" aria-label="Всего полно, маршрут"><span class="brand-mark">${icon('logo', 26)}</span><span class="brand-name">всего полно<span>.</span></span></a>`;
}

function sidebar(page) {
  return `<aside class="sidebar">${brand()}
    <nav aria-label="Основная навигация">
      ${nav.map(([id, symbol, text]) => `<a href="#${id}" class="nav-link${page === id ? ' is-active' : ''}" ${page === id ? 'aria-current="page"' : ''}>${icon(symbol, 21)}<span>${text}</span></a>`).join('')}
    </nav>
  </aside>`;
}

function footer() {
  return `<footer class="site-footer" aria-label="Информация о сайте">
    <a href="#catalog">Полный курс</a><a href="#terms">Пользовательское соглашение</a>
    <a href="#privacy">Политика конфиденциальности</a><a href="#support">Поддержка</a>
    <span>© ${new Date().getFullYear()} Всего полно</span>
  </footer>`;
}

function supportLink() {
  const value = state.commerce.contact;
  if (!value) return '<p>Контакт поддержки будет опубликован до открытия оплаты.</p>';
  return `<div class="button-row"><a class="button button-green" href="mailto:${html(value)}">${html(value)}</a>
    ${state.commerce.telegram ? `<a class="button button-secondary" href="https://t.me/${html(state.commerce.telegram.slice(1))}" target="_blank" rel="noopener">${html(state.commerce.telegram)}</a>` : ''}</div>`;
}

function commercePage() {
  const offer = state.commerce;
  return `<article class="inner-page commerce-page"><div class="page-title"><h1>Полный курс английского</h1>
     <p>400 уроков на восьми ступенях. Пока оплата не подключена, весь курс открыт бесплатно.</p></div>
    <div class="offer-panel">
      <div><span class="eyebrow">ЦИФРОВОЙ ДОСТУП</span><h2>${html(offer.product)}</h2>
        <p>Уроки с диалогами, аудированием, заданиями на составление фраз и письмом. В личном кабинете сохраняются результаты, слова и дневная цель.</p>
        <p>Доступ к платным урокам предоставляется в том аккаунте, с которого оформлен заказ. Заниматься можно через браузер на компьютере и телефоне.</p>
      </div>
      <div class="offer-details">
         <dl><div><dt>Состав</dt><dd>400 уроков курса, сейчас доступны бесплатно</dd></div>
        <div><dt>30 дней</dt><dd>${number.format(offer.price)} ₽, разовый доступ</dd></div>
        <div><dt>365 дней</dt><dd>${number.format(offer.yearPrice)} ₽, разовый доступ</dd></div>
        <div><dt>Срок</dt><dd>С момента подтверждения оплаты и открытия доступа. Автоматического продления нет.</dd></div>
        <div><dt>Выдача</dt><dd>${html(offer.fulfilment)}</dd></div></dl>
         <p class="purchase-status"><strong>Оформление заказа скоро</strong><span>Оплата пока не принимается, все уроки открыты бесплатно.</span></p>
        <a class="button button-secondary" href="#support">Задать вопрос ${icon('arrow',18)}</a>
      </div>
    </div><section class="offer-after"><h2>Перед покупкой</h2>
      <p>Пройди бесплатные уроки, создай аккаунт и прочитай условия доступа и обработки данных.</p>
      <div class="button-row"><a class="button button-secondary" href="#terms">Условия использования</a><a class="button button-secondary" href="#privacy">Обработка данных</a></div>
    </section></article>`;
}

function legalPage(type) {
  const offer = state.commerce;
  const contact = offer.contact || 'контакт будет опубликован до открытия оплаты';
  const merchant = offer.merchant || 'данные исполнителя будут опубликованы до открытия оплаты';
  if (type === 'support') return `<article class="inner-page legal-page"><h1>Поддержка</h1>
    <p>Напиши нам о входе в аккаунт, доступе к урокам, ошибке в задании или вопросе по оплате. Укажи почту аккаунта и название урока, если вопрос касается конкретного задания.</p>
    ${supportLink()}</article>`;
  if (type === 'terms') return `<article class="inner-page legal-page"><h1>Пользовательское соглашение</h1>
    <p>Редакция от 17 декабря 2026 года. Исполнитель — ${html(merchant)}. Контакт для обращений — ${html(contact)}.</p>
    <h2>1. Предмет соглашения</h2><p>Сервис «Всего полно» предоставляет интерактивные уроки английского языка через сайт. Использование сервиса означает принятие этих условий. Для сохранения прогресса пользователь создаёт личный аккаунт.</p>
    <h2>2. Доступ к урокам</h2><p>Два первых урока доступны бесплатно. Полный доступ включает ещё 398 уроков действующего курса, аудирование, проверку ответов, словарь и сохранение результата. Состав уроков представлен на странице полного курса. Доступ привязывается к аккаунту покупателя.</p>
    <h2>3. Цена и выдача</h2><p>Доступ на 30 дней стоит 150 рублей, на 365 дней — 1 999 рублей. Срок начинает течь после подтверждения оплаты и открытия доступа в аккаунте покупателя. Продление не происходит автоматически. Оплата станет доступна после подключения платёжного сервиса. При успешной оплате доступ открывается в личном кабинете. Если выдача задержалась, покупатель может обратиться в поддержку.</p>
    <h2>4. Использование аккаунта</h2><p>Пользователь отвечает за сохранность пароля и точность адреса электронной почты. При проблемах с доступом нужно обратиться в поддержку. Запрещено использовать чужие аккаунты, вмешиваться в работу сайта и размещать вредоносные материалы.</p>
    <h2>5. Возврат и обращения</h2><p>${html(offer.refunds)} Приложите почту аккаунта, дату и сведения о платеже. Решение и сумму возврата сообщим в ответе. При неисправности доступа пользователь вправе потребовать устранения проблемы или возврата в соответствии с применимым законом.</p>
    <h2>6. Обновление условий</h2><p>Изменения публикуются на этой странице с новой датой редакции. Условия уже оплаченного доступа не ухудшаются без согласия покупателя.</p>
    <p>По вопросам соглашения обратись в <a href="#support">поддержку</a>.</p></article>`;
  return `<article class="inner-page legal-page"><h1>Политика конфиденциальности</h1>
    <p>Редакция от 17 декабря 2026 года. Оператор персональных данных — ${html(merchant)}. Контакт для обращений — ${html(contact)}.</p>
    <h2>1. Какие сведения обрабатываются</h2><p>При регистрации пользователь передаёт имя, адрес электронной почты и пароль. Сервис хранит защищённый хеш пароля, сведения о пройденных уроках, ответы и настройки дневной цели. Для работы входа браузер получает сеансовый cookie. Сервер может записывать технические данные запроса для защиты и диагностики.</p>
    <h2>2. Для чего используются данные</h2><p>Данные нужны для создания аккаунта, проверки входа, сохранения прогресса, выдачи доступа к урокам, ответов поддержки и защиты сайта. После подключения оплаты сведения о платеже будут обрабатываться платёжным провайдером, информация о нём появится до оформления заказа.</p>
    <h2>3. Хранение и доступ</h2><p>Данные аккаунта и прогресса хранятся на сервере сервиса. Доступ к списку пользователей есть у администратора. Пароль хранится в виде криптографического хеша. Сеансовый cookie действует до 30 дней. Данные аккаунта хранятся до его удаления или прекращения работы сервиса, если закон не требует иного срока.</p>
    <h2>4. Права пользователя</h2><p>Пользователь может изменить имя, дневную цель и пароль в личном кабинете. Для получения копии данных, уточнения сведений, удаления аккаунта или отзыва согласия обратись в поддержку с почты аккаунта. Запрос рассматривается в сроки, установленные применимым законом.</p>
    <h2>5. Передача и обновления</h2><p>Данные не продаются. Передача допускается подрядчикам для работы сервиса, по законному требованию уполномоченных органов и платёжному провайдеру при оформлении покупки. Изменения политики публикуются на этой странице с новой датой редакции.</p>
    <p>По вопросам персональных данных обратись в <a href="#support">поддержку</a>.</p></article>`;
}

function header() {
  return `<header class="topbar">
    <div class="mobile-brand">${brand()}</div>
    <div class="top-actions">
      ${muteControl()}
      <span class="metric flame" title="Дни подряд" aria-label="${state.streak} дней подряд">${icon('flame', 20)}<b>${number.format(state.streak)}</b></span>
      <span class="metric xp" aria-label="${state.xp} опыта">${icon('bolt', 20)}<b>${number.format(state.xp)} XP</b></span>
      ${state.user
        ? `<a class="top-avatar" href="#profile" aria-label="Личный кабинет">${initials(state.user.name)}</a>`
        : '<button class="button top-login" data-action="login">Войти</button>'}
    </div>
  </header>`;
}

function locked(lesson) {
  return !lesson.free && !state.user?.fullAccess;
}

function dashboard() {
  const done = Object.keys(state.completed).length;
  const available = state.lessons.filter(lesson => !(lesson.id in state.completed) && !locked(lesson));
  const active = available.find(lesson => lesson.unit === selectedUnit) || available[0];
  const units = [...new Set(state.lessons.map(lesson => lesson.unit))];
  selectedUnit ??= active?.unit || units[0];
  const current = state.lessons.find(lesson => lesson.unit === selectedUnit);
  const stageLessons = state.lessons.filter(lesson => lesson.stage === current.stage);
  const stageDone = stageLessons.filter(lesson => lesson.id in state.completed).length;
  const heroAction = active ? `data-action="start" data-id="${active.id}"` : 'data-action="buy"';
  const caption = active
    ? `<button class="button button-primary" ${heroAction}>${done ? 'Продолжить' : 'Начать урок'} ${icon('arrow', 19)}</button><span class="hero-time">${icon('clock', 16)} ${active.time} мин</span>`
    : state.user?.fullAccess
      ? '<a class="button button-primary" href="#words">Открыть словарь</a>'
      : `<button class="button button-primary" ${heroAction}>Открыть полный доступ ${icon('arrow', 19)}</button>`;
  return `<div class="dashboard">
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <span class="hero-tag">АНГЛИЙСКИЙ　 /　 УРОК ${String(state.lessons.indexOf(active || current)+1).padStart(3,'0')}</span>
        <h1 id="hero-heading">${html(active?.title || 'Курс пройден')}</h1>
        <p>${html(active?.description || 'Повтори знакомые выражения.')}</p>
        <div class="hero-actions">${caption}</div>
      </div>
      <img class="city" src="/london.svg" alt="">
    </section>
    <nav class="levels" aria-label="Ступени курса">${Array.from({length:8},(_,i)=>{
      const group=state.lessons.filter(l=>l.stage===i+1);
      return `<button data-action="level" data-index="${i+1}" aria-label="Ступень ${i+1}. ${html(group[0].skill)}" aria-pressed="${current.stage===i+1}"><b>0${i+1}</b><span>${html(['Старт','Основы','Диалоги','Практика','Общение','Ситуации','Речь','Эксперт'][i])}</span><progress max="${group.length}" value="${group.filter(l=>l.id in state.completed).length}"></progress></button>`;
    }).join('')}</nav>
    <div class="dashboard-grid">
      <section class="route-section" aria-labelledby="route-heading">
        <div class="section-heading"><h2 id="route-heading">Программа</h2><span class="route-count">${done} / ${state.lessons.length} уроков</span></div>
        <div class="catalog">
          <select id="unit" aria-label="Раздел курса">${units.map((unit, i) => {
            const lesson = state.lessons.find(item => item.unit === unit);
            const group = !i || state.lessons.find(item => item.unit === units[i-1]).stage !== lesson.stage;
            return (group ? (i ? '</optgroup>' : '') + `<optgroup label="${lesson.stage}. ${html(lesson.skill)}">` : '') +
              `<option ${selectedUnit === unit ? 'selected' : ''} value="${html(unit)}">${i+1}. ${html(unit)}</option>`;
          }).join('')}</optgroup></select>
          <label class="word-search">${icon('filter', 20)}<input type="search" id="course-search" aria-label="Поиск по курсу" placeholder="Найти урок или тему"></label>
        </div>
        <div class="stage-info"><span>Ступень ${current.stage} из 8 · ${html(current.skill)}</span><small>${stageDone} / ${stageLessons.length}</small>
          <progress aria-label="Пройдено на ступени" max="${stageLessons.length}" value="${stageDone}"></progress>
        </div>
        <ol class="lesson-list">${state.lessons.map((lesson, index) => lesson.unit === selectedUnit ? lessonRow(lesson, index, active?.id) : '').join('')}</ol>
        <div class="chapter-links"><button class="button button-secondary" data-action="previous-unit" ${selectedUnit === units[0] ? 'disabled' : ''}>← Назад</button>
          <button class="button button-green" data-action="next-unit" ${selectedUnit === units.at(-1) ? 'disabled' : ''}>Следующий раздел →</button></div>
      </section>
      <aside class="widgets" aria-label="Прогресс и полный доступ">
        <section class="widget goal-widget">
          <div class="widget-head"><span class="widget-icon mint">${icon('target', 21)}</span><h2>Цель на день</h2></div>
          <div class="goal-caption"><span>${state.today >= state.goal ? 'Цель выполнена!' : 'Пройдено сегодня'}</span><b>${state.today} / ${state.goal}</b></div>
          <progress max="${state.goal}" value="${Math.min(state.today, state.goal)}" aria-label="Дневная цель"></progress>
          <div class="week">${state.week.map(({ date, done }, i) => `<span class="week-day${i === 6 ? ' current' : ''}${done ? ' done' : ''}" title="${dayFull.format(new Date(date))}${done ? ', урок пройден' : ''}"><span>${dayLetter[new Date(date).getUTCDay()]}</span><i>${done ? icon('check', 13) : ''}</i></span>`).join('')}</div>
        </section>
        <section class="widget phrase-widget">
          <div class="widget-head"><span class="widget-icon yellow">${icon('chat', 20)}</span><h2>Фраза дня</h2></div>
          <div class="phrase-content"><div><strong lang="en">${html(state.phrase.text)}</strong><span>${html(state.phrase.meaning)}</span></div>${sound(state.phrase.audio, 'Прослушать фразу дня')}</div>
        </section>
        ${state.user?.fullAccess ? '' : `<section class="widget plus-widget"><div class="widget-head"><span class="widget-icon blue">${icon('crown', 21)}</span><h2>Полный доступ</h2></div><p>Все уроки маршрута, от знакомства до поездок.</p><button class="button button-secondary full" data-action="buy">Купить доступ ${icon('arrow', 17)}</button></section>`}
      </aside>
    </div>
  </div>`;
}

function lessonRow(lesson, index, activeId) {
  const completed = lesson.id in state.completed;
  const blocked = locked(lesson);
  const active = lesson.id === activeId;
  return `<li class="lesson-item${active ? ' current' : ''}${completed ? ' completed' : ''}">
    <span class="lesson-node ${lesson.color}">${completed ? icon('check',20) : String(index+1).padStart(2,'0')}</span>
    <button type="button" class="lesson-row" data-action="${blocked ? 'buy' : 'start'}" data-id="${lesson.id}" aria-label="${completed ? 'Повторить' : blocked ? 'Полный доступ' : 'Начать'}: ${html(lesson.title)}">
      <span class="lesson-text">
        <span class="lesson-index">${lesson.time} МИН · ${lesson.count} ЗАДАНИЙ${lesson.free ? '<span class="free-tag">Бесплатно</span>' : ''}</span>
        <strong>${html(lesson.title)}</strong><span class="lesson-description">${html(lesson.description)}</span>
      </span>
      <span class="lesson-end">${blocked ? icon('lock', 19) : completed ? icon('check', 20) : icon('arrow', 20)}</span>
    </button>
  </li>`;
}

function wordbook() {
  const words = state.lessons.flatMap(lesson => lesson.words.map(word => ({ ...word, lesson: lesson.title })));
  return `<section class="inner-page"><div class="page-title"><span class="widget-icon mint">${icon('book', 24)}</span><h1>Твой словарь</h1><p>Слова и выражения из пройденных уроков можно послушать и повторить.</p></div>
    ${words.length ? `<div class="panel word-panel"><label class="word-search">${icon('filter', 22)}<input type="search" id="word-search" aria-label="Найти слово или перевод" placeholder="Найти слово или перевод"></label>
      <p id="no-results" hidden>По этому запросу ничего не нашлось.</p>
      <ul class="word-list">${words.map(word => `<li data-word="${html(word.text.toLowerCase() + ' ' + word.meaning.toLowerCase())}"><div><strong lang="en">${html(word.text)}</strong><span>${html(word.meaning)}</span></div><small>${html(word.lesson)}</small>${sound(word.audio, 'Прослушать: ' + word.text)}</li>`).join('')}</ul></div>`
    : `<div class="panel empty-state"><h2>Здесь появятся первые слова</h2><p>Заверши любой урок, чтобы добавить его слова.</p><a class="button button-green" href="#route">К урокам ${icon('arrow', 18)}</a></div>`}
  </section>`;
}

function profile() {
  const { user } = state;
  if (!user) return `<section class="inner-page"><div class="page-title"><span class="widget-icon mint">${icon('user', 24)}</span><h1>Личный кабинет</h1><p>Создай аккаунт, чтобы сохранить прогресс и открыть его с другого устройства.</p></div>
    <div class="panel empty-state"><h2>Продолжи с того же места</h2><p>Уже пройденные уроки, очки и словарь перенесутся в аккаунт.</p>
    <div class="button-row"><button class="button button-green" data-action="register">Создать аккаунт</button><button class="button button-secondary" data-action="login">Войти</button></div></div></section>`;
  const done = Object.keys(state.completed).length;
  return `<section class="inner-page">
    <div class="page-title"><span class="profile-avatar">${initials(user.name)}</span><h1>${html(user.name)}</h1><p>${html(user.email)}</p></div>
    <dl class="profile-stats"><div><dt>Уроков пройдено</dt><dd>${done} / ${state.lessons.length}</dd></div><div><dt>Очки опыта</dt><dd>${number.format(state.xp)} XP</dd></div><div><dt>Дни подряд</dt><dd>${state.streak}</dd></div></dl>
    ${user.admin ? `<a class="button button-green admin-link" href="#admin">${icon('crown')} Управление учениками ${icon('arrow')}</a>` : ''}
    <div class="panel settings">
      <form data-form="profile"><h2>Настройки</h2><label>Имя <input name="name" minlength="2" maxlength="40" required autocomplete="name" value="${html(user.name)}"></label>
      <label>Цель на день <select name="goal">${[1, 2, 3].map(i => `<option value="${i}" ${i === state.goal ? 'selected' : ''}>${i} ${plural(i, ['урок', 'урока', 'уроков'])}</option>`).join('')}</select></label>
      <p class="form-message" aria-live="polite" hidden></p><button class="button button-green" type="submit">Сохранить</button></form>
       <div class="plan-line"><div><h2>Доступ к урокам</h2><p>Сейчас все 400 уроков открыты бесплатно</p></div>${user.fullAccess ? '' : '<button class="button button-secondary" data-action="buy">Купить доступ</button>'}</div>
      <details class="password"><summary>Изменить пароль</summary><form data-form="password">
        <label>Текущий пароль<input type="password" required name="current" autocomplete="current-password"></label>
        <label>Новый пароль<input type="password" minlength="10" maxlength="128" required name="password" autocomplete="new-password"></label>
        <p class="form-message" hidden role="alert"></p><button class="button button-green" type="submit">Обновить пароль</button>
      </form></details>
      <button class="button button-quiet" data-action="logout">${icon('logout', 18)} Выйти из аккаунта</button>
    </div>
  </section>`;
}

function adminPanel() {
  return `<section class="inner-page"><a href="#profile">← Личный кабинет</a>
    <div class="page-title"><h1>Ученики</h1><p id="user-count" aria-live="polite">Загрузка списка…</p></div>
    <div class="catalog"><input type="search" id="user-search" placeholder="Имя или почта" aria-label="Найти пользователя">
    <button class="button button-secondary" data-action="refresh-users">Обновить</button></div>
    <div id="users"></div></section>`;
}

function filterUsers() {
  const search = app.querySelector('#user-search').value.toLowerCase().trim();
  const rows = app.querySelectorAll('.student');
  let visible = 0;
  for (const row of rows) {
    row.hidden = !row.querySelector('div').textContent.toLowerCase().includes(search);
    if (!row.hidden) visible++;
  }
  app.querySelector('#user-count').textContent = 'Показано ' + visible + ' из ' + rows.length;
}

async function loadUsers() {
  const list = app.querySelector('#users');
  try {
    const users = await api('admin/users');
    if (!list.isConnected) return;
    list.innerHTML = users.map(user => `<article class="student">
      <div><strong>${html(user.name)}</strong><small>${html(user.email)}</small></div>
      <span>${user.completed} / ${state.lessons.length} уроков</span>
      ${user.admin ? '<b>Владелец · все уроки</b>' : accessButton(user.id, user.access, user.expires)}
    </article>`).join('');
    filterUsers();
  } catch (error) {
    if (list.isConnected) app.querySelector('#user-count').textContent = error.message;
  }
}

function accessButton(id, full, expires) {
  return `<div class="access-control"><small>${full && expires ? 'До ' + new Date(expires).toLocaleDateString('ru-RU') : full ? 'Бессрочно' : 'Доступ закрыт'}</small>
    <select aria-label="Срок доступа для ${html(id)}"><option value="month">30 дней</option><option value="year">365 дней</option></select>
    <button class="button button-green" data-action="access" data-id="${html(id)}" data-grant="true">${full ? 'Продлить' : 'Открыть'}</button>
    ${full ? `<button class="button button-secondary" data-action="access" data-id="${html(id)}" data-grant="false">Закрыть</button>` : ''}</div>`;
}

function render() {
  if (!state) return;
  if (run) {
    renderLesson();
    return;
  }
  const page = route();
  const content = page === 'route' ? dashboard() : page === 'catalog' ? commercePage()
    : page === 'words' ? wordbook() : page === 'admin' ? adminPanel()
    : ['terms','privacy','support'].includes(page) ? legalPage(page) : profile();
  app.innerHTML = `<div class="shell">${sidebar(page)}<div class="workspace">${header()}<main id="main">${content}</main>${footer()}</div></div>`;
  if (page === 'admin') loadUsers();
}

function modal(content) {
  dialog.innerHTML = `<button class="modal-close" data-action="close-dialog" aria-label="Закрыть">${icon('x', 23)}</button>${content}`;
  if (!dialog.open) dialog.showModal();
}

dialog.addEventListener('close', () => {
  if (!dialog.open) dialog.replaceChildren();
});

function auth(signup) {
  modal(`<span class="widget-icon mint">${icon('user', 23)}</span>
    <h2 id="dialog-title">${signup ? 'Создать аккаунт' : 'Войти в кабинет'}</h2>
    <p>${signup ? 'Уроки и словарь привяжутся к твоему аккаунту.' : 'Открой сохранённый прогресс.'}</p>
    <form class="auth-form" data-form="${signup ? 'register' : 'login'}">
      ${signup ? '<label>Имя<input name="name" required minlength="2" maxlength="40" autocomplete="name" placeholder="Как тебя зовут?"></label>' : ''}
      <label>Электронная почта<input name="email" type="email" required maxlength="254" autocomplete="username" placeholder="name@example.com"></label>
      <label>Пароль<input name="password" type="password" required ${signup ? 'minlength="10"' : ''} maxlength="128" autocomplete="${signup ? 'new-password' : 'current-password'}" ${signup ? 'aria-describedby="password-hint"' : ''}>${signup ? '<small id="password-hint">Минимум 10 символов.</small>' : ''}</label>
      ${signup ? '<label>Повтори пароль<input name="confirm" type="password" required minlength="10" maxlength="128" autocomplete="new-password"></label>' : ''}
      ${signup ? '<p class="form-legal">Создавая аккаунт, вы принимаете <a href="#terms">соглашение</a> и знакомитесь с <a href="#privacy">политикой конфиденциальности</a>.</p>' : ''}
      <p class="form-message" aria-live="polite" hidden></p>
      <button class="button button-green full" type="submit">${signup ? 'Зарегистрироваться' : 'Войти'}</button>
    </form>
    <button class="button button-quiet auth-alt" data-action="${signup ? 'login' : 'register'}">${signup ? 'Уже есть аккаунт? Войти' : 'Впервые здесь? Создать аккаунт'}</button>`);
}

function purchase() {
  if (dialog.open) dialog.close();
  if (run) exitLesson();
  location.hash = 'catalog';
}

function clearAnswer() {
  run.answer = null;
  run.chips = [];
  run.pairs = {};
  run.pairLeft = null;
  run.feedback = null;
  run.error = '';
}

async function start(id) {
  if (busy) return;
  busy = true;
  try {
    const step = await api('start', { lesson: id });
    selectedUnit = state.lessons.find(lesson => lesson.id === id).unit;
    run = { step, screen: 'intro', errors: [] };
    clearAnswer();
    renderLesson(true);
    window.scrollTo(0, 0);
  } catch (error) {
    flash(error.message);
  } finally {
    busy = false;
  }
}

function lessonBar() {
  const { step, screen, feedback } = run;
  return `<header class="lesson-bar">
    <button class="round-button" data-action="leave" aria-label="Закрыть урок">${icon('x', 23)}</button>
    <div class="lesson-bar-main"><span>${html(step.title)}</span><progress value="${screen === 'result' ? step.total : step.index + Number(Boolean(feedback))}" max="${step.total}" aria-label="Прогресс урока"></progress></div>
    <span class="step-count">${screen === 'intro' ? 0 : Math.min(step.index + 1, step.total)} / ${step.total}</span>
    ${muteControl()}
  </header>`;
}

function intro() {
  const { step } = run;
  const lesson = state.lessons.find(item => item.id === step.lesson);
  const [english, russian, note] = step.intro;
  return `<section class="study-card intro-card">
    <span class="study-icon ${lesson.color}">${icon(lesson.icon, 36)}</span>
    <p class="eyebrow">Ступень ${step.stage} · ${html(step.skill)}</p><h1 tabindex="-1">${html(step.title)}</h1>
    <div class="example"><div><strong lang="en">${html(english)}</strong><span>${html(russian)}</span></div>${sound(step.introAudio, 'Прослушать пример')}</div>
    <p class="intro-note">${html(note)}</p>
    <button class="button button-green" data-action="begin">К заданиям ${icon('arrow', 20)}</button>
  </section>`;
}

function choiceOptions(question) {
  return `<div class="answer-options">${question.options.map((option, index) => `<button type="button" class="answer-option" aria-pressed="${index === run.answer}" data-action="choose" data-index="${index}" ${run.feedback ? 'disabled' : ''}><span aria-hidden="true">${index + 1}</span>${html(option)}</button>`).join('')}</div>`;
}

function chips(question) {
  return `<div class="chip-answer"><span class="field-caption">Твоя фраза</span><div class="chips chips-selected">${run.chips.length
    ? run.chips.map(index => `<button type="button" class="chip" lang="en" data-action="remove-chip" data-index="${index}" ${run.feedback ? 'disabled' : ''}>${html(question.options[index])} ${icon('x', 13)}</button>`).join('')
    : '<span class="chip-placeholder">Выбирай слова в нужном порядке</span>'}</div></div>
    <div class="chips chip-bank" aria-label="Доступные слова">${question.options.map((word, index) => `<button type="button" class="chip" lang="en" data-action="add-chip" data-index="${index}" ${run.feedback || run.chips.includes(index) ? 'disabled' : ''}>${html(word)}</button>`).join('')}</div>`;
}

function matching(question) {
  const used = Object.values(run.pairs);
  const translated = question.right.map((_, index) => (index + question.right.length - 1) % question.right.length);
  return `<p class="prompt-context">Выбери слово слева, затем его перевод справа.</p>
    <div class="match-grid">
      <div>${question.left.map((word, index) => `<button type="button" class="match-option" lang="en" data-action="left" data-index="${index}" aria-pressed="${run.pairLeft === index}" ${run.feedback ? 'disabled' : ''}>${html(word)}${index in run.pairs ? `<span class="pair-tag">${index + 1}</span>` : ''}</button>`).join('')}</div>
      <div>${translated.map(index => {
        const mapped = used.includes(index) ? Number(Object.keys(run.pairs).find(key => run.pairs[key] === index)) : null;
        return `<button type="button" class="match-option" data-action="right" data-index="${index}" ${run.feedback || (run.pairLeft === null && mapped === null) ? 'disabled' : ''}>${html(question.right[index])}${mapped === null ? '' : `<span class="pair-tag">${mapped + 1}</span>`}</button>`;
      }).join('')}</div>
    </div>`;
}

function exercise() {
  const { step, feedback, error } = run;
  const { question } = step;
  const type = question.type;
  let choices;
  if (type === 'pairs') choices = matching(question);
  else if (type === 'build') choices = chips(question);
  else if (type === 'write' && step.stage === 8) choices = `<label class="field-caption" for="written-answer">Ответ на английском</label><textarea class="written" id="written-answer" rows="4" maxlength="420" spellcheck="false" lang="en" ${feedback?'readonly':''}>${html(run.answer??'')}</textarea>`;
  else if (type === 'write') choices = `<label class="field-caption" for="written-answer">Твой ответ на английском</label><input id="written-answer" class="written" type="text" lang="en" maxlength="420" autocomplete="off" spellcheck="false" value="${html(run.answer ?? '')}" ${feedback ? 'readonly' : ''}>`;
  else choices = choiceOptions(question);
  return `<section class="study-card exercise-card">
    <p class="eyebrow">${types[type]}</p><h1 tabindex="-1">${html(question.prompt)}</h1>
    ${question.cue && (!question.audio || question.quote) ? `<p class="prompt-context">${html(question.cue)}</p>` : ''}
    ${question.hint && !feedback ? `<p class="study-hint">${html(question.hint)}</p>` : ''}
    ${question.quote ? `<div class="example question-quote"><strong lang="en">${html(question.quote)}</strong>${question.audio ? sound(question.audio.url, 'Прослушать фразу') : ''}</div>` : ''}
    ${question.audio && !question.quote ? `<div class="listen-controls">${sound(question.audio.url, 'Прослушать фразу', false, 'audio-button large')}${sound(question.audio.url, 'Прослушать медленнее', true, 'audio-button large')}</div>` : ''}
    <form data-form="answer">${choices}
      ${error ? `<p class="form-message" role="alert">${html(error)}</p>` : ''}
      ${feedback ? `<div class="feedback ${feedback.correct ? 'correct' : 'incorrect'}" tabindex="-1"><strong>${icon(feedback.correct ? 'check' : 'x', 20)} ${feedback.correct ? 'Верно!' : 'Правильный ответ'}</strong>${feedback.correct ? '' : `<p class="solution">${html(feedback.solution)}</p>`}<p>${html(feedback.note)}</p></div>` : ''}
      <div class="study-actions">${feedback ? `<button type="button" class="button button-green" data-action="continue">${feedback.next.question ? 'Продолжить' : 'К результату'} ${icon('arrow', 19)}</button>`
      : `<button class="button button-green" type="submit" ${hasAnswer() && !busy ? '' : 'disabled'}>Проверить ${icon('arrow', 19)}</button>`}</div>
    </form>
  </section>`;
}

function result() {
  const { step, score, gained, errors } = run;
  const next = state.lessons[state.lessons.findIndex(lesson => lesson.id === step.lesson) + 1];
  return `<section class="study-card result-card">
    <span class="study-icon yellow">${icon('star', 40)}</span><p class="eyebrow">УРОК ЗАВЕРШЁН</p><h1 tabindex="-1">${html(step.title)}</h1>
    <div class="result-stats"><span><strong>${score} / ${step.total}</strong>верных ответов</span><span><strong>+${number.format(gained)} XP</strong>опыт за урок</span></div>
    ${errors.length ? `<details class="review"><summary>Разбор ошибок (${errors.length})</summary><ol>${errors.map(item => `<li><strong>${html(item.solution)}</strong><p>${html(item.note)}</p></li>`).join('')}</ol></details>` : ''}
    ${state.user ? '' : '<p class="result-save">Хочешь продолжить с другого устройства? <button class="inline-button" type="button" data-action="register">Создай аккаунт</button>.</p>'}
    <div class="button-row">
      ${next ? `<button class="button button-green" data-action="${locked(next) ? 'buy' : 'start'}" data-id="${next.id}">${locked(next) ? 'Открыть полный доступ' : 'Следующий урок'} ${icon('arrow', 18)}</button>` : ''}
      <button class="button ${next ? 'button-secondary' : 'button-green'}" data-action="exit">На маршрут</button>
    </div>
  </section>`;
}

function renderLesson(focus = false) {
  app.innerHTML = `<main class="study-layout">${lessonBar()}${run.screen === 'intro' ? intro() : run.screen === 'result' ? result() : exercise()}</main>`;
  if (focus) app.querySelector('h1').focus({ preventScroll: true });
}

function rerenderAnswer(action, index) {
  renderLesson();
  const target = app.querySelector(`[data-action="${action}"][data-index="${index}"]:not(:disabled)`);
  (target || app.querySelector('.chips-selected button, .match-option:not(:disabled)'))?.focus({ preventScroll: true });
}

function hasAnswer() {
  if (run.step.question.type === 'pairs') return Object.keys(run.pairs).length === run.step.question.left.length;
  if (run.step.question.type === 'build') return run.chips.length > 0;
  if (run.step.question.type === 'write') return Boolean(run.answer?.trim());
  return run.answer !== null;
}

async function checkAnswer(form) {
  if (busy || !hasAnswer() || run.feedback) return;
  const lesson = run;
  const { step } = lesson;
  const kind = step.question.type;
  const answer = kind === 'pairs' ? step.question.left.map((_, i) => lesson.pairs[i]) : kind === 'build' ? lesson.chips : lesson.answer;
  const submit = form.querySelector('[type=submit]');
  enableEffects();
  busy = true;
  submit.disabled = true;
  lesson.error = '';
  try {
    const feedback = await api('answer', { attempt: step.id, index: step.index, answer });
    if (feedback.state) {
      lesson.gained = Math.max(0, feedback.state.xp - state.xp);
      state = feedback.state;
    }
    if (run !== lesson) return;
    lesson.feedback = feedback;
    effect(feedback.correct ? 'yes' : 'no');
    if (!feedback.correct) lesson.errors.push(feedback);
  } catch (error) {
    lesson.error = error.message;
  } finally {
    busy = false;
    if (run === lesson) {
      renderLesson();
      app.querySelector('.feedback, .study-actions button')?.focus({ preventScroll: true });
    }
  }
}

function exitLesson() {
  window.speechSynthesis?.cancel();
  run = null;
  if (activeAudio) activeAudio.pause();
  if (dialog.open) dialog.close();
  if (route() !== 'route') location.hash = 'route';
  render();
  window.scrollTo(0, 0);
}

document.addEventListener('click', async event => {
  if (event.target.closest('dialog a[href^="#"]')) dialog.close();
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const { action, id, index, audio, slow } = button.dataset;
  const choice = Number(index);
  if (action === 'mute') {
    muted = !muted;
    localStorage.setItem('quiet', muted ? 'yes' : 'no');
    button.outerHTML = muteControl();
    enableEffects();
    effect('yes');
    flash(muted ? 'Звуки ответов выключены' : 'Звуки ответов включены');
  }
  if (action === 'level') {
    const group = state.lessons.filter(l=>l.stage===choice);
    selectedUnit=(group.find(l=>!(l.id in state.completed)) || group[0]).unit;
    render();
    app.querySelector('.route-section').scrollIntoView({block:'start'});
  }
  if (action === 'refresh-users') await loadUsers();
  if (action === 'previous-unit' || action === 'next-unit') {
    const units = [...new Set(state.lessons.map(item => item.unit))];
    selectedUnit = units[units.indexOf(selectedUnit) + (action === 'next-unit' ? 1 : -1)];
    render();
    app.querySelector('.route-section').scrollIntoView();
  }
  if (action === 'access') {
    button.disabled = true;
    try {
      const result = await api('admin/access', {id, access: button.dataset.grant === 'true',
        duration: button.closest('.access-control').querySelector('select').value});
      button.closest('.access-control').outerHTML = accessButton(id, result.access, result.expires);
      flash(result.access ? 'Все уроки открыты' : 'Доступны два бесплатных урока');
    } catch (error) {
      button.disabled = false;
      flash(error.message);
    }
  }
  if (['begin', 'choose', 'add-chip', 'right'].includes(action)) {
    enableEffects();
    effect('tick');
  }
  if (action === 'login' || action === 'register') auth(action === 'register');
  if (action === 'buy') purchase();
  if (action === 'close-dialog') dialog.close();
  if (action === 'free-lessons') {
    selectedUnit = state.lessons[0].unit;
    exitLesson();
    app.querySelector('.route-section')?.scrollIntoView();
  }
  if (action === 'sound') play(audio, Boolean(slow));
  if (action === 'start') await start(id);
  if (action === 'reload') await load();
  if (action === 'exit') exitLesson();
  if (action === 'leave') {
    if (run.screen === 'result' || run.screen === 'intro') exitLesson();
    else modal(`<h2 id="dialog-title">Выйти из урока?</h2><p>Чтобы сохранить результат, закончи все задания.</p><div class="button-row"><button class="button button-green" data-action="close-dialog">Продолжить урок</button><button class="button button-secondary" data-action="exit">Выйти</button></div>`);
  }
  if (action === 'begin') {
    run.screen = 'question';
    renderLesson(true);
  }
  if (action === 'choose') {
    run.answer = choice;
    rerenderAnswer(action, index);
  }
  if (action === 'add-chip' || action === 'remove-chip') {
    if (action === 'add-chip') run.chips.push(choice);
    else run.chips = run.chips.filter(item => item !== choice);
    rerenderAnswer(action === 'add-chip' ? 'remove-chip' : 'add-chip', index);
  }
  if (action === 'left') {
    if (choice in run.pairs) delete run.pairs[choice];
    run.pairLeft = choice;
    rerenderAnswer(action, index);
  }
  if (action === 'right') {
    for (const key of Object.keys(run.pairs)) if (run.pairs[key] === choice) delete run.pairs[key];
    if (run.pairLeft !== null) run.pairs[run.pairLeft] = choice;
    run.pairLeft = null;
    rerenderAnswer(action, index);
  }
  if (action === 'continue') {
    const { feedback } = run;
    if (feedback.next.question) {
      run.step = feedback.next;
      clearAnswer();
    } else {
      run.score = feedback.score;
      effect('finish');
      run.screen = 'result';
    }
    renderLesson(true);
    window.scrollTo(0, 0);
  }
  if (action === 'logout') {
    button.disabled = true;
    try {
      state = await api('logout', {});
      render();
      flash('Ты вышел из аккаунта.');
    } catch (error) {
      flash(error.message);
      button.disabled = false;
    }
  }
});

document.addEventListener('change', event => {
  if (event.target.id === 'unit') {
    selectedUnit = event.target.value;
    render();
    app.querySelector('#unit').focus({preventScroll:true});
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'user-search') filterUsers();
  if (event.target.id === 'course-search') {
    const query = event.target.value.trim().toLowerCase();
    const list = app.querySelector('.lesson-list');
    app.querySelector('.stage-info').hidden = Boolean(query);
    list.innerHTML = state.lessons.map((lesson, index) => {
      const found = query ? [lesson.unit, lesson.title, lesson.description, String(index + 1)].join(' ').toLowerCase().includes(query) : lesson.unit === selectedUnit;
      return found ? lessonRow(lesson, index) : '';
    }).join('') || '<li>Попробуй другое название или номер урока.</li>';
  }
  if (event.target.id === 'written-answer') {
    run.answer = event.target.value;
    app.querySelector('[data-form=answer] [type=submit]')?.toggleAttribute('disabled', !hasAnswer() || busy);
  }
  if (event.target.id === 'word-search') {
    const query = event.target.value.trim().toLowerCase();
    let visible = 0;
    for (const word of app.querySelectorAll('[data-word]')) {
      word.hidden = !word.dataset.word.includes(query);
      if (!word.hidden) visible++;
    }
    app.querySelector('#no-results').hidden = Boolean(visible);
  }
});

document.addEventListener('submit', async event => {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  if (form.dataset.form === 'answer') return checkAnswer(form);
  const payload = Object.fromEntries(new FormData(form));
  if ('goal' in payload) payload.goal = Number(payload.goal);
  const message = form.querySelector('.form-message');
  const button = form.querySelector('[type=submit]');
  if (button.disabled) return;
  if (form.dataset.form === 'register' && payload.password !== payload.confirm) {
    message.textContent = 'Пароли не совпадают.';
    message.hidden = false;
    form.elements.confirm.focus();
    return;
  }
  delete payload.confirm;
  button.disabled = true;
  message.hidden = true;
  try {
    state = await api(form.dataset.form, payload);
    if (dialog.open) dialog.close();
    render();
    flash(form.dataset.form === 'password' ? 'Пароль изменён.' : form.dataset.form === 'profile' ? 'Настройки сохранены.' : 'Ты вошёл в аккаунт. Прогресс сохранён.');
  } catch (error) {
    message.textContent = error.message;
    message.hidden = false;
    button.disabled = false;
  }
});

window.addEventListener('focus', async () => {
  if (!state || run || dialog.open || route() !== 'route') return;
  const previous = state;
  try {
    const latest = await api('state');
    if (previous === state && !run && route() === 'route' &&
        (latest.user?.fullAccess !== previous.user?.fullAccess || latest.user?.email !== previous.user?.email)) {
      state = latest;
      render();
    }
  } catch { /* A temporary connection loss leaves the current view usable. */ }
});

window.addEventListener('hashchange', () => {
  if (!run) {
    render();
    window.scrollTo(0, 0);
  }
});

async function load() {
  try {
    state = await api('state');
    render();
  } catch {
    app.innerHTML = '<main class="loading-screen"><h1>Не удалось открыть маршрут</h1><p>Проверь соединение и попробуй ещё раз.</p><button class="button button-green" data-action="reload">Повторить</button></main>';
  }
}

load();
