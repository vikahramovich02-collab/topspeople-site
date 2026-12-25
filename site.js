(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], S = window.SV;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)) || []; localStorage.setItem(k, JSON.stringify(v)); } catch { return []; } };
  const ev = (event, o) => (window.dataLayer = window.dataLayer || []).push({ event, ...o });
  const rub = (n) => String(n).replace('.', ',') + ' руб.', plu = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  const get = (id) => { const [s, i] = id.split('#'); return S[s] && S[s].i[i]; };
  // одна и та же работа есть в разных услугах: в заявке она одна
  let cart = mem('ol-cart').filter(get);
  const has = (id) => cart.some((c) => get(c).t === get(id).t);
  const price = (l) => { const s = l.reduce((a, i) => a + (i.p || 0), 0); return s && s < 50 && l.every((i) => /минимальный заказ/.test(i.d)) ? 50 : s; };
  const dlg = $('#d');
  const row = (id) => { const i = get(id), on = has(id); return `<div class="it"><b>${esc(i.t)}</b><em>${i.p ? 'от ' + rub(i.p) + (i.u ? ' / ' + i.u : '') : 'цену назовёт мастер'}</em><button type="button" data-add="${id}" class="${on ? 'on' : ''}" aria-pressed="${on}">${on ? 'Добавлено' : 'Добавить'}</button>${i.d ? `<p>${esc(i.d)}</p>` : ''}</div>`; };
  const open = (t, h) => { dlg.innerHTML = `<div class="dh"><h2>${esc(t)}</h2><button class="x" type="button" data-x aria-label="Закрыть">×</button></div>${h}`; if (!dlg.open) { dlg.tabIndex = -1; dlg.showModal(); dlg.focus({ preventScroll: true }); } dlg.scrollTop = 0; };
  const done = (t, p, b) => { open('', `<div class="em">${window.NUT.happy}<h3>${t}</h3><p>${p}</p>${b}</div>`); dlg.setAttribute('aria-label', t); };
  const city = () => mem('ol-city')[0] || 'Минск';
  function order(say) {
    const l = cart.map(get), s = price(l);
    open('Ваша заявка', (cart.length ? cart.map((id) => { const i = get(id); return `<div class="it"><b>${esc(i.t)}</b><em>${i.p ? 'от ' + rub(i.p) + (i.u ? ' / ' + i.u : '') : 'по договорённости'}</em><button type="button" data-add="${id}" data-del>Убрать</button></div>`; }).join('') + (s ? `<div class="sum"><span>Примерно</span><span>от ${rub(s)}</span></div>` : '') : '') + `
    <form class="f"><label>Телефон<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="+375" required></label><label>Что важно знать мастеру<textarea name="msg"${cart.length ? '' : ' required placeholder="Например, течёт кран на кухне"'}></textarea></label><div class="two"><label>Город<select name="city">${window.CT.map((c) => `<option${c === city() ? ' selected' : ''}>${c}</option>`).join('')}</select></label><label>Адрес, если удобно сейчас<input name="adr" autocomplete="street-address"></label></div><div class="df"><button class="b">Вызвать мастера</button><p class="nt">Нажимая кнопку, вы соглашаетесь с <a href="https://topspeople.by/politika-konfidentsialjnosti">обработкой данных</a></p></div></form>`);
    if (say) $('.f', dlg).msg.value = say;
    ev('order_open', { items: cart.length });
  }
  let revs = mem('ol-reviews');
  // заказ живёт в CRM: оттуда мастер, цена и этап. Пока его там не открыли, это новая заявка
  const crm = (o) => { try { return (JSON.parse(localStorage.getItem('ol-demo-6')).o || []).find((x) => x.src === o.id); } catch { return 0; } };
  const pict = (o) => { const g = o.i[0] ? o.i[0].id.split('#')[0] : (Object.keys(S).find((k) => S[k].t.toLowerCase() === o.msg.toLowerCase()) || (/электрик|розетк|свет/i.test(o.msg) ? 'zamena-rozetok' : /сантехник|кран/i.test(o.msg) ? 'ustanovka-smesitelya' : /мебел/i.test(o.msg) ? 'sborka-mebeli' : '')); return window.OB[g] || 's-bag'; };
  const MN = ['', 'Андрей', 'Виктор', 'Денис', 'Олег', 'Павел'], STEP = ['Ищем мастера', 'Цена и время', 'Мастер едет', 'Готово'], AT = { new: 0, offer: 0, talk: 1, deal: 2, road: 2, done: 3, bad: 3, end: 4 };
  const title = (o) => o.i[0] ? o.i[0].t : cap1(o.msg || '') || 'Вызов мастера';
  const orders = () => {
    const l = mem('ol-orders');
    if (!l.length) return `<div class="em">${window.NUT.sleep}<h3>Пока тихо</h3><p>Вызовите мастера, и заказ появится здесь</p><button class="b" type="button" data-go>Вызвать мастера</button></div>`;
    return l.map((o, n) => {
      const c = crm(o) || { st: 'new', ms: [] }, st = c.st, at = AT[st], m = at > 0 && c.m, w = o.i.map((i) => i.t), ask = c.ms.filter((x) => x.k === 'p' && x.ok === undefined).pop(), tm = (t) => t.toLowerCase().replace(', ', ' в ');
      const s = price(o.i.map((i) => get(i.id)).filter(Boolean)), sum = st === 'end' ? rub(c.paid || c.p) : c.p ? rub(c.p) : s ? 'от ' + rub(s) : '';
      const [t, b] = ask ? [`Предлагает ${rub(ask.p)}, ${tm(ask.tm)}`, 'Согласовать'] : { new: ['Перезвоним в рабочее время, пн–сб с 9:00 до 19:00'], offer: ['Перезвоним в рабочее время, пн–сб с 9:00 до 19:00'], talk: ['Уточняет задачу', 'Написать мастеру'], deal: ['Приедет ' + tm(c.tm || ''), 'Написать мастеру'], road: ['Уже едет к вам', 'Написать мастеру'], done: ['Закончил работу', 'Принять работу'], bad: ['Менеджер уже разбирается', 'Открыть чат'], end: ['Работа сделана'] }[st];
      return `<article class="oc"><div class="op"><img src="/topspeople-site/img/${o.pc || pict(o)}.webp" alt=""></div><div class="oi"><div class="oh"><h2>${esc(title(o))}</h2>${sum ? `<b>${sum}</b>` : ''}</div><p class="od">${esc([c.id ? 'Заказ ' + c.id : '', o.d, o.city].filter(Boolean).join(', '))}</p>${w.length > 1 ? `<p class="od">Ещё: ${esc(w.slice(1).join(', ').toLowerCase())}</p>` : ''}
        <ol class="os">${STEP.map((x, i) => `<li class="${i < at || st === 'end' ? 'ok' : i === at ? 'on' : ''}"${i === at ? ' aria-current="step"' : ''}>${x}</li>`).join('')}</ol>
        ${m ? `<div class="ow"><i style="background-image:url(/topspeople-site/img/h-${m}.webp)"></i><p><b>${MN[m]}</b><span>${esc(t)}</span></p></div>` : `<p class="on1">Подбираем мастера. ${esc(t)}</p>`}
        <div class="ob">${b ? `<button class="b" type="button" data-chat="${o.id}">${b}</button>` : ''}<button class="b${st === 'end' ? '' : ' s'}" type="button" data-oid="${o.id}" data-rev="${esc(title(o))}">${revs.some((y) => y.oid === o.id) ? 'Изменить отзыв' : 'Оставить отзыв'}</button><button class="b s" type="button" data-rep="${n}">Повторить заказ</button><a class="b s" href="tel:+375293575237">Позвонить</a></div></div></article>`;
    }).join('');
  };
  // «Снова нужен мастер?»: два последних заказа, повторить одной кнопкой
  const again = () => mem('ol-orders').slice(0, 2).map((o, n) => `<div class="ag"><i><img src="/topspeople-site/img/${o.pc || pict(o)}.webp" alt=""></i><p><b>${esc(title(o))}</b><span>${esc(o.d)}, ${esc(o.city)}</span></p><button class="b" type="button" data-rep="${n}">Повторить</button></div>`).join('');
  const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // избранное, меню и лента
  const FV = window.FV;
  let fav = mem('ol-fav').filter((g) => FV[g]), ch = '', full = false;
  const wide = () => innerWidth > 1000;
  const mega = (on) => { if (on === !$('#mega').hidden) return; if (on) { $$('[data-mh]').forEach((b) => { b.parentNode.classList.remove('on'); b.setAttribute('aria-expanded', false); }); $('#sr').hidden = true; if (wide()) tab($('[data-mh]')); } $('#mega').hidden = !on; $('#q').placeholder = on ? 'Найти в каталоге' : 'Что нужно сделать?'; if (on) sift(); $('[data-all]').setAttribute('aria-expanded', on); };
  function favs() { open('Избранное', fav.length ? fav.map((g) => `<div class="fv"><a href="${FV[g][1]}"><img src="/topspeople-site/img/${FV[g][3]}" alt=""><span><b>${esc(FV[g][0])}</b>${FV[g][2]}</span></a><button class="b s" type="button" data-fav="${g}" data-un>Убрать</button></div>`).join('') : `<div class="em">${window.NUT.love}<h3>Пока пусто</h3><p>Нажмите на сердечко у услуги, и она сохранится здесь</p><button class="b" type="button" data-cat>Выбрать услугу</button></div>`); }
  function feed() { let n = 0; $$('#fd article').forEach((a) => { const ok = ch === '' || a.dataset.c === ch; a.hidden = !ok || (!full && ++n > 10); }); $('[data-more]').hidden = full; }

  // отзывы: оценка, мастер, текст, фото
  const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L10 14.900l-5.200 2.800 1-5.900L1.500 7.700l5.900-.8z"/></svg>';
  const WORD = ['', 'Плохо', 'Так себе', 'Нормально', 'Хорошо', 'Отлично'];
  let pics = [];
  function review(r = {}) {
    pics = [...(r.ph || [])];
    open(r.id ? 'Изменить отзыв' : 'Ваш отзыв', `<form class="f rf" novalidate data-id="${r.id || ''}" data-oid="${r.oid || ''}"><fieldset class="rs"><legend>Как справился мастер?</legend><div>${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="st" id="st-${n}" value="${n}"${r.st === n ? ' checked' : ''}><label for="st-${n}" aria-label="${n} из 5, ${WORD[n].toLowerCase()}">${STAR}</label>`).join('')}</div><output id="sw">${WORD[r.st || 0]}</output></fieldset>
    <div class="two"><label>Мастер<select name="m"><option value="">Не помню имя</option>${(r.m && !window.RM.some((m) => m[0] === r.m) ? [[r.m], ...window.RM] : window.RM).map((m) => `<option${m[0] === r.m ? ' selected' : ''}>${esc(m[0])}</option>`).join('')}</select></label><label>Что делали<input name="sv" maxlength="80" value="${esc(r.sv || '')}" placeholder="Например, собрали шкаф"></label></div>
    <label>Отзыв<textarea name="t" maxlength="1000" placeholder="Что получилось, как прошла работа, что стоит знать другим">${esc(r.t || '')}</textarea></label>
    <div class="pf"><label class="b s">Добавить фото<input type="file" id="pf" accept="image/*" multiple></label><span>до 3 фото работы</span><div id="pp"></div></div>
    <div class="two"><label>Ваше имя<input name="w" autocomplete="given-name" maxlength="40" value="${esc(r.w || '')}"></label><label>Телефон, на сайте не покажем<input name="tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" value="${esc(r.tel || '')}" placeholder="+375"></label></div>
    <div class="df"><p class="er" id="er" role="alert"></p><button class="b">${r.id ? 'Сохранить' : 'Опубликовать'}</button><p class="nt">Имя и отзыв увидят все посетители сайта. Нажимая кнопку, вы соглашаетесь с <a href="https://topspeople.by/politika-konfidentsialjnosti">обработкой данных</a></p></div></form>`);
    showPics(); ev('review_open');
  }
  function showPics() { $('#pp').innerHTML = pics.map((p, n) => `<span><img src="${p}" alt="Фото ${n + 1}"><button type="button" data-pdel="${n}" aria-label="Убрать фото ${n + 1}">×</button></span>`).join(''); }
  // фото ужимаем прямо в браузере, чтобы форма не зависала на снимках с телефона
  const shrink = async (file) => { const b = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.75); };
  document.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.name === 'st') { $('#sw').textContent = WORD[t.value]; $('#er').textContent = ''; }
    if (t.id === 'city') { mem('ol-city', [t.value]); }
    if (t.id === 'fm') showRevs();
    if (t.id === 'pf') {
      const l = [...t.files], room = 3 - pics.length; t.value = ''; let bad = 0;
      for (const f of l.slice(0, room)) { try { pics.push(await shrink(f)); } catch { bad = 1; } }
      if (!$('#pp')) return; showPics();
      $('#er').textContent = bad ? 'Одно из фото не открылось. Подойдут JPG и PNG' : l.length > room ? 'Можно не больше 3 фото, лишние не добавили' : '';
    }
  });
  function sendReview(f) {
    const st = +(new FormData(f).get('st') || 0), t = f.t.value.trim(), w = f.w.value.trim(), er = (m, el) => { $('#er').textContent = m; el.focus(); };
    if (!st) return er('Поставьте оценку от 1 до 5', $('#st-5'));
    if (t.length < 10) return er('Напишите хотя бы пару слов о работе', f.t);
    if (!w) return er('Укажите имя, оно будет под отзывом', f.w);
    const id = +f.dataset.id || Date.now(), old = revs.find((r) => r.id === id);
    const r = { id, st, t, w, m: f.m.value, sv: f.sv.value.trim(), tel: f.tel.value.trim(), oid: +f.dataset.oid || 0, ph: pics, d: old ? old.d : new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) };
    const next = old ? revs.map((x) => (x.id === id ? r : x)) : [r, ...revs];
    try { localStorage.setItem('ol-reviews', JSON.stringify(next)); } catch { return er('Фото слишком тяжёлые, уберите одно и попробуйте ещё раз', $('#pf')); }
    revs = next; showRevs(); paint(); ev('review_submit', { stars: st, photos: pics.length });
    // отзыв сразу на сайте, менеджер разбирает его в CRM. Для запуска здесь нужен запрос на сервер
    if (old) { const m = mod(); if (m[id]) { delete m[id].ok; localStorage.setItem('ol-mod', JSON.stringify(m)); } }
    if ($('#fm')) { $('#fm').value = ''; showRevs(); }
    done('Отзыв на сайте', st > 3 ? 'Он поможет другим выбрать мастера' : r.tel ? 'Жаль, что вышло не идеально. Менеджер свяжется с вами' : 'Жаль, что вышло не идеально. Оставьте <a href="https://claims.topspeople.com/">претензию</a>, и мы разберёмся', $('[data-rv]') ? '<button class="b" type="button" data-see>Посмотреть</button>' : '<a class="b" href="/topspeople-site/reviews/">Посмотреть</a>');
  }
  const mod = () => { try { return JSON.parse(localStorage.getItem('ol-mod')) || {}; } catch { return {}; } };
  function showRevs() {
    const box = $('[data-rv]'); if (!box) return;
    $$('.my', box).forEach((e) => e.remove());
    const who = $('#fm') ? $('#fm').value : '', md = mod(), off = (id) => !!(md[id] || {}).hide;
    $$('figure', box).forEach((e) => (e.hidden = off(e.dataset.n) || (!!who && e.dataset.m !== who)));
    box.insertAdjacentHTML('afterbegin', revs.filter((r) => !off(r.id) && (!who || r.m === who)).map((r) => { const a = (window.RM.find((m) => m[0] === r.m) || [])[1]; return `<figure class="my" data-n="${r.id}"><div class="ms">${a ? `<img src="/topspeople-site/img/m-${a}.jpg" alt="">` : `<span class="av" aria-hidden="true">${esc((r.m || r.w)[0])}</span>`}<div><small>${r.m ? 'Мастер' : 'Отзыв о работе'}</small><b>${esc(r.m || r.sv || 'Мастер не указан')}</b></div></div><div class="sr5" role="img" aria-label="Оценка ${r.st} из 5">${[1, 2, 3, 4, 5].map((n) => (n > r.st ? STAR.replace('<svg', '<svg class="no"') : STAR)).join('')}</div>${r.m && r.sv ? `<p class="wd">${esc(r.sv)}</p>` : ''}<blockquote>${esc(r.t)}</blockquote>${r.ph.length ? `<div class="rp">${r.ph.map((p) => `<img src="${p}" alt="Фото работы">`).join('')}</div>` : ''}<figcaption>${esc(r.w)}, ${esc(r.d)}</figcaption><p class="ps"><span>Ваш отзыв</span><button type="button" data-redit="${r.id}">Изменить</button> <button type="button" data-rdel="${r.id}">Удалить</button></p></figure>`; }).join(''));
    // ответ менеджера из CRM стоит под отзывом
    $$('.ra', box).forEach((e) => e.remove());
    $$('figure', box).forEach((e) => { const a = (md[e.dataset.n] || {}).re; if (a) e.querySelector('figcaption').insertAdjacentHTML('afterend', `<p class="ra"><b>Ответ «Отличных людей»</b>${esc(a)}</p>`); });
    // на главной всегда один ряд, остальное на странице отзывов
    const max = +box.dataset.rv; if (max) $$('figure', box).filter((e) => !off(e.dataset.n)).forEach((e, n) => (e.hidden = n >= max));
  }

  let hush = !!sessionStorage.getItem('ol-hush'); // строку закрыли крестиком: вернётся, когда добавят ещё работу
  const quiet = (v) => { hush = v; v ? sessionStorage.setItem('ol-hush', 1) : sessionStorage.removeItem('ol-hush'); };
  function paint() {
    document.body.classList.toggle('has', cart.length > 0 && !hush);
    const s = price(cart.map(get));
    $('#bn').textContent = plu(cart.length, 'работа', 'работы', 'работ') + (s ? ', от ' + rub(s) : '');
    $$('[data-add]:not([data-del])').forEach((b) => { const on = has(b.dataset.add); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Добавлено' : 'Добавить'; });
    $$('[data-fav]').forEach((b) => { const on = fav.includes(b.dataset.fav); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('[data-fc]').forEach((e) => (e.textContent = fav.length || ''));
    const n = mem('ol-orders').length;
    $$('[data-cnt]').forEach((e) => (e.textContent = n || ''));
    if ($('#ords')) $('#ords').innerHTML = orders();
    if ($('#mine')) { $('#mine').innerHTML = again(); $('#mine').closest('section').hidden = !n; }
    mem('ol-cart', cart);
  }
  const toggle = (id) => { const t = get(id).t; has(id) ? (cart = cart.filter((c) => get(c).t !== t)) : (cart.push(id), quiet(false), ev('add_to_cart', { item: t })); paint(); };
  document.addEventListener('click', (e) => {
    const q = (s) => e.target.closest(s); let x;
    if (q('[data-x]')) return dlg.close();
    if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); return; }
    if ((x = q('[data-add]'))) { toggle(x.dataset.add); if ('del' in x.dataset) order(); return; }
    if ((x = q('[data-st]'))) { review({ st: +x.dataset.st }); return; }
    if ((x = q('[data-all]'))) return mega($('#mega').hidden);
    if ((x = q('[data-mh]'))) return tab(x, !wide() && x.parentNode.classList.contains('on'));
    if (!q('#mega') && !(q('.fs') && !$('#mega').hidden)) mega(false);
    if ((x = q('[data-fav]'))) { const g = x.dataset.fav; fav = fav.includes(g) ? fav.filter((f) => f !== g) : [g, ...fav]; mem('ol-fav', fav); paint(); if ('un' in x.dataset) favs(); else if (fav.includes(g)) ev('add_to_wishlist', { item: FV[g][0] }); return; }
    if (q('[data-favs]')) return favs();
    if ((x = q('[data-ch]'))) { ch = x.dataset.ch; full = ch !== ''; $$('[data-ch]').forEach((b) => { b.classList.toggle('on', b === x); b.setAttribute('aria-pressed', b === x); }); return feed(); }
    if (q('[data-more]')) { full = true; return feed(); }
    if ((x = q('[data-rdel]'))) { revs = revs.filter((r) => r.id !== +x.dataset.rdel); mem('ol-reviews', revs); return showRevs(); }
    if ((x = q('[data-redit]'))) return review(revs.find((r) => r.id === +x.dataset.redit));
    if ((x = q('[data-pdel]'))) { pics.splice(+x.dataset.pdel, 1); return showPics(); }
    if ((x = q('[data-rev]'))) { const o = mem('ol-orders').find((y) => y.id === +x.dataset.oid), c = (o && crm(o)) || {}, was = o && revs.find((y) => y.oid === o.id); return review(was || (o ? { oid: o.id, sv: x.dataset.rev, tel: o.tel, m: c.m && c.st !== 'offer' ? MN[c.m] : '', st: c.stars } : {})); }
    if (q('[data-see]')) { dlg.close(); const m = $('.my'); if (m) m.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (q('[data-hush]')) { quiet(true); return paint(); }
    if (q('[data-go]')) return order();
    if (q('[data-cat]')) { dlg.close(); return setTimeout(() => $('.all').offsetParent ? $('.all').click() : $('#q').focus(), 60); }
    if ((x = q('[data-chat]'))) { open('Чат с мастером', `<iframe class="cf" src="/topspeople-site/platform/?me=c&embed=1&src=${x.dataset.chat}" title="Чат с мастером"></iframe>`); return; }
    if ((x = q('[data-rep]'))) { const o = mem('ol-orders')[x.dataset.rep]; cart = o.i.map((i) => i.id).filter(get); paint(); order(); const f = $('form', dlg); ['tel', 'city', 'adr', 'msg'].forEach((k) => (f[k].value = o[k] || f[k].value)); f.dataset.rep = 1; ev('order_repeat'); return; }
    if ((x = q('[data-want]'))) { ev('want', { who: x.dataset.want }); return order(`Нужен ${x.dataset.want.toLowerCase()}`); }
    if ((x = q('[data-pick]'))) { $('#sr').hidden = true; $('#q').value = ''; if (!has(x.dataset.pick)) toggle(x.dataset.pick); return order(); }
    if (!q('.fs') && $('#sr')) $('#sr').hidden = true;
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && (mega(false), ($('#sr').hidden = true)));
  document.addEventListener('submit', (e) => {
    if (e.target.matches('.fs')) { e.preventDefault(); const v = $('#q').value.trim(); if (!v) return $('#q').focus(); $('#sr').hidden = true; $('#q').value = ''; ev('search', { term: v }); return order(v); }
    if (e.target.matches('.rf')) { e.preventDefault(); return sendReview(e.target); }
    const f = e.target.closest('.f, .qf'); if (!f) return;
    e.preventDefault();
    if (f.tel.value.replace(/\D/g, '').length < 9) { f.tel.setCustomValidity('Проверьте номер, например +375 29 123-45-67'); f.tel.reportValidity(); f.tel.addEventListener('input', () => f.tel.setCustomValidity(''), { once: true }); return; }
    const pick = f.dataset.pick, l = f.matches('.qf') && pick && !has(pick) ? [...cart, pick] : cart;
    const o = { id: Date.now(), at: new Date().toLocaleTimeString('ru-RU', { hour: 'numeric', minute: '2-digit' }), d: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }), i: l.map((id) => ({ id, t: get(id).t })) };
    ['tel', 'city', 'adr', 'msg'].forEach((k) => (o[k] = f[k] ? f[k].value.trim() : k === 'city' ? city() : ''));
    o.nt = title(o); o.pc = pict(o); o.mp = price(l.map(get)); if (f.dataset.rep) o.rep = 1;
    mem('ol-orders', [o, ...mem('ol-orders')].slice(0, 20)); mem('ol-city', [o.city]); cart = []; f.reset(); delete f.dataset.pick; paint(); ev('order_submit', { items: o.i.length });
    // прототип: заявка остаётся в этом браузере. Для запуска здесь нужен запрос в CRM
    done('Заявка принята', `Перезвоним в рабочее время, пн–сб с 9:00 до 19:00`, '<a class="b" href="/topspeople-site/orders/">Мои заказы</a>');
  });
  // люди пишут, что случилось, а не как называется услуга
  const SY = [[/теч[её]т кран|капает|(^|\s)кран|смесител/, 'смеситель'], [/подключ.*(стирал|стиральн)/, 'подключение стиральной'], [/стиралк/, 'стиральной'], [/посудомойк/, 'посудомоечной'], [/люстр/, 'светильник'], [/засор/, 'засора'], [/искрит|розетк/, 'розетк'], [/холодильник не|сломал.* холодильник/, 'ремонт холодильник'], [/замок|замк/, 'замка'], [/собрать мебель/, 'сборка мебели'], [/шкаф/, 'шкаф']],
    said = (t) => (SY.find((s) => s[0].test(t.toLowerCase())) || [0, t.replace(/^(собрать|подключить|поменять|заменить|повесить|установить|починить|устранить|нужно|надо)\s+/i, '')])[1];
  const words = (t) => said(t).toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter((x) => x.length > 1).map((x) => (x.length > 5 ? x.slice(0, -2) : x.length > 3 ? x.slice(0, -1) : x));
  // ищут не услугу, а человека: «нужен электрик»
  const WHO = [[/сантехник/, ['ustanovka-smesitelya', 'ustranenie-zasorov', 'ustanovka-unitaza', 'ustanovka-moyki', 'ustanovka-vanni']], [/электрик/, ['zamena-rozetok', 'zamena-vikluchateley', 'zamen-svetiljnikov', 'zamena-elektroprovodki']], [/сборщик|мебельщик/, ['sborka-mebeli', 'sborka-kuhni', 'remont-i-restavratsiya-myagkoy-mebeli']], [/кондиционерщик/, ['ustanovka-konditsionerov']], [/компьютерн|компьютерщик|айтишник/, ['remont-kompjuterov-noutbukov']], [/слесар|по замкам/, ['zamena-zamka-vhodnoy-dveri']], [/на час|разнорабоч/, ['muj-na-chas']], [/по кухн/, ['sborka-kuhni']], [/по свет/, ['zamen-svetiljnikov']], [/по технике/, ['podkluchenie-stiraljnoy-mashini', 'podkluchenie-posudomoechnoy-mashini', 'remont-stiraljnoy-mashini', 'remont-holodiljnika']]];
  const q = $('#q');
  // все услуги: каталог сбоку, раскрывается один раздел. Строка в шапке ищет прямо в этом списке
  function tab(b, shut) { $$('[data-mh]').forEach((x) => { const on = x === b && !shut; x.parentNode.classList.toggle('on', on); x.setAttribute('aria-expanded', on); }); }
  $$('[data-mh]').forEach((b) => b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && wide() && tab(b)));
  function sift() {
    const m = $('#mega'), w = words(q.value); let n = 0;
    m.classList.toggle('fnd', !!w.length);
    $$('.ml a', m).forEach((a) => { const h = (a.textContent + ' ' + a.closest('.ml').previousElementSibling.textContent).toLowerCase().replace(/ё/g, 'е'), ok = !w.length || (!a.matches('.mt') && w.every((x) => h.includes(x))); a.hidden = !ok; n += ok; });
    $('.mn', m).hidden = !w.length || n > 0;
  }
  if (q) q.addEventListener('input', () => {
    if (!$('#mega').hidden) return sift();
    const w = words(q.value), seen = {}, l = [];
    if (w.length) Object.keys(S).forEach((s) => S[s].i.forEach((i, n) => { const a = i.t.toLowerCase().replace(/ё/g, 'е'), h = a + ' ' + S[s].t.toLowerCase().replace(/ё/g, 'е'); if (!seen[i.t] && w.every((x) => h.includes(x))) { seen[i.t] = 1; l.push([(w.every((x) => a.includes(x)) ? 0 : 2) + (/^(демонтаж|отверстие|выезд)/.test(a) ? 1 : 0), s + '#' + n, i]); } }));
    l.sort((a, b) => a[0] - b[0] || a[2].t.length - b[2].t.length);
    const who = WHO.find((x) => x[0].test(q.value.toLowerCase()));
    if (who) { l.length = 0; who[1].filter((g) => FV[g]).forEach((g) => l.push([0, '', { t: S[g].t, u: FV[g][1], c: FV[g][2] }])); }
    $('#sr').hidden = !w.length;
    $('#sr').innerHTML = l.length ? l.slice(0, 5).map(([, id, i]) => i.u && !id ? `<a href="${i.u}"><span>${esc(i.t)}</span><b>${i.c}</b></a>` : `<button type="button" data-pick="${id}"><span>${esc(i.t)}</span><b>${i.p ? 'от ' + rub(i.p) : ''}</b></button>`).join('') : '<p>Точного совпадения нет. Нажмите кнопку справа, оставьте телефон, и мы разберёмся</p>';
  });
  // лента мастеров едет сама: в центре карточка крупная, к краям плавно меньше. Под рукой останавливается, её можно листать
  const run = $('[data-run]');
  if (run) {
    const K = [...run.children], n = K.length / 3, M = 0.75, A = 1.15, calm = matchMedia('(prefers-reduced-motion: reduce)');
    let at = 0, hold = 0, last = 0, own = 0, step = 0, wide = 0, first = 0, was = -1, seen = 1;
    const size = () => { step = K[1].offsetLeft - K[0].offsetLeft; wide = run.clientWidth; first = K[0].offsetLeft + K[0].offsetWidth / 2; was = -1; };
    // размер по расстоянию до центра; сдвиг равен площади под этой же кривой, поэтому просветы между карточками ровные
    const draw = (x) => {
      if (Math.abs(x - was) < 0.01) return; was = x;
      const sub = run.scrollLeft - x;
      K.forEach((k, i) => {
        const d = (first + i * step - x - wide / 2) / step, s = M + (1 - M) / (1 + (d / A) ** 2), to = M * d + (1 - M) * A * Math.atan(d / A);
        k.style.transform = `translate3d(${((to - d) * step + sub).toFixed(2)}px,0,0) scale(${s.toFixed(4)})`;
      });
    };
    const loop = () => { const h = n * step; if (at < h / 2) at += h; else if (at >= h * 1.5) at -= h; else return; run.scrollLeft = at; };
    const stop = () => (hold = performance.now() + 1800);
    size(); at = first + n * step - wide / 2; run.scrollLeft = at; draw(at);
    addEventListener('resize', () => { const c = (at + wide / 2 - first) / step; size(); at = first + c * step - wide / 2; run.scrollLeft = at; draw(at); });
    new IntersectionObserver((l) => (seen = l[l.length - 1].isIntersecting)).observe(run);
    run.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (own = 1));
    run.addEventListener('pointerleave', () => (own = 0));
    run.addEventListener('focusin', () => (own = 1));
    run.addEventListener('focusout', () => (own = 0));
    ['touchstart', 'touchmove', 'wheel'].forEach((e) => run.addEventListener(e, stop, { passive: true }));
    let v = 0;
    const go = (t) => {
      const d = Math.min(50, t - last); last = t;
      if (seen) {
        if (Math.abs(run.scrollLeft - at) > 1.5) { at = run.scrollLeft; hold = Math.max(hold, t + 600); v = 0; }
        // трогается и тормозит мягко, без рывка
        const want = own || t < hold || calm.matches || document.querySelector('dialog[open]') ? 0 : 0.036;
        v += (want - v) * Math.min(1, d / 260);
        if (v > 0.0005) { at += d * v; run.scrollLeft = at; }
        loop(); draw(at);
      }
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }
  const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) x.target.classList.add('in'); else if (x.boundingClientRect.top > 0) x.target.classList.remove('in'); }), { rootMargin: '0px 0px -6% 0px' });
  $$('.rl').forEach((e) => io.observe(e));
  // заказам, оставленным раньше, даём номер, чтобы CRM их узнала
  { const l = mem('ol-orders'); if (l.some((o) => !o.id)) { mem('ol-orders', l.map((o, n) => (o.id ? o : { ...o, id: Date.now() - n, nt: title(o), pc: pict(o), mp: price(o.i.map((i) => get(i.id)).filter(Boolean)) }))); paint(); } }
  addEventListener('storage', (e) => { if (['ol-demo-6', 'ol-orders'].includes(e.key)) paint(); if (e.key === 'ol-mod') showRevs(); });
  $('#city').value = city();
  // ширина по названию города: Safari сам её не подгоняет
  const fit = () => { const s = $('#city'), c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(s).font; s.style.width = Math.ceil(c.measureText(s.value).width) + 24 + 'px'; };
  fit(); document.fonts.ready.then(fit); addEventListener('resize', fit); $('#city').addEventListener('change', fit);
  // свой список вместо системного, одинаковый в шапке и в заявке. На телефоне остаётся родной выбор
  let pop = null;
  const popOff = (back) => { if (!pop) return; const x = pop; pop = null; x.el.remove(); back && x.s.focus({ preventScroll: true }); };
  function popOn(s) {
    if (pop) return popOff(1);
    const el = document.createElement('div'), r = (s.closest('.fc') || s).getBoundingClientRect(), many = s.options.length > 10;
    el.className = 'sl' + (many ? ' two2' : ''); el.setAttribute('role', 'listbox'); el.setAttribute('aria-label', s.getAttribute('aria-label') || 'Город');
    el.innerHTML = [...s.options].map((o, i) => `<button type="button" role="option" data-i="${i}" aria-selected="${o.selected}">${esc(o.text)}</button>`).join('');
    (s.closest('dialog') || document.body).append(el); pop = { el, s };
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    el.style.top = Math.max(8, r.bottom + 8 + h < innerHeight - 8 ? r.bottom + 8 : r.top - h - 8 > 8 ? r.top - h - 8 : innerHeight - h - 8) + 'px';
    el.querySelector('[aria-selected=true]').focus({ preventScroll: true });
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); e.stopPropagation(); if (!b) return; s.selectedIndex = +b.dataset.i; s.dispatchEvent(new Event('change', { bubbles: true })); popOff(1); });
    el.addEventListener('keydown', (e) => {
      const l = [...el.children], i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: many ? Math.ceil(l.length / 2) : 1, ArrowLeft: many ? -Math.ceil(l.length / 2) : -1 }[e.key];
      if (d) { e.preventDefault(); (l[i + d] || l[i]).focus(); }
      else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); popOff(1); }
      else if (e.key.length === 1 && e.key !== ' ') { const n = [...l.slice(i + 1), ...l.slice(0, i + 1)].find((b) => b.textContent.toLowerCase().startsWith(e.key.toLowerCase())); n && n.focus(); }
    });
  }
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  let eat = false; // список открылся под курсором: это же нажатие больше ничего не делает
  document.addEventListener('click', (e) => { if (!eat) return; eat = false; e.preventDefault(); e.stopPropagation(); }, true);
  document.addEventListener('mousedown', (e) => {
    const s = mouse.matches && (e.target.closest('select') || (e.target.closest('.fc') && $('select', e.target.closest('.fc'))));
    eat = !!s;
    if (s) { e.preventDefault(); return popOn(s); }
    if (pop && !pop.el.contains(e.target)) popOff();
  }, true);
  document.addEventListener('keydown', (e) => { if (mouse.matches && e.target.matches && e.target.matches('select') && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); popOn(e.target); } }, true);
  addEventListener('scroll', (e) => pop && !(e.target.closest && e.target.closest('.sl,[data-run]')) && popOff(), true);
  addEventListener('resize', () => popOff());
  paint(); showRevs();
})();
