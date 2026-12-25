// Прототип: CRM менеджера и два телефона, клиента и мастера. Заказ у всех один. Имена и переписка примерные, услуги, цены и города с сайта
(() => {
  const KEY = 'ol-demo-6', NAME = { g: 'CRM', c: 'Телефон клиента', m: 'Телефон мастера' };
  const M = { 1: 'Андрей', 2: 'Виктор', 3: 'Денис', 4: 'Олег', 5: 'Павел' };
  const e = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = { clip: ic('<path d="M4 8.500h3.500L9 6h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13.500" r="3.200"/>'), send: ic('<path d="M12 19V5M6 11l6-6 6 6"/>'), back: ic('<path d="M19 12H5M11 6l-6 6 6 6"/>'), ok: ic('<path d="m5 12.500 4.500 4.500L19 7.500"/>') };
  const rub = (n) => String(n).replace('.', ',') + ' руб.';
  // заказ с сайта может быть любой работой из каталога: название своё, мастер по смыслу
  const fit = (t) => /мебел|кухн|шкаф|кроват|комод/i.test(t) ? 1 : /смесител|кран|унитаз|ванн|раков|мойк|труб|засор|душ|сантех|радиатор|полотенц|канализ/i.test(t) ? 2 : /розет|свет|электр|выключ/i.test(t) ? 3 : /машин|холодил|техник|плит|варочн|кондиц|вытяж|ремонт|духов/i.test(t) ? 4 : 5;
  const sv = (o) => { const k = D.sv.find((x) => x.g === o.g); return o.t ? { t: o.t, p: o.mp || (k ? k.p : 0), m: k ? k.m : fit(o.t) } : k || { t: 'Другая работа', p: 0, m: 5 }; };
  const TM = ['Сегодня, 18:00', 'Завтра, 10:00', 'Завтра, 18:00'];
  const OK = (p, tm) => ({ b: 'm', k: 'p', p, tm, ok: 1 }), T = 'Сегодня, ', Z = 'Завтра, ', Y = 'Вчера, ';
  // примерные заказы для показа
  const seed = () => ({
    n: 1051, c: '', v: 0,
    o: [
      [1050, 0, 'Минск', 'Собрать шкаф, 2 метра', 'Ольга', 'new', 0, 0, '', '12:40', []],
      [1049, 4, 'Минск', 'Заменить три розетки', 'Елена', 'offer', 3, 0, '', '12:25', [], { from: 'Почта' }],
      [1048, 1, 'Брест', 'Поставить смеситель на кухне', 'Татьяна', 'talk', 2, 0, '', '12:05', [{ b: 's', t: `${M[2]} берёт ваш заказ` }, { b: 'm', t: 'Здравствуйте! Смеситель уже купили?' }, { b: 'c', t: 'Да, стоит в коробке' }]],
      [1047, 3, 'Минск', 'Подключить стиральную машину', 'Дмитрий', 'talk', 4, 0, '', '11:50', [{ b: 's', t: `${M[4]} берёт ваш заказ` }, { b: 'c', t: 'Здравствуйте! Когда сможете приехать?' }], { from: 'Звонок', fl: [{ k: 'wait', t: 'Мастер молчит 15 минут' }] }],
      [1046, 2, 'Гродно', 'Повесить карниз и две полки', 'Наталья', 'deal', 5, 60, Z + '10:00', '10:30', [OK(60, Z + '10:00')], { from: 'Партнёр' }],
      [1045, 4, 'Гомель', 'Две розетки на кухне искрят', 'Ирина', 'road', 3, 50, T + '14:00', '10:10', [{ b: 'm', t: 'Здравствуйте! Пришлите, пожалуйста, фото розеток' }, { b: 'c', t: 'Одна совсем чёрная, вторая пока держится' }, OK(50, T + '14:00'), { b: 's', t: 'Мастер выехал' }]],
      [1044, 0, 'Минск', 'Собрать кровать', 'Игорь', 'done', 1, 70, T + '12:00', 'Вчера', [OK(70, T + '12:00'), { b: 's', t: 'Мастер закончил работу' }], { from: 'Повторный', act: 70 }],
      [1043, 1, 'Брест', 'Поменять смеситель в ванной', 'Сергей', 'end', 2, 50, Y + '10:00', 'Вчера', [OK(50, Y + '10:00'), { b: 's', t: 'Работа принята' }], { from: 'Почта', act: 50, paid: 50, stars: 5 }],
    ].map(([id, g, city, txt, nm, st, m, p, tm, at, ms, x]) => ({ id, g: D.sv[g].g, city, txt, nm, ph: '+375 29 000-00-' + String(id).slice(2), st, m, p, tm, at, ms, no: [], fl: [], from: 'Сайт', ...x })),
  });
  let S, U = { g: { cur: 0 }, c: {}, m: {} };
  const hm = () => new Date().toLocaleTimeString('ru-RU', { hour: 'numeric', minute: '2-digit' });
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  S = read() || seed();
  const Q = new URLSearchParams(location.search), EMB = Q.get('embed') ? +Q.get('src') : 0; // чат заказа внутри сайта
  // заявки с сайта сами падают в «Новые»
  const pull = () => {
    let l; try { l = JSON.parse(localStorage.getItem('ol-orders')) || []; } catch { l = []; }
    l.filter((x) => x.id && !S.o.some((y) => y.src === x.id)).reverse().forEach((x) => {
      const id = S.n++, w = (x.i || []).map((i) => i.t);
      S.o.push({ id, src: x.id, from: x.rep ? 'Повторный' : 'Сайт', g: x.i && x.i[0] ? x.i[0].id.split('#')[0] : '', t: x.nt || 'Другая работа', pc: x.pc || '', mp: x.mp || 0, city: x.city || 'Минск', txt: [w.length > 1 ? w.join(', ') : '', x.msg && x.msg.toLowerCase() !== (x.nt || '').toLowerCase() ? x.msg : '', x.adr ? 'Адрес: ' + x.adr : ''].filter(Boolean).join('. '), nm: 'Клиент с сайта', ph: x.tel || '', st: 'new', m: 0, no: [], fl: [], p: 0, tm: '', at: x.at || x.d, ms: [] });
      S.c = id;
    });
  };
  pull();
  let me = new URLSearchParams(location.search).get('me') || 'g';
  if (!['c', 'g', 'm'].includes(me)) me = 'g';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { const o = S.o.find((x) => x.img); if (o) { S.o.forEach((x) => { x.img = ''; x.ms.forEach((q) => q.img && (q.img = '', q.t = 'Фото')); }); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} } } };
  const by = (id) => S.o.find((x) => x.id === +id);
  const mine = () => EMB ? S.o.find((x) => x.src === EMB) : by(S.c); // заказ клиента, он же в телефоне мастера
  const pend = (o) => o.ms.some((x) => x.k === 'p' && x.ok === undefined);
  const flag = (o, k, t) => { if (!o.fl.some((x) => x.k === k && x.t === t)) o.fl.push({ k, t }); };
  const calm = (o) => (o.fl = o.fl.filter((x) => x.k !== 'wait'));
  const sys = (o, t, to) => o.ms.push({ b: 's', t, ...(to ? { to } : {}) });
  // чей сейчас ход
  const turn = (o) => !o ? ['c', 'Клиент оставляет заявку'] : {
    new: ['g', 'Менеджер выбирает мастера'], offer: ['m', 'Мастер решает, брать ли заказ'],
    talk: pend(o) ? ['c', 'Клиент смотрит цену и время'] : ['m', 'Мастер уточняет задачу и называет цену'],
    deal: pend(o) ? ['c', 'Клиент смотрит новую цену'] : ['m', 'Мастер отмечает, что выехал'],
    road: pend(o) ? ['c', 'Клиент смотрит новую цену'] : ['m', 'Мастер делает работу'],
    done: ['c', 'Клиент принимает работу'], bad: ['g', 'Менеджер разбирается с проблемой'],
    end: o.stars ? o.stl ? ['c', 'Клиент может заказать снова'] : ['m', 'Мастер рассчитывается с компанией'] : ['c', 'Клиент ставит оценку'],
  }[o.st];
  // этапы называются так, как в CRM клиента. «Прибыл» убран: на созвоне просили его убрать
  const ST = ['Новый заказ', 'Назначили исполнителя', 'Связался с клиентом', 'На контроле менеджера', 'На исполнении', 'Проверка акта', 'Заказ выполнен'];
  // мастер взял заказ, но ещё не написал клиенту: это пока «Назначили». Молчит или клиент недоволен: заказ сам уходит на контроль
  const met = (o) => o.ms.some((x) => x.b === 'm');
  const step = (o) => ({ new: 0, offer: 1, talk: met(o) ? 2 : 1, deal: 4, road: 4, done: 5, bad: 5, end: 6 })[o.st];
  const at = (o) => (o.st === 'bad' || (['offer', 'talk'].includes(o.st) && o.fl.some((x) => x.k === 'wait')) ? 3 : step(o));
  const STEP = { new: 0, offer: 0, talk: 1, deal: 2, road: 2, done: 3, bad: 3, end: 4 };
  const ava = (m, c = '') => `<i class="av ${c}" style="background-image:url(/topspeople-site/img/h-${m}.webp)"></i>`;

  // ─── переписка ───
  const PH = /\+?\d(?:[\s().-]*\d){6,}/g, AP = /(viber|вайбер|whats ?app|ват?с?ап|телеграм|telegram|инстаграм|мой номер|на личный)/i;
  function say(o, b, t, img) {
    t = t.trim();
    if (!t && !img) return;
    const who = b === 'm' ? 'Мастер' : 'Клиент', num = b !== 'g' && t.match(PH), app = b !== 'g' && !num && AP.test(t);
    if (num) t = t.replace(PH, '\u0001');
    o.ms.push({ b, t, ...(img ? { img } : {}) });
    if (num) { sys(o, 'Личный номер скрыли, договаривайтесь здесь'); flag(o, 'num', `${who} отправил личный номер, мы его скрыли`); }
    if (app) { sys(o, 'Фото и размеры можно прислать прямо сюда'); flag(o, 'app', `${who} зовёт в другой мессенджер`); }
    if (b === 'm') calm(o);
  }
  const txt = (t) => e(t).replace(/\u0001/g, '<mark>скрыт</mark>');
  const chat = (o, r) => `<div class="ch">${o.ms.filter((x) => !x.to || x.to.includes(r)).map((x) => {
    if (x.b === 's') { const q = SAY.find((y) => y[0].test(x.t)); return `<p class="sy">${txt(q && q[1][r] ? x.t.replace(q[0], q[1][r]) : x.t)}</p>`; }
    const own = x.b === r, nm = own ? '' : `<small>${x.b === 'm' ? M[o.m] || 'Мастер' : x.b === 'g' ? 'Менеджер' : e(o.nm)}</small>`;
    if (x.k === 'p') return `<div class="ms pr${own ? ' me' : ''}">${nm}<b>${rub(x.p)}</b><span>${e(x.tm)}</span>${x.ok === undefined ? r === 'c' ? `<div class="bt"><button data-a="yes">Подходит</button><button class="l" data-a="no">Обсудить</button></div>` : '<em>Ждём ответ клиента</em>' : `<em>${x.ok ? I.ok + 'Согласовано' : 'Обсуждают'}</em>`}</div>`;
    return `<div class="ms${own ? ' me' : ''}">${nm}${x.img ? `<img src="${e(x.img)}" alt="Фото из переписки">` : ''}${x.t ? `<span>${txt(x.t)}</span>` : ''}</div>`;
  }).join('')}</div>`;
  const field = (r, ph) => `<form class="in" data-f="say" data-r="${r}">${r === 'g' ? '' : `<button type="button" data-a="photo" data-v="${r}" aria-label="Прислать фото" title="Прислать фото">${I.clip}</button>`}<input data-d="${r}.t" value="${e(U[r].t)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="go" aria-label="Отправить" title="Отправить">${I.send}</button></form>`;
  const steps = (o) => `<ol class="stp">${['Ищем мастера', 'Цена и время', 'Мастер едет', 'Готово'].map((t, i) => { const n = STEP[o.st]; const cur = i === (o.st === 'end' ? -1 : n === 1 ? 1 : n); return `<li class="${i < n || o.st === 'end' ? 'ok' : cur ? 'on' : ''}"><i></i>${i === 2 && o.st === 'deal' ? 'Ждём мастера' : t}</li>`; }).join('')}</ol>`;
  const stage = (o, r) => {
    const m = r === 'm', i = step(o), a = at(o), way = [0, 1, 2, 4, 5, 6].slice(m ? 1 : 0), full = o.st === 'end';
    const t = { new: 'Выберите, кому отдать заказ', offer: a === 3 ? 'Мастер молчит, можно отдать другому' : 'Ждём ответ мастера', talk: pend(o) ? 'Клиент смотрит цену и время' : m ? met(o) ? 'Назовите цену и время' : 'Напишите клиенту и уточните задачу' : a === 3 ? 'Мастер молчит, можно отдать другому' : met(o) ? 'Мастер уточняет задачу' : 'Мастер взял заказ, ждём, когда напишет клиенту', deal: pend(o) ? 'Клиент смотрит новую цену' : m ? 'Нажмите «Выехал», когда поедете' : 'Мастер скоро выедет', road: pend(o) ? 'Клиент смотрит новую цену' : m ? 'Закончите и сдайте работу с актом' : 'Мастер делает работу', done: m ? 'Клиент подтверждает сумму' : 'Сверяем акт с ответом клиента', bad: m ? 'Менеджер уже разбирается' : 'Клиент недоволен, помогите решить', end: o.stl ? 'Мастер рассчитался с компанией' : m ? 'Клиент принял работу, рассчитайтесь с компанией' : 'Заказ закрыт, ждём расчёт мастера' }[o.st];
    return `<div class="sg5${a === 3 ? ' hot' : ''}"><p>${way.map((k) => `<i class="${k < i || full ? 'ok' : k === i ? 'on' : ''}"></i>`).join('')}</p><b>${m && a === 1 ? 'Вам назначили заказ' : ST[a]}</b><small>${t}</small></div>`;
  };
  // одно событие каждый видит своими словами
  const SAY = [[/^(\S+) берёт ваш заказ$/, { m: 'Вы взяли заказ', g: '$1 берёт заказ' }], [/^Мастер выехал$/, { m: 'Вы выехали' }], [/^Мастер закончил работу$/, { m: 'Вы сдали работу' }], [/^Работа принята$/, { m: 'Клиент принял работу', g: 'Клиент принял работу', c: 'Вы приняли работу' }]];
  const wrap = (h, b, f = '', top = '') => `${h ? `<div class="hd">${h}</div>` : ''}${top ? `<div class="tp">${top}</div>` : ''}<div class="bd">${b}</div>${f ? `<div class="ft">${f}</div>` : ''}`;

  // ─── клиент ───
  function vc() {
    const o = mine(), u = U.c;
    if (!o) {
      if (!u.g) return wrap('', `<h1>Что нужно сделать?</h1><div class="svs">${D.sv.map((s) => `<button data-a="svc" data-v="${s.g}"><img src="/topspeople-site/img/h-${s.m}.webp" alt=""><span><b>${e(s.t)}</b><i>от ${rub(s.p)}</i></span></button>`).join('')}<button class="ot" data-a="svc" data-v="other"><span><b>Другая работа</b></span></button></div>`);
      const s = D.sv.find((x) => x.g === u.g);
      return wrap(`<button class="bk" data-a="svc" data-v="" aria-label="Назад">${I.back}</button><h2>${s ? e(s.t) : 'Другая работа'}</h2>`,
        `${u.m ? `<div class="cd ma">${ava(u.m)}<span><b>Приедет ${M[u.m]}</b><small>Если занят, подберём другого</small></span></div>` : ''}<form class="fo" id="of" data-f="order">
        <label>Расскажите о задаче<textarea data-d="c.txt" rows="3"${s ? '' : ' required'} placeholder="${{ 1: 'Например: шкаф 2 метра, есть инструкция', 2: 'Например: течёт кран на кухне', 3: 'Например: искрит розетка', 4: 'Например: новая машина, вода подведена', 5: 'Например: повесить карниз и две полки' }[s ? s.m : 5]}">${e(u.txt)}</textarea></label>
        <button type="button" class="ph1${u.img ? ' has' : ''}" data-a="photo" data-v="new">${u.img ? `<img src="${u.img}" alt="Ваше фото">Заменить фото` : I.clip + 'Добавить фото'}</button>
        <label>Город<select data-d="c.city">${D.ct.map((c) => `<option${c === (u.city || 'Минск') ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
        <label>Имя<input data-d="c.nm" value="${e(u.nm ?? 'Анна')}" required autocomplete="off"></label>
        <label>Телефон<input data-d="c.ph" value="${e(u.ph ?? '+375 29 000-00-00')}" required inputmode="tel" autocomplete="off"><small>Мастер его не увидит</small></label></form>`,
        `<button class="b" form="of">${s ? `Вызвать мастера от ${rub(s.p)}` : 'Вызвать мастера'}</button>`);
    }
    const w = o.m && !['new', 'offer'].includes(o.st);
    const body = `${steps(o)}${w ? `<div class="cd ma">${ava(o.m)}<span><b>${M[o.m]}</b><small>${o.p ? `${rub(o.p)} · ${e(o.tm)}` : 'Ваш мастер'}</small></span></div>` : ''}<div class="ch"><div class="ms me">${o.img ? `<img src="${o.img}" alt="Ваше фото">` : ''}<span>${e(o.txt || sv(o).t)}</span></div>${w ? '' : `<div class="ms"><small>Отличные люди</small><span>${o.st === 'offer' && o.rep ? `Спрашиваем, свободен ли ${M[o.m]}. Ответ придёт сюда` : 'Заявку получили, подбираем мастера. Он напишет вам сюда'}</span></div>`}</div>${chat(o, 'c')}`;
    let f = field('c', w ? 'Написать мастеру' : 'Дополнить заявку');
    if (o.st === 'done') f = `<div class="ac"><h3>Всё готово?</h3><label class="sm">Сколько заплатили, руб.<input data-d="c.paid" value="${e(u.paid ?? o.p)}" inputmode="decimal"></label><button class="b" data-a="accept">Да, всё хорошо</button><button class="b l" data-a="bad">Есть проблема</button></div>`;
    if (o.st === 'end') f = o.stars ? EMB ? '<p class="nt">Заказ закрыт. Спасибо!</p>' : `<div class="ac"><button class="b" data-a="again">Позвать мастера снова</button><button class="b l" data-a="fresh">Другая услуга</button></div>` : `<div class="ac"><h3>Как вам мастер?</h3><div class="ss">${[1, 2, 3, 4, 5].map((n) => `<button data-a="star" data-v="${n}" aria-label="Оценка ${n}">${ic('<path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z"/>')}</button>`).join('')}</div></div>`;
    return wrap(`<h2>${e(sv(o).t)}</h2><small>Заказ ${o.id}</small>`, body, f);
  }
  // ─── мастер ───
  function vm() {
    const o = mine(), on = o && o.m && o.st !== 'new', u = U.m;
    const hd = (m) => `${m ? ava(m) : ''}<h2>${m ? M[m] : 'Мастер'}</h2>`;
    if (!on) return wrap(hd(0), '<div class="em"><b>Пока заказов нет</b><small>Придёт, когда клиент оставит заявку, а менеджер выберет мастера</small></div>');
    const s = sv(o), job = `<div class="cd jb"><b>${e(s.t)}</b><small>${e(o.nm)}, ${e(o.city)}</small>${o.p ? `<small>${rub(o.p)}, ${e(o.tm.toLowerCase())}</small>` : s.p ? `<small>от ${rub(s.p)}</small>` : ''}${o.txt ? `<p>${e(o.txt)}</p>` : ''}${o.img ? `<img src="${o.img}" alt="Фото клиента">` : ''}</div>`;
    const wait = o.fl.some((x) => x.k === 'wait') ? '<p class="nd">Клиент ждёт ответа уже 15 минут</p>' : '';
    if (o.st === 'offer') return wrap(hd(o.m), `<h1>${o.rep ? 'Вас зовут снова' : 'Новый заказ'}</h1>${wait}${job}`, `<div class="ac"><button class="b" data-a="take">Беру</button><button class="b l" data-a="skip">Не могу</button></div>`);
    let act = '';
    const pf = u.pf ? `<form class="ac" data-f="price"><h3>${o.p ? 'Новая цена' : 'Цена и время'}</h3><label class="sm">Сумма, руб.<input data-d="m.p" value="${e(u.p ?? (o.p || s.p || ''))}" inputmode="decimal" required></label><div class="tc">${TM.map((t) => `<button type="button" data-a="tm" data-v="${t}" aria-pressed="${(u.tm || o.tm || TM[1]) === t}">${t}</button>`).join('')}</div><button class="b">Отправить клиенту</button><button type="button" class="b l" data-a="pf">Закрыть</button></form>` : '';
    const df = u.df ? `<form class="ac" data-f="act"><h3>Сдать работу</h3><label class="sm">Сумма по акту, руб.<input data-d="m.act" value="${e(u.act ?? o.p)}" inputmode="decimal" required></label><button type="button" class="ph1${u.ai ? ' has' : ''}" data-a="photo" data-v="act">${u.ai ? `<img src="${u.ai}" alt="Акт">Заменить фото` : I.clip + 'Фото акта'}</button><button class="b">Работа готова</button><button type="button" class="b l" data-a="df">Закрыть</button></form>` : '';
    if (!pf && !df && !pend(o)) {
      if (o.st === 'talk') act = '<button class="b" data-a="pf">Назвать цену и время</button>';
      if (o.st === 'deal') act = '<div class="rw"><button class="b" data-a="road">Выехал</button><button class="b l" data-a="pf">Изменить цену</button></div>';
      if (o.st === 'road') act = '<div class="rw"><button class="b" data-a="df">Работа готова</button><button class="b l" data-a="pf">Изменить цену</button></div>';
    }
    const end = o.stars ? `Клиент поставил ${o.stars} из 5` : '';
    return wrap(hd(o.m), `${wait}${job}${chat(o, 'm')}`, pf || df || (o.st === 'end' ? `<div class="ac">${end ? `<p class="nt">${end}</p>` : ''}${o.stl ? '<p class="nt">С компанией рассчитались</p>' : '<button class="b" data-a="stl">Рассчитаться с компанией</button>'}</div>` : `${act}${field('m', 'Сообщение клиенту')}`), stage(o, 'm'));
  }
  // ─── менеджер ───
  const cand = (o) => { const f = sv(o).m; return [f, ...[1, 2, 3, 4, 5].filter((x) => x !== f)].filter((x) => !o.no.includes(x)).slice(0, 3); };
  // этапы заказа: слева новое, справа закрытое
  const hot = (o) => o.fl[0] ? o.fl[0].t : { new: 'Выберите мастера', bad: 'Клиент недоволен' }[o.st] || '';
  const PIC = { 'sborka-mebeli': 'q-wardrobe', 'ustanovka-smesitelya': 'c-faucet', 'muj-na-chas': 'c-drill', 'podkluchenie-stiraljnoy-mashini': 'p-washer', 'zamena-rozetok': 'c-socket' };
  const pic = (x) => `<i class="pc"><img src="/topspeople-site/img/${x.pc || PIC[x.g] || 's-bag'}.webp" alt=""></i>`;
  const G = {
    o: ic('<rect x="4" y="4" width="6" height="16" rx="2"/><rect x="14" y="4" width="6" height="10" rx="2"/>'), d: ic('<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>'),
    m: ic('<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.700 2.700 1.500 1.500L21 7a4 4 0 0 1-5.500 4.500l-7 7a2.100 2.100 0 0 1-3-3l7-7a4 4 0 0 1 2-2z"/>'), r: ic('<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>'), c: ic('<circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-3.800 3.700-5.700 7.500-5.700s6.700 1.900 7.500 5.700"/>'),
    s: ic('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/>'), p: ic('<path d="M12 5v14M5 12h14"/>'), w: ic('<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>'), l: ic('<path d="M5 7h14M5 12h14M5 17h14"/>'), x: ic('<path d="M6 6l12 12M18 6 6 18"/>'),
  };
  const clock = (o) => o.tm ? `<small class="tm">${e(o.tm)}</small>` : '';
  const card = (o) => `<button class="kc" data-a="cur" data-v="${o.id}" aria-pressed="${o.id === U.g.cur}"><span class="k1">${pic(o)}<span><b>${e(sv(o).t)}</b><small>${e(o.nm)}, ${e(o.city)}</small></span></span>${hot(o) ? `<em>${e(hot(o))}</em>` : clock(o)}<span class="k2">${o.m ? ava(o.m) + M[o.m] : `<small>№ ${o.id}</small>`}${o.p ? `<strong>${rub(o.p)}</strong>` : `<small class="at">${e(o.at)}</small>`}</span></button>`;
  const TB = { o: 'Заказы', d: 'Расписание', m: 'Мастера', c: 'Клиенты', r: 'Отзывы' };
  // отзывы: на сайте они видны сразу, здесь менеджер разбирает плохие и прячет спам
  const loc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const revs = () => { const m = loc('ol-mod', {}); return [...loc('ol-reviews', []).map((x) => ({ ...x, mine: 1 })), ...D.rv].map((x) => ({ ...x, ...m[x.id] })); };
  const telh = (x) => e(x.tel.replace(/[^+\d]/g, ''));
  const bad = (x) => x.st && x.st < 4 && !x.ok && !x.hide;
  const star5 = (n) => n ? `<span class="s5" role="img" aria-label="Оценка ${n} из 5">${[1, 2, 3, 4, 5].map((i) => `<svg viewBox="0 0 24 24" class="${i > n ? 'n' : ''}"><path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z"/></svg>`).join('')}</span>` : '';
  const LC = { new: 'r', bad: 'r', end: 'k' }, tag = (o) => `<em class="tg ${at(o) === 3 ? 'r' : LC[o.st] || ''}">${ST[at(o)]}</em>`;
  const who = (o) => o.m ? `<span class="wh">${ava(o.m)}${M[o.m]}</span>` : '<small>Не выбран</small>';
  const sum = (l) => l.reduce((a, x) => a + (x.st === 'end' ? x.paid ?? x.p : 0), 0);
  const none = '<p class="no">Ничего не нашлось</p>';
  const HR = ['10:00', '12:00', '14:00', '16:00', '18:00'];
  function vg() {
    const u = U.g, all = [...S.o].sort((a, b) => b.id - a.id), o = by(u.cur), tab = u.tab || 'o', q = (u.q || '').trim().toLowerCase();
    const L = all.filter((x) => (!u.hot || hot(x)) && (!q || [x.id, sv(x).t, x.txt, x.nm, x.ph, x.city, M[x.m] || ''].join(' ').toLowerCase().includes(q)));
    const RL = revs(), nb = RL.filter(bad).length, wait = all.filter(hot).length, day = u.day || 'Сегодня';
    const seg = (a, v, l) => `<div class="sg">${l.map(([k, t]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
    const tools = { o: `<button class="hb" data-a="hot" aria-pressed="${!!u.hot}">Требуют внимания<i>${wait}</i></button>${seg('view', u.view || 'k', [['k', G.o + '<span>Доска</span>'], ['l', G.l + '<span>Список</span>']])}`, d: seg('day', day, [['Сегодня', 'Сегодня'], ['Завтра', 'Завтра']]), r: seg('rf', u.rf || 'a', [['a', 'Все'], ['b', `Разобраться${nb ? ' ' + nb : ''}`], ['h', 'Скрытые']]) }[tab] || '';
    const find = tab === 'd' ? '' : `<label class="fi">${G.s}<input data-d="g.q" value="${e(u.q)}" placeholder="${{ o: 'Клиент, город или номер заказа', m: 'Имя мастера или работа', c: 'Имя, телефон или город', r: 'Клиент, мастер или слово из отзыва' }[tab]}" aria-label="Поиск" autocomplete="off"></label>`;
    let main = '';
    if (tab === 'o') {
      main = (u.view === 'l'
        ? L.length ? `<table><thead><tr><th>Заказ</th><th class="x">Клиент</th><th class="x">Мастер</th><th class="x">Когда</th><th>Этап</th><th class="r">Сумма</th></tr></thead><tbody>${L.map((x) => `<tr data-a="cur" data-v="${x.id}" class="${x.id === u.cur ? 'on' : ''}"><td><button data-a="cur" data-v="${x.id}">${pic(x)}<span><b>${e(sv(x).t)}</b><small>№ ${x.id}${x.from ? ', ' + x.from.toLowerCase() : ''}</small></span></button></td><td class="x">${e(x.nm)}<small>${e(x.city)}</small></td><td class="x">${who(x)}</td><td class="x">${e(x.tm) || '<small>Не назначено</small>'}</td><td>${tag(x)}</td><td class="r">${x.p ? rub(x.p) : ''}</td></tr>`).join('')}</tbody></table>` : none
        : `<div class="kb">${ST.map((t, i) => { const l = L.filter((x) => at(x) === i); return `<section><h3>${t}<i>${l.length}</i></h3>${l.map(card).join('')}</section>`; }).join('')}</div>`);
    }
    if (tab === 'd') main = `<div class="sh"><div class="hh"><span></span>${HR.map((h) => `<span>${h}</span>`).join('')}</div>${[1, 2, 3, 4, 5].map((m) => `<div><span class="wh">${ava(m)}<span><b>${M[m]}</b><small>${e((D.sv.find((x) => x.m === m) || {}).t)}</small></span></span>${HR.map((h) => { const x = all.find((y) => y.m === m && y.tm === `${day}, ${h}`); return `<span class="sl">${x ? `<button data-a="cur" data-v="${x.id}" class="${LC[x.st] || ''}"><b>${e(sv(x).t)}</b><small>${e(x.nm)}, ${e(x.city)}</small></button>` : ''}</span>`; }).join('')}</div>`).join('')}</div>`;
    if (tab === 'm') {
      const l = [1, 2, 3, 4, 5].map((m) => ({ m, s: D.sv.find((x) => x.m === m), l: all.filter((x) => x.m === m) })).filter((x) => !q || (M[x.m] + ' ' + x.s.t).toLowerCase().includes(q));
      main = l.length ? `<table><thead><tr><th>Мастер</th><th>Сейчас</th><th class="x">Закрыл</th><th class="x">Оценка</th><th class="x">Расчёт</th><th class="r">Оплатили</th></tr></thead><tbody>${l.map(({ m, s, l }) => { const a = l.filter((x) => x.st !== 'end'), d = l.filter((x) => x.st === 'end'), r = d.filter((x) => x.stars); return `<tr><td><span class="wh big">${ava(m)}<span><b>${M[m]}</b><small>${e(s.t)}</small></span></span></td><td><div class="os">${a.map((x) => `<button class="rwo" data-a="cur" data-v="${x.id}">${e(x.nm)}, ${ST[at(x)].toLowerCase()}</button>`).join('') || '<small>Свободен</small>'}</div></td><td class="x">${d.length || ''}</td><td class="x">${r.length ? `<span class="ra">${ic('<path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z"/>')}${String(Math.round(r.reduce((a, x) => a + x.stars, 0) / r.length * 10) / 10).replace('.', ',')}</span>` : ''}</td><td class="x">${d.length ? (d.some((x) => !x.stl) ? 'Ждём' : 'Рассчитался') : ''}</td><td class="r">${d.length ? rub(sum(d)) : ''}</td></tr>`; }).join('')}</tbody></table>` : none;
    }
    if (tab === 'c') main = L.length ? `<table><thead><tr><th>Клиент</th><th class="x">Телефон</th><th class="x">Город</th><th>Заказ</th><th class="r">Оплатил</th></tr></thead><tbody>${L.map((x) => `<tr data-a="cur" data-v="${x.id}"><td><span class="wh big"><i class="li">${e(x.nm[0])}</i><b>${e(x.nm)}</b></span></td><td class="x">${e(x.ph)}</td><td class="x">${e(x.city)}</td><td><button class="rwo" data-a="cur" data-v="${x.id}">${e(sv(x).t)}</button> ${tag(x)}</td><td class="r">${x.st === 'end' ? rub(x.paid ?? x.p) : ''}</td></tr>`).join('')}</tbody></table>` : none;
    if (tab === 'r') {
      const l = RL.filter((x) => (u.rf === 'h' ? x.hide : u.rf === 'b' ? bad(x) : !x.hide) && (!q || [x.w, x.m, x.sv, x.t, x.tel].join(' ').toLowerCase().includes(q)));
      main = l.length ? `<div class="rl">${l.map((x) => { return `<article class="${bad(x) ? 'hot' : ''}"><div class="r1"><i class="li">${e((x.w || 'К')[0])}</i><span><b>${e(x.w)}</b><small>${e([x.d, x.m && 'мастер ' + x.m, x.sv].filter(Boolean).join(', '))}</small></span>${star5(x.st)}</div><p>${e(x.t)}</p>${(x.ph || []).length ? `<div class="r3">${x.ph.map((p) => `<img src="${p}" alt="Фото работы">`).join('')}</div>` : ''}<div class="r2"><em class="tg ${x.hide ? '' : bad(x) ? 'r' : 'k'}">${x.hide ? 'Скрыт с сайта' : bad(x) ? 'Нужно связаться' : x.ok ? 'Разобрались' : 'На сайте'}</em>${x.re ? '<small>Ответили</small>' : ''}<button data-a="rv" data-v="${x.id}">Подробнее</button>${bad(x) && x.tel ? `<a class="b" href="tel:${telh(x)}">Позвонить</a>` : x.hide ? `<button data-a="rhide" data-v="${x.id}">Вернуть на сайт</button>` : `<button data-a="rans" data-v="${x.id}">${x.re ? 'Изменить ответ' : 'Ответить'}</button>`}</div></article>`; }).join('')}</div>` : u.rf === 'b' && !q ? '<p class="no">Всё разобрано</p>' : u.rf === 'h' && !q ? '<p class="no">Скрытых отзывов нет</p>' : none;
    }
    const list = `<nav class="gn" aria-label="Разделы CRM"><a class="lg" href="/topspeople-site/" aria-label="На сайт"><img src="/topspeople-site/logo.svg" width="224" height="30" alt="Отличные люди"></a>${Object.entries(TB).map(([k, t]) => `<button data-a="tab" data-v="${k}" aria-pressed="${k === tab}">${G[k]}<span>${t}</span>${{ o: wait, r: nb }[k] ? `<i title="Требуют внимания">${{ o: wait, r: nb }[k]}</i>` : ''}</button>`).join('')}<p class="us"><i class="li">М</i><span>Менеджер<small>Пн–сб, 9:00–19:00</small></span></p></nav>
      <div class="gw"><header class="gt"><h1>${TB[tab]}</h1>${find}${tools}<button class="b" data-a="add">${G.p}<span>Новый заказ</span></button></header><div class="gm">${main}</div></div>`;
    const x = u.rv && RL.find((y) => String(y.id) === u.rv);
    if (x) {
      const od = x.oid && S.o.find((y) => y.src === x.oid);
      const H = `<i class="li">${e((x.w || 'К')[0])}</i><div class="gh"><h2>${e(x.w)}</h2><small>Отзыв, ${e(x.d)}</small></div><button class="bk" data-a="rv" data-v="0" aria-label="Закрыть отзыв">${G.x}</button>`;
      const inf = [['Мастер', e(x.m)], ['Что делали', e(x.sv)], ['Телефон', x.tel ? `<a href="tel:${telh(x)}">${e(x.tel)}</a>` : x.mine ? 'Не оставили' : ''], ['На сайте', x.hide ? 'Скрыт' : 'Виден всем'], ['Заказ', od ? `<button data-a="cur" data-v="${od.id}">№ ${od.id}</button>` : '']].filter((y) => y[1]);
      return `${list}<div class="dt rvd" role="region" aria-label="Отзыв">${wrap(H, `${x.st ? `<p class="s6">${star5(x.st)}${bad(x) ? '<em class="tg r">Нужно связаться</em>' : x.ok ? '<em class="tg k">Разобрались</em>' : ''}</p>` : ''}<p class="rt">${e(x.t)}</p>${(x.ph || []).length ? `<div class="r3">${x.ph.map((p) => `<img src="${p}" alt="Фото работы">`).join('')}</div>` : ''}<dl class="dl">${inf.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="r2">${bad(x) ? `${x.tel ? `<a href="tel:${telh(x)}">Позвонить</a>` : ''}<button data-a="rok" data-v="${x.id}">Разобрались</button>` : ''}<button class="q" data-a="rhide" data-v="${x.id}">${x.hide ? 'Вернуть на сайт' : 'Скрыть с сайта'}</button></div><form class="fo" id="ra" data-f="reply"><label>Ответ на сайте<textarea data-d="g.re" rows="3" maxlength="600" placeholder="Увидят все под этим отзывом">${e(u.re ?? x.re)}</textarea></label></form>`, `<button class="b" form="ra">${x.re ? 'Сохранить ответ' : 'Опубликовать ответ'}</button>`)}</div>`;
    }
    if (u.add) return `${list}<div class="dt" role="region" aria-label="Новый заказ">${wrap(`<h2>Новый заказ</h2><button class="bk" data-a="add" aria-label="Закрыть">${G.x}</button>`, `<form class="fo" id="gf" data-f="gnew"><div class="fs"><p>Что нужно сделать</p><div class="tc">${[...D.sv, { g: 'other', t: 'Другая работа' }].map((s) => `<button type="button" data-a="gsv" data-v="${s.g}" aria-pressed="${(u.g || D.sv[0].g) === s.g}">${e(s.t)}</button>`).join('')}</div></div><div class="fs"><p>Откуда заказ</p><div class="tc">${['Звонок', 'Почта', 'Партнёр'].map((t) => `<button type="button" data-a="gfr" data-v="${t}" aria-pressed="${(u.from || 'Звонок') === t}">${t}</button>`).join('')}</div></div><label>Задача<textarea data-d="g.txt" rows="3" placeholder="Что рассказал клиент">${e(u.txt)}</textarea></label><div class="rw"><label>Имя<input data-d="g.nm" value="${e(u.nm)}" required autocomplete="off"></label><label>Телефон<input data-d="g.ph" value="${e(u.ph ?? '+375 ')}" required inputmode="tel" autocomplete="off"></label></div><label>Город<input data-d="g.city" value="${e(u.city ?? 'Минск')}" list="ct" required autocomplete="off"></label><datalist id="ct">${D.ct.map((c) => `<option value="${c}">`).join('')}</datalist></form>`, '<button class="b" form="gf">Создать и выбрать мастера</button>')}</div>`;
    if (!o) return list;
    const pick = o.st === 'new' || U.g.sw === o.id;
    const canSw = ['offer', 'talk', 'deal'].includes(o.st) && !pick;
    const H = `${pic(o)}<div class="gh"><h2>${e(sv(o).t)}</h2><small>Заказ ${o.id}, создан ${/\d/.test(o.at) ? 'в ' : ''}${e(o.at.toLowerCase())}</small></div>${tag(o)}<button class="bk" data-a="cur" data-v="0" aria-label="Закрыть заказ">${G.x}</button>`;
    const F = (o.st === 'bad' ? '<div class="fl"><u>!</u><span>Клиент недоволен работой. Напишите обоим в чат</span><button data-a="fix">Решено</button></div>' : '') + o.fl.map((x, i) => `<div class="fl"><u>!</u><span>${e(x.t)}</span>${x.k === 'wait' ? '<button data-a="sw">Отдать другому</button>' : `<button data-a="ok" data-v="${i}">Понятно</button>`}</div>`).join('');
    const P = pick ? `<div class="pk"><h3>Кому отдать заказ?</h3>${cand(o).filter((m) => !(U.g.sw === o.id && m === o.m)).map((m) => { const b = all.filter((x) => x.m === m && x.st !== 'end').length; return `<button data-a="give" data-v="${m}">${ava(m)}<span><b>${M[m]}</b><small>${b ? 'Сейчас заказов: ' + b : 'Сейчас свободен'}</small></span>${m === sv(o).m ? '<em>Делает такую работу</em>' : ''}</button>`; }).join('') || '<p class="nt">Свободных мастеров не осталось</p>'}${o.st === 'new' ? '' : '<button class="b l" data-a="sw">Не менять</button>'}</div>` : '';
    const inf = `<dl class="dl">${[['Клиент', o.nm], ['Телефон', o.ph], ['Город', o.city], ...(o.from ? [['Откуда', o.from]] : []), ['Когда', o.tm || 'Не назначено'], [o.st === 'end' ? 'Оплатил' : 'Цена', o.st === 'end' ? rub(o.paid ?? o.p) : o.p ? rub(o.p) : 'Назовёт мастер'], ...(o.act ? [['По акту', rub(o.act)]] : []), ...(o.st === 'end' ? [['Расчёт мастера', o.stl ? 'Рассчитался' : 'Ждём']] : []), ...(o.stars ? [['Оценка', `${o.stars} из 5`]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`;
    const W = !pick && o.m ? `<div class="cd ma">${ava(o.m)}<span><b>${M[o.m]}</b><small>Мастер</small></span>${canSw ? '<button class="b l" data-a="sw">Сменить</button>' : ''}</div>` : '';
    const Q = o.txt || o.img ? `<div class="ms q"><small>${e(o.nm)}</small>${o.img ? `<img src="${o.img}" alt="Фото клиента">` : ''}${o.txt ? `<span>${e(o.txt)}</span>` : ''}</div>` : '';
    return `${list}<div class="dt" role="region" aria-label="Заказ">${wrap(H, `${stage(o, 'g')}${P}${W}${inf}<h3 class="hc">Переписка</h3><div class="ch">${Q}</div>${chat(o, 'g')}`, ['new', 'end'].includes(o.st) ? '' : field('g', 'Написать обоим'), F)}</div>`;
  }

  // ─── отрисовка ───
  const V = { c: vc, g: vg, m: vm };
  function draw() {
    const all = false, one = me, o = mine(), [w, t] = turn(o);
    document.body.className = 'one v-' + me + (EMB ? ' emb' : '');
    set(document.querySelector('.sw'), Object.entries(NAME).map(([k, n]) => `<button data-a="me" data-v="${k}" aria-pressed="${one === k}">${n}</button>`).join(''));
    const num = me === 'm' && o && ['talk', 'deal', 'road'].includes(o.st) && !o.fl.some((x) => x.k === 'num'), wait = me === 'm' && o && w === 'm' && ['offer', 'talk'].includes(o.st) && !o.fl.some((x) => x.k === 'wait');
    // кто сейчас делает следующий шаг: можно сразу перейти на его экран
    set(document.querySelector('.now'), `<b>Сейчас ${t[0].toLowerCase() + t.slice(1)}</b>${w === me ? '' : `<button class="nx" data-a="go" data-v="${w}">${{ g: 'Открыть заказ в CRM', c: 'Открыть телефон клиента', m: 'Открыть телефон мастера' }[w]}${ic('<path d="M5 12h14M13 6l6 6-6 6"/>')}</button>`}${wait || num ? `<span class="tr">Попробовать: ${wait ? '<button data-a="wait">мастер молчит</button>' : ''}${num ? '<button data-a="num">мастер даёт свой номер</button>' : ''}</span>` : ''}`);
    document.querySelectorAll('.p').forEach((p) => {
      const k = p.dataset.p;
      p.hidden = !all && k !== one;
      p.classList.toggle('tn', all && k === w);
      if (p.hidden) return;
      const g0 = p.querySelector('.gm'), pos = g0 ? [g0.scrollLeft, g0.scrollTop] : [0, 0], b = p.querySelector('.bd'), y = b ? b.scrollTop : 0, low = b && b.scrollHeight - b.clientHeight - y < 40, a = document.activeElement, d = p.contains(a) && a.dataset.d, sel = d && a.selectionStart;
      const n = k === 'g' ? (by(U.g.cur) || {}).id + ':' + ((by(U.g.cur) || { ms: [] }).ms.length) + (by(U.g.cur) || {}).st : o ? o.id + ':' + o.ms.length + o.st : 'x' + U.c.g;
      if (!set(p, (all ? `<h4>${NAME[k]}</h4>` : '') + `<div class="sc">${V[k]()}</div>`)) return;
      const q = p.querySelector('.bd');
      const same = String(p._n).split(':')[0] === n.split(':')[0];
      if (q) q.scrollTop = p._n === n ? (low && o && k !== 'g' ? 1e6 : y) : k === 'g' ? (same && (by(U.g.cur) || {}).st !== 'new' ? 1e6 : 0) : o ? 1e6 : 0;
      const gm = p.querySelector('.gm'); if (gm) [gm.scrollLeft, gm.scrollTop] = pos;
      p._n = n;
      const f = d && p.querySelector(`[data-d="${d}"]`);
      if (f) { f.focus({ preventScroll: true }); try { f.setSelectionRange(sel, sel); } catch {} }
    });
  }
  const set = (el, h) => (el._h === h ? false : ((el._h = h), (el.innerHTML = h), true));
  const upd = () => { save(); draw(); };

  // ─── действия ───
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.').replace(/[^\d.]/g, '')); return n > 0 && n < 1e5 ? Math.round(n * 100) / 100 : 0; };
  // сумму называют двое: мастер в акте и клиент. Не сошлось: менеджер видит сразу
  const paidf = (o) => { const a = o.act ?? o.p; if (o.paid !== a) flag(o, 'sum', `Клиент заплатил ${rub(o.paid)}, а в акте ${rub(a)}`); };
  const lastP = (o) => o.ms.filter((x) => x.k === 'p' && x.ok === undefined).pop();
  const A = {
    me: (v) => { me = v; const q = new URLSearchParams(location.search); v === 'g' ? q.delete('me') : q.set('me', v); U.g.cur = 0; history.replaceState(0, '', location.pathname + (q + '' ? '?' + q : '')); },
    // кнопка сверху ведёт сразу к этому заказу, искать его не надо
    go: (v) => { A.me(v); if (v === 'g' && by(S.c)) U.g = { cur: S.c, tab: 'o', view: U.g.view }; },
    reset: () => { S = seed(); pull(); U = { g: { cur: 0 }, c: {}, m: {} }; },
    svc: (v) => { if (!v) U.c = {}; else U.c.g = v; },
    tab: (v) => { U.g = { tab: v, cur: 0, view: U.g.view }; },
    view: (v) => { U.g.view = v; }, day: (v) => { U.g.day = v; }, rf: (v) => { U.g.rf = v; },
    rv: (v) => { U.g.rv = v === '0' ? '' : v; delete U.g.re; U.g.cur = 0; U.g.add = 0; },
    rans: (v) => { A.rv(v); requestAnimationFrame(() => { const t = document.querySelector('#ra textarea'); if (t) t.focus(); }); },
    rok: (v) => { const m = loc('ol-mod', {}); m[v] = { ...m[v], ok: 1 }; localStorage.setItem('ol-mod', JSON.stringify(m)); },
    rhide: (v) => { const m = loc('ol-mod', {}); m[v] = { ...m[v], hide: !(m[v] || {}).hide }; localStorage.setItem('ol-mod', JSON.stringify(m)); }, hot: () => { U.g.hot = !U.g.hot; },
    add: () => { U.g.rv = ''; U.g.add = !U.g.add; U.g.cur = 0; }, gsv: (v) => { U.g.g = v; }, gfr: (v) => { U.g.from = v; },
    cur: (v) => { U.g.rv = ''; U.g.cur = +v; U.g.sw = 0; U.g.add = 0; },
    give: (v, o) => { const was = o.m; if (was && was !== +v) { o.no.push(was); o.ms = o.ms.filter((x) => x.k !== 'p' || x.ok !== undefined); sys(o, 'Меняем мастера'); o.p = 0; o.tm = ''; } o.m = +v; o.st = 'offer'; o.rep = 0; U.g.sw = 0; o.fl = o.fl.filter((x) => x.k !== 'wait' && x.k !== 'skip'); U.m = {}; },
    sw: (v, o) => { U.g.sw = U.g.sw === o.id ? 0 : o.id; },
    ok: (v, o) => { o.fl.splice(+v, 1); },
    fix: (v, o) => { o.st = 'end'; o.paid = o.paid ?? o.p; sys(o, 'Менеджер помог решить проблему'); },
    take: (v, o) => { o.st = 'talk'; calm(o); sys(o, `${M[o.m]} берёт ваш заказ`); },
    skip: (v, o) => { o.no.push(o.m); o.m = 0; o.st = 'new'; o.rep = 0; calm(o); flag(o, 'skip', 'Мастер отказался, выберите другого'); },
    pf: () => { U.m.pf = !U.m.pf; if (!U.m.pf) { delete U.m.p; delete U.m.tm; } },
    tm: (v) => { U.m.tm = v; },
    road: (v, o) => { o.st = 'road'; sys(o, 'Мастер выехал'); },
    df: () => { U.m = U.m.df ? {} : { df: 1 }; },
    stl: (v, o) => { o.stl = 1; },
    yes: (v, o) => { const p = lastP(o); if (!p) return; p.ok = 1; o.p = p.p; o.tm = p.tm; if (o.st === 'talk') o.st = 'deal'; },
    no: (v, o) => { const p = lastP(o); if (p) p.ok = 0; o.ms.push({ b: 'c', t: 'Давайте обсудим цену и время' }); },
    accept: (v, o) => { const n = num(U.c.paid ?? o.p); if (!n) return; o.paid = n; o.st = 'end'; sys(o, 'Работа принята'); paidf(o); },
    bad: (v, o) => { o.paid = num(U.c.paid ?? o.p) || o.p; paidf(o); o.st = 'bad'; sys(o, 'Позвали менеджера, он уже видит вашу переписку'); },
    star: (v, o) => { o.stars = +v; if (+v < 4) flag(o, 'star', `Клиент поставил ${v} из 5, стоит узнать почему`); },
    again: (v, o) => { U.c = { re: 1, g: o.g, m: o.m, city: o.city, nm: o.nm, ph: o.ph }; S.c = ''; },
    fresh: () => { U.c = {}; S.c = ''; },
    wait: (v, o) => { flag(o, 'wait', 'Мастер молчит 15 минут, напомнили ему'); },
    num: (v, o) => { say(o, 'm', 'Пишите мне лично, мой номер +375 29 123-45-67'); },
  };
  let shot = '';
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-a]');
    if (!b) return;
    const k = b.dataset.a;
    if (k === 'photo') { shot = b.dataset.v; return document.getElementById('fl').click(); }
    const inG = b.closest('.p.g'), o = inG ? by(U.g.cur) : mine();
    A[k](b.dataset.v, o);
    upd();
  });
  document.addEventListener('input', (ev) => { const d = ev.target.dataset.d; if (d) { const [r, k] = d.split('.'); U[r][k] = ev.target.value; if (d === 'g.q') draw(); } });
  document.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target.dataset.f, o = mine();
    if (f === 'say') {
      const r = ev.target.dataset.r, x = r === 'g' ? by(U.g.cur) : o;
      say(x, r, U[r].t || ''); U[r].t = '';
    }
    if (f === 'price') {
      const n = num(U.m.p ?? (o.p || sv(o).p));
      if (!n) return ev.target.querySelector('input').focus();
      if (o.p && n !== o.p) flag(o, 'price', `Мастер меняет цену: было ${rub(o.p)}, стало ${rub(n)}`);
      o.ms.push({ b: 'm', k: 'p', p: n, tm: U.m.tm || o.tm || TM[1] }); calm(o); U.m = {};
    }
    if (f === 'act') {
      const n = num(U.m.act ?? o.p);
      if (!n) return ev.target.querySelector('input').focus();
      o.act = n; o.st = 'done'; sys(o, 'Мастер закончил работу');
      o.ms.push({ b: 'm', to: 'gm', t: `Акт на ${rub(n)}`, ...(U.m.ai ? { img: U.m.ai } : {}) });
      if (n !== o.p) flag(o, 'act', `В акте ${rub(n)}, а договорились на ${rub(o.p)}`);
      U.m = {};
    }
    if (f === 'reply') { const m = loc('ol-mod', {}), id = U.g.rv; if (U.g.re !== undefined) { m[id] = { ...m[id], re: U.g.re.trim() }; localStorage.setItem('ol-mod', JSON.stringify(m)); } delete U.g.re; U.g.rv = ''; }
    if (f === 'gnew') {
      const u = U.g, c = D.ct.find((x) => x.toLowerCase() === (u.city ?? 'Минск').trim().toLowerCase()), bad = (k, t) => { const i = ev.target.querySelector(`[data-d="g.${k}"]`); i.setCustomValidity(t); i.reportValidity(); i.addEventListener('input', () => i.setCustomValidity(''), { once: true }); };
      if ((u.ph || '').replace(/\D/g, '').length < 9) return bad('ph', 'Проверьте номер телефона');
      if (!c) return bad('city', 'В этом городе пока не работаем');
      const id = S.n++, was = mine();
      S.o.push({ id, from: u.from || 'Звонок', g: u.g || D.sv[0].g, city: c, txt: (u.txt || '').trim(), nm: (u.nm || '').trim() || 'Клиент', ph: u.ph.trim(), st: 'new', m: 0, no: [], fl: [], p: 0, tm: '', at: hm(), ms: [] });
      if (!was || was.st === 'end') { S.c = id; U.c = {}; U.m = {}; }
      U.g = { cur: id, tab: 'o', view: u.view };
    }
    if (f === 'order') {
      const u = U.c, id = S.n++;
      S.o.push({ id, from: u.re ? 'Повторный' : 'Сайт', g: u.g, city: u.city || 'Минск', txt: (u.txt || '').trim(), img: u.img || '', nm: (u.nm ?? 'Анна').trim() || 'Клиент', ph: (u.ph ?? '+375 29 000-00-00').trim(), st: u.m ? 'offer' : 'new', m: u.m || 0, rep: u.m ? 1 : 0, no: [], fl: [], p: 0, tm: '', at: hm(), ms: [] });
      S.c = id; U.c = {}; U.m = {}; U.g = { cur: 0, tab: 'o' };
    }
    upd();
  });
  document.getElementById('fl').addEventListener('change', async (ev) => {
    const f = ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    try {
      const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      const u = c.toDataURL('image/jpeg', 0.72);
      if (shot === 'new') U.c.img = u; else if (shot === 'act') U.m.ai = u; else say(mine(), shot, '', u);
    } catch { if (!['new', 'act'].includes(shot)) sys(mine(), 'Это фото не открылось, попробуйте другое', shot); }
    upd();
  });
  // открыли в двух вкладках: заказ один на всех
  addEventListener('storage', (ev) => { if (['ol-reviews', 'ol-mod'].includes(ev.key)) return draw(); if (ev.key === 'ol-orders') { pull(); return upd(); } if (ev.key !== KEY) return; S = read() || seed(); draw(); });
  addEventListener('resize', draw);
  save(); draw();
})();
