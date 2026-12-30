/* SPOKOJNA mockup — site interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lenis = () => (window.MotionKit && window.MotionKit.lenis) || null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width:860px)').matches;
  const WA = '48784987975'; // numer WhatsApp do potwierdzenia
  const nb = t => String(t).replace(/(^|[\s(„])([wzioauWZIOAU]) /g, '$1$2 '); // polskie sierotki

  /* ---------- LUNCH DNIA (w wersji produkcyjnej: edytowane przez restaurację) ---------- */
  const LUNCH = {
    date: '2026-12-23',
    hours: ['11:00', '17:00'],
    soups: ['Rosół', 'Zupa burakowa'],
    mains: [
      ['Pierś w sosie grzybowym', 'purée ziemniaczane, mizeria'],
      ['Makaron z kurczakiem', 'sos holenderski, jajko, szczypiorek']
    ]
  };
  const DAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
  const DSH = ['nd', 'pn', 'wt', 'śr', 'czw', 'pt', 'sob'];
  const MON = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  (function lunch() {
    const d = new Date(LUNCH.date + 'T12:00:00');
    const dd = String(d.getDate()).padStart(2, '0'), mm = String(d.getMonth() + 1).padStart(2, '0');
    $$('[data-lunch-date]').forEach(e => e.textContent = `${DSH[d.getDay()]} ${dd}.${mm}`);
    $$('[data-lunch-date-long]').forEach(e => e.textContent = `${DAYS[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`);
    $$('[data-lunch-line]').forEach(e => e.textContent = nb(`${LUNCH.mains.map(m => m[0]).join(' lub ')} · ${LUNCH.soups.join(', ')}`));
    const fl = $('[data-lunch-full]');
    if (fl) fl.innerHTML = `<div><dt>Zupy</dt>${LUNCH.soups.map(s => `<dd>${s}</dd>`).join('')}</div><div><dt>Dania główne</dt>${LUNCH.mains.map(m => `<dd>${nb(m[0])}<small>${nb(m[1])}</small></dd>`).join('')}</div>`;
    const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const upd = () => {
      const now = new Date(), cur = now.getHours() * 60 + now.getMinutes(), wd = now.getDay();
      const a = toMin(LUNCH.hours[0]), b = toMin(LUNCH.hours[1]);
      let txt, on = false;
      if (wd === 0 || wd === 6) txt = `Lunch od poniedziałku, ${LUNCH.hours[0]}`;
      else if (cur < a) txt = `Lunch dziś od ${LUNCH.hours[0]}`;
      else if (cur < b) { const l = b - cur, h = Math.floor(l / 60), m = l % 60; txt = `Serwujemy jeszcze ${h ? h + ' h ' : ''}${m} min`; on = true; }
      else txt = wd === 5 ? `Lunch od poniedziałku, ${LUNCH.hours[0]}` : `Jutro nowe menu od ${LUNCH.hours[0]}`;
      $$('[data-live]').forEach(e => { e.classList.toggle('off', !on); const t = $('[data-live-txt]', e); if (t) t.textContent = txt; });
    };
    upd(); setInterval(upd, 30000);
  })();

  /* ---------- NAV ---------- */
  const nav = $('#nav');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    const hero = $('.hero'), book = $('#termin'), foot = $('footer.site');
    const pastHero = y > hero.offsetHeight * 0.75;
    const vh = innerHeight;
    const overBook = book.getBoundingClientRect().top < vh * 0.8 && book.getBoundingClientRect().bottom > 0;
    const overFoot = foot.getBoundingClientRect().top < vh || document.querySelector('.final').getBoundingClientRect().top < vh * 0.7;
    $('#fab').classList.toggle('on', pastHero && !overBook && !overFoot);
    $('#sticky').classList.toggle('on', y > 120 && !overBook && !document.documentElement.classList.contains('menu-open'));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $$('.logo').forEach(l => l.addEventListener('click', e => { e.preventDefault(); closeMenu(); const L = lenis(); L ? L.scrollTo(0, { duration: 1.4 }) : scrollTo({ top: 0, behavior: 'smooth' }); }));

  /* ---------- LOCK (menu, lightbox) ---------- */
  let lockY = 0;
  const lock = on => {
    const L = lenis();
    if (on) { lockY = scrollY; L && L.stop(); document.documentElement.classList.add('is-locked'); }
    else { document.documentElement.classList.remove('is-locked'); L && L.start(); }
  };

  /* ---------- MOBILE MENU ---------- */
  const burger = $('#burger'), mm = $('#mmenu');
  function openMenu() { document.documentElement.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Zamknij menu'); mm.setAttribute('aria-hidden', 'false'); lock(true); onScroll(); }
  function closeMenu() { if (!document.documentElement.classList.contains('menu-open')) return; document.documentElement.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Otwórz menu'); mm.setAttribute('aria-hidden', 'true'); lock(false); onScroll(); }
  burger.addEventListener('click', () => document.documentElement.classList.contains('menu-open') ? closeMenu() : openMenu());
  $$('a', mm).forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href');
    if (h && h.startsWith('#')) { e.preventDefault(); e.stopImmediatePropagation(); closeMenu(); const t = $(h); if (t) setTimeout(() => { const L = lenis(); L ? L.scrollTo(t, { offset: -70 }) : t.scrollIntoView({ behavior: 'smooth' }); }, 60); }
    else closeMenu();
  }, true));
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); closeLb(); closeCard(); } });

  /* ---------- OCCASION TRACK (unfolding cards) ---------- */
  const track = $('#track'), cards = $$('.card', track), spacer = $('.tspacer', track);
  let openIdx = -1, animating = false;
  const DUR = 750;
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const padL = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const vis = c => c.getBoundingClientRect().left - track.getBoundingClientRect().left;

  function closedWidth() { return 300; }
  function openWidth() { return innerWidth <= 1100 ? 680 : 820; }

  // widths and scroll are driven from the same frame, so the clicked card never lags a frame behind the layout
  const easeW = t => 1 - Math.pow(1 - t, 3.2);
  function animateTo(card, startVis, targetVisFn, mutate) {
    animating = true;
    const startW = cards.map(k => k.getBoundingClientRect().width);
    track.classList.add('no-snap', 'js-anim');
    mutate();
    cards.forEach(k => { k.style.flexBasis = ''; k.style.width = ''; });
    const endW = cards.map(k => k.getBoundingClientRect().width);
    const setW = e => cards.forEach((k, i) => { const w = startW[i] + (endW[i] - startW[i]) * e; k.style.flexBasis = w + 'px'; k.style.width = w + 'px'; });
    setW(0);
    spacer.style.flexBasis = track.clientWidth + 'px'; spacer.style.width = track.clientWidth + 'px';
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / DUR), e = easeIO(p);
      setW(easeW(p));
      const tv = targetVisFn();
      const v = startVis + (tv - startVis) * e;
      track.scrollLeft = card.offsetLeft - v;
      if (p < 1) requestAnimationFrame(step);
      else {
        cards.forEach(k => { k.style.flexBasis = ''; k.style.width = ''; });
        const finalLeft = card.offsetLeft - tv;
        spacer.style.flexBasis = '0px'; spacer.style.width = '0px';
        track.scrollLeft = finalLeft;
        track.classList.remove('js-anim');
        requestAnimationFrame(() => { track.classList.remove('no-snap'); animating = false; updBar(); });
      }
    };
    step(t0);
  }

  function targetFor(card) { // where the open card's left edge should end up (visual, relative to track box)
    const pl = padL(), cw = track.clientWidth;
    // final total width: pads + 5 spines + open + gaps
    const gap = 14, n = cards.length, idx = cards.indexOf(card);
    const total = pl * 2 + (n - 1) * 96 + openWidth() + (n - 1) * gap;
    const off = pl + idx * (96 + gap);
    const maxScroll = Math.max(0, total - cw);
    const sc = Math.min(Math.max(0, off - pl), maxScroll);
    return off - sc;
  }

  function openCard(i) {
    if (mobile()) { // mobile: grow in height, keep swiping
      cards.forEach((c, k) => { if (k !== i) c.classList.remove('is-open'); });
      const c = cards[i];
      const pane = $('.pane', c);
      c.classList.add('is-open'); track.classList.add('has-open');
      c.style.setProperty('--oh', Math.max(440, pane.scrollHeight + 90) + 'px');
      openIdx = i;
      track.scrollTo({ left: c.offsetLeft - padL(), behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    if (animating) return;
    const c = cards[i];
    const sv = vis(c);
    const tv = targetFor(c);
    openIdx = i;
    animateTo(c, sv, () => tv, () => { cards.forEach(k => k.classList.remove('is-open')); c.classList.add('is-open'); track.classList.add('has-open'); });
  }
  function closeCard() {
    if (openIdx < 0) return;
    const c = cards[openIdx];
    if (mobile()) { c.classList.remove('is-open'); track.classList.remove('has-open'); openIdx = -1; return; }
    if (animating) return;
    const sv = vis(c);
    openIdx = -1;
    // keep the card's left edge in a reachable place after closing
    const pl = padL(), n = cards.length, idx = cards.indexOf(c), gap = 14;
    const total = pl * 2 + n * 300 + (n - 1) * gap, cw = track.clientWidth;
    const off = pl + idx * (300 + gap);
    const sc = Math.min(Math.max(0, off - sv), Math.max(0, total - cw));
    animateTo(c, sv, () => off - sc, () => { c.classList.remove('is-open'); track.classList.remove('has-open'); });
  }
  cards.forEach((c, i) => {
    c.addEventListener('click', e => {
      if (dragMoved) return;
      if (e.target.closest('.close')) { e.stopPropagation(); closeCard(); return; }
      if (e.target.closest('a')) return;
      if (c.classList.contains('is-open')) return;
      openCard(i);
    });
  });
  // links inside cards pick the occasion in the form
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => pick(a.dataset.pick)));

  // drag to scroll (mouse)
  let down = false, sx = 0, sl = 0, dragMoved = false;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || animating) return; down = true; dragMoved = false; sx = e.clientX; sl = track.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) { dragMoved = true; track.classList.add('is-dragging'); } if (dragMoved) track.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('is-dragging'); setTimeout(() => dragMoved = false, 50); });
  // vertical wheel stays page scroll; shift+wheel / trackpad x works natively
  const step = dir => { const w = (openIdx >= 0 && !mobile() ? 110 : (mobile() ? innerWidth * .8 + 14 : 314)); track.scrollBy({ left: dir * w * (mobile() ? 1 : 2), behavior: 'smooth' }); };
  $('#tPrev').addEventListener('click', () => step(-1));
  $('#tNext').addEventListener('click', () => step(1));
  track.setAttribute('tabindex', '0');
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  function updBar() {
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? track.scrollLeft / max : 0;
    const vr = track.clientWidth / track.scrollWidth;
    const bar = $('#tBar'); bar.style.width = Math.max(12, vr * 100) + '%'; bar.style.transform = `translateX(${p * (100 / Math.max(.12, vr) - 100)}%)`;
    $('#tPrev').disabled = track.scrollLeft < 4; $('#tNext').disabled = track.scrollLeft > max - 4;
  }
  track.addEventListener('scroll', () => { if (!animating) updBar(); }, { passive: true });
  addEventListener('resize', updBar); updBar();

  /* ---------- REVIEWS (mobile swipe controls) ---------- */
  const rv = $('#rv');
  const rStep = d => rv.scrollBy({ left: d * rv.clientWidth * .86, behavior: 'smooth' });
  $('#rPrev').addEventListener('click', () => rStep(-1)); $('#rNext').addEventListener('click', () => rStep(1));
  rv.addEventListener('scroll', () => { const m = rv.scrollWidth - rv.clientWidth; const p = m > 0 ? rv.scrollLeft / m : 0; $('#rBar').style.transform = `translateX(${p * 300}%)`; }, { passive: true });

  /* ---------- GALLERY LIGHTBOX ---------- */
  const lb = $('#lb'), lbImg = $('img', lb), gImgs = $$('#gallery img');
  let li = 0;
  function showLb(i) { li = (i + gImgs.length) % gImgs.length; lbImg.classList.remove('ready'); const s = gImgs[li]; const im = new Image(); im.onload = () => { lbImg.src = s.currentSrc || s.src; lbImg.alt = s.alt; requestAnimationFrame(() => lbImg.classList.add('ready')); }; im.src = s.currentSrc || s.src; $('.cnt', lb).textContent = `${li + 1} / ${gImgs.length}`; }
  function openLb(i) { lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); lock(true); showLb(i); }
  function closeLb() { if (!lb.classList.contains('on')) return; lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); lbImg.classList.remove('ready'); lock(false); }
  gImgs.forEach((im, i) => im.parentElement.addEventListener('click', () => openLb(i)));
  $('.x', lb).addEventListener('click', closeLb); $('.p', lb).addEventListener('click', e => { e.stopPropagation(); showLb(li - 1); }); $('.n', lb).addEventListener('click', e => { e.stopPropagation(); showLb(li + 1); });
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'ArrowRight') showLb(li + 1); if (e.key === 'ArrowLeft') showLb(li - 1); });
  let tsx = 0; lb.addEventListener('touchstart', e => tsx = e.touches[0].clientX, { passive: true }); lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tsx; if (Math.abs(dx) > 40) showLb(li + (dx < 0 ? 1 : -1)); });

  /* ---------- BOOKING BUILDER → WhatsApp ---------- */
  const chips = $$('#chips button'), date = $('#fDate'), name = $('#fName'), g = $('#fGuests'), gOut = $('#gOut'), wa = $('#waBtn');
  function pick(label) { chips.forEach(c => c.classList.toggle('on', c.textContent === label)); build(); }
  chips.forEach(c => c.addEventListener('click', () => { chips.forEach(x => x.classList.remove('on')); c.classList.add('on'); build(); }));
  function fmtDate(v) { if (!v) return ''; const d = new Date(v + 'T12:00:00'); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; }
  function build() {
    const occ = (chips.find(c => c.classList.contains('on')) || chips[0]).textContent;
    gOut.textContent = (g.value >= 250 ? 'ponad ' : 'ok. ') + g.value;
    const parts = [`Dzień dobry${name.value.trim() ? ', tu ' + name.value.trim() : ''}!`, `Chcę zapytać o termin: ${occ.toLowerCase()}`];
    if (date.value) parts.push(`data: ${fmtDate(date.value)}`);
    parts.push(`liczba gości: ${gOut.textContent}`);
    const msg = parts[0] + ' ' + parts.slice(1).join(', ') + '. Czy ten termin jest wolny?';
    wa.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  }
  [date, name, g].forEach(el => el.addEventListener('input', build));
  try { const t = new Date(); t.setMonth(t.getMonth() + 1); date.min = new Date().toISOString().slice(0, 10); } catch (e) {}
  build();

  /* ---------- FAQ accordion ---------- */
  $$('#faqList .acc-i').forEach(it => $('button', it).addEventListener('click', () => {
    const on = !it.classList.contains('on');
    $$('#faqList .acc-i').forEach(x => { x.classList.remove('on'); $('button', x).setAttribute('aria-expanded', 'false'); });
    if (on) { it.classList.add('on'); $('button', it).setAttribute('aria-expanded', 'true'); }
  }));

  /* ---------- marquee pause offscreen ---------- */
  const mq = $('#marq');
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => mq.classList.toggle('paused', !e.isIntersecting))).observe(mq);

  /* ---------- KARTA (menu z marca 2026, z Instagrama restauracji) ---------- */
  const MENU = [
    { k: 'Przystawki', img: 'img/menu-przystawki.webp', items: [
      ['Tatar po staropolsku', 'polędwica wołowa, sezonowe pikle, żółtko, oliwa szczypiorkowa, kurki, grzanka', '42'],
      ['Bruschetta', 'bagietka, salsa z pomidorów, mozzarella, zielona bazylia, oliwa z oliwek', '24'],
      ['Krewetki z patelni', '6 krewetek, cebula, czosnek, pomidorki koktajlowe, białe wino, natka pietruszki, masło, swojski chleb', '36'] ] },
    { k: 'Sałatki', img: 'img/menu-salatki.webp', items: [
      ['Sałatka Cezar', 'kurczak, sałata, boczek, pomidorki cherry, jajo, parmezan, dressing Cezar, pieczywo', '34'],
      ['Sałatka z krewetkami', 'chrupiące sałaty, szpinak baby, krewetki, mango, pomidorki cherry, granat, pomarańczowy sos vinaigrette', '42'] ] },
    { k: 'Zupy', img: 'img/menu-zupy.webp', items: [
      ['Bulion z kaczki z zacierkami', '', '28'],
      ['Krem z pomidorów', '', '28'],
      ['Zupa tajska z kurczakiem', '', '28'],
      ['Zupa tajska z krewetkami', '', '32'] ] },
    { k: 'Dania główne', img: 'img/menu-glowne.webp', items: [
      ['Schab z kością', 'ziemniaki paryskie, coleslaw lub mizeria', '48'],
      ['Pierś z kurczaka sous vide', 'gnocchi, sos gorgonzola z białą czekoladą, mini Cezar', '49'],
      ['Żeberka BBQ', 'frytki steak house, salsa, mix sałat', '44'],
      ['Policzki wieprzowe', 'demi glace z rozmarynem, purée, brokuł', '55'],
      ['Noga z kaczki', 'kluski śląskie, purée z buraka, sos wiśniowy, jabłko w cydrze', '59'],
      ['Łosoś w czarnym sezamie', 'sos teriyaki, ryż', '54'],
      ['Antrykot', 'masło Café de Paris, ziemniaki z parmezanem, szparagi', '109', 1] ] },
    { k: 'Pierogi', img: 'img/menu-pierogi.webp', items: [
      ['Pierogi ruskie', 'ziemniaki, twaróg, cebula', '32'],
      ['Pierogi z dziczyzną', 'okrasa', '35'] ] },
    { k: 'Makarony', img: 'img/menu-makarony.webp', items: [
      ['Czarne tagliatelle z owocami morza', 'emulsja winno-maślana z czosnkiem, pomidorki cherry, peperoncino', '48'],
      ['Makaron Formaggio', 'kurczak, szpinak, gorgonzola, śmietana, pieprz, parmezan', '44'],
      ['Gnocchi', 'kluski ziemniaczane nadziewane truflami i kozim serem, sos serowy, szynka parmeńska, parmezan', '42'] ] },
    { k: 'Burgery', img: 'img/menu-burgery.webp', items: [
      ['Burger wołowy', 'ser cheddar, chrupiący boczek, sałata, ogórek piklowany, cebula, sos klasyczny, frytki steakowe', '50'],
      ['Burger z kurczakiem', 'krążki cebulowe, camembert, sałata, cebula karmelizowana, sos klasyczny, frytki steakowe', '48'] ] },
    { k: 'Desery', img: 'img/menu-desery.webp', items: [
      ['Fondant czekoladowy', 'sos malinowy, lody waniliowe', '28'],
      ['Beza Pavlova', 'mascarpone z wanilią, owoce', '26'],
      ['Szarlotka na ciepło', 'lody, sos waniliowy', '24'] ] },
    { k: 'Dla dzieci', img: 'img/menu-dzieci.webp', items: [
      ['Rosół', 'domowy makaron, marchew', '18'],
      ['Panierowane fileciki z kurczaka', 'frytki, mizeria', '28'],
      ['Mini burger z kurczakiem', 'frytki', '28'],
      ['Pierogi z serem na słodko', 'śmietanka', '28'] ] },
    { k: 'Kawa i herbata', img: 'img/menu-kawa.webp', items: [
      ['Espresso', '', '10'], ['Americano', '', '12'], ['Cappuccino', '', '16'], ['Latte', '', '18'],
      ['Mleko owsiane lub kokosowe', 'dodatek do kawy', '2'],
      ['Herbaty', 'Earl Grey, Ceylon, Green, Green Maracuya, Peppermint, Raspberry', '14'],
      ['Herbata sezonowa', '', '15'] ] },
    { k: 'Lemoniady i napoje', img: 'img/menu-bar.webp', items: [
      ['Lemoniada 350 ml', 'cytryna-mięta, arbuz-mięta, poziomka, marakuja, czarny bez', '18'],
      ['Lemoniada 1 l', 'te same smaki', '34'],
      ['Coca-Cola, Coca-Cola Zero, Sprite, Cappy', '', '10'],
      ['Woda gazowana / niegazowana', '', '8'],
      ['Aperol 0% / Hugo 0%', 'koktajle bezalkoholowe', '26 / 28'] ] },
    { k: 'Bar', img: 'img/menu-bar.webp', items: [
      ['Raspberry Cloud', '', '32'], ['Whisky Sour', 'klasyk, mango, truskawka', '32'], ['Pornstar Martini', '', '32'],
      ['Aperol Spritz', '', '30'], ['Hugo', '', '30'], ['Mojito', 'klasyk / Jager', '28'], ['Prosecco', '', '15'],
      ['Piwo Łomża jasne / 0%', '', '13'], ['Wina', 'o swoje ulubione wino zapytaj kelnera', '—'] ] }
  ];
  (function menu() {
    const tabs = $('#mtabs'), list = $('#mlist'), pic = $('#mpic'), cap = $('#mcap');
    if (!tabs) return;
    tabs.innerHTML = MENU.map((c, i) => `<button role="tab" data-i="${i}"${i === 3 ? ' class="on" aria-selected="true"' : ''}>${c.k}<small>${c.items.length}</small></button>`).join('');
    const show = i => {
      const c = MENU[i];
      $$('button', tabs).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
      list.innerHTML = `<h3>${c.k}</h3><p class="note">${c.k === 'Dania główne' ? 'Antrykot to pozycja weekendowa.' : 'Ceny w złotych.'}</p>` +
        c.items.map((it, n) => `<div class="mi${it[3] ? ' wk' : ''}" style="animation-delay:${n * 0.04}s"><b>${nb(it[0])}</b><span class="p">${it[2]}${it[2] === '—' ? '' : ' zł'}</span>${it[1] ? `<span>${nb(it[1])}</span>` : ''}</div>`).join('');
      const old = $('img', pic);
      if (old.getAttribute('src') !== c.img) {
        const im = new Image(); im.alt = ''; im.className = 'out'; im.src = c.img;
        const swap = () => { pic.insertBefore(im, cap); requestAnimationFrame(() => requestAnimationFrame(() => { im.classList.remove('out'); old.classList.add('out'); setTimeout(() => old.remove(), 700); })); };
        im.decode ? im.decode().then(swap, swap) : (im.onload = swap);
      }
      cap.textContent = c.k;
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; show(+b.dataset.i); if (mobile()) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); });
    show(3);
  })();

  /* ---------- CRYSTAL SPARKLE (one pre-rendered tile, moved with transform-free canvas draw) ---------- */
  (function sparkle() {
    const cvs = $$('canvas.sparkle'); if (!cvs.length || reduce) return;
    const dots = c => { const n = Math.round(c.width * c.height / (c.dataset.sparkle === 'hero' ? 5200 : 9000)); return Array.from({ length: n }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: Math.random() * 1.3 + .3, p: Math.random() * Math.PI * 2, s: .6 + Math.random() * 1.4 })); };
    const st = cvs.map(c => ({ c, ctx: c.getContext('2d'), d: [], on: false }));
    const size = () => st.forEach(o => { const r = o.c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); o.c.width = Math.max(1, r.width * dpr); o.c.height = Math.max(1, r.height * dpr); o.d = dots(o.c); o.dpr = dpr; });
    size(); addEventListener('resize', size);
    const io = new IntersectionObserver(es => es.forEach(e => { const o = st.find(x => x.c === e.target); if (o) o.on = e.isIntersecting; }));
    st.forEach(o => io.observe(o.c));
    let last = 0;
    const loop = t => {
      requestAnimationFrame(loop);
      if (t - last < 50) return; last = t; // ~20 fps is enough for a twinkle
      st.forEach(o => {
        if (!o.on) return;
        const { ctx, c } = o; ctx.clearRect(0, 0, c.width, c.height);
        for (const d of o.d) {
          const a = Math.max(0, Math.sin(t / 1000 * d.s + d.p)); if (a < .15) continue;
          ctx.globalAlpha = a * .9; ctx.fillStyle = '#fff4e2';
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r * o.dpr * (0.6 + a * .6), 0, 6.283); ctx.fill();
        }
      });
    };
    requestAnimationFrame(loop);
  })();

  /* ---------- STEPS TIMELINE (scroll-driven) ---------- */
  (function timeline() {
    const tl = $('#tl'); if (!tl) return;
    const steps = $$('.tl-step', tl);
    const upd = () => {
      const r = tl.getBoundingClientRect(), vh = innerHeight;
      const mob = mobile();
      let p = mob ? (vh * 0.62 - r.top) / (r.height * 0.82) : (vh * 0.72 - r.top) / (r.height * 0.9);
      p = Math.max(0, Math.min(1, p));
      if (reduce) p = r.top < vh ? 1 : 0;
      tl.style.setProperty('--p', p.toFixed(3));
      steps.forEach((st, i) => {
        const th = mob ? (st.offsetTop / tl.offsetHeight) * 0.98 : i * 0.42;
        st.classList.toggle('on', p > th + 0.01 || (i === 0 && p > 0.02));
      });
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();
})();
