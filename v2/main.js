(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 큰 제목을 화면 폭에 딱 맞추기 ---------- */
  const title = $('.hero-title');
  const fit = () => {
    title.style.fontSize = '100px';
    const w = Math.max(...$$('.line>span', title).map(s => s.scrollWidth));
    const avail = title.clientWidth;
    title.style.fontSize = Math.min(250, Math.floor(100 * avail / w * 0.98)) + 'px';
  };
  fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);

  /* ---------- 언어 (한국어 원문은 페이지에서 그대로 가져옴) ---------- */
  const KO = {};
  $$('[data-i18n]').forEach(el => { KO[el.dataset.i18n] = el.innerHTML.trim(); });
  KO['logo.hint.touch'] = '손가락으로 돌리거나 스크롤해 보세요';
  KO['detail.prev'] = '이전'; KO['detail.next'] = '다음'; KO['w.more'] = '자세히 보기 ↗';
  let lang = 'ko';
  const T = k => (lang === 'ko' ? KO[k] : (I18N[lang].ui[k] ?? KO[k])) ?? '';
  const P = i => {
    const p = PROJECTS[i]; if (lang === 'ko') return p;
    const tr = I18N[lang].projects[p.id] || {};
    return { ...p, ...tr, links: p.links.map((l, j) => ({ ...l, label: (tr.links || [])[j] || l.label })) };
  };
  const SKN = { '생성형 AI 영상': { en: 'Generative AI Video', ja: '生成AI動画' } };
  const skillItem = n => (lang !== 'ko' && SKN[n] && SKN[n][lang]) || n;
  const skillName = i => i < 0 ? (lang === 'ko' ? '전체' : I18N[lang].skills[0]) : (lang === 'ko' ? SKILLS[i].ko : I18N[lang].skills[i + 1]);
  const LANG_RGB = { ko: [126, 232, 182], en: [96, 160, 255], ja: [255, 168, 120] };
  let dotRGB = LANG_RGB.ko, wave = null;           // 언어 바꿀 때 퍼지는 파도
  const WAVE_SPEED = 0.85, WAVE_BAND = 280;          // px/ms, 파도 폭(px)

  /* ---------- 부드러운 스크롤 (Lenis) + GSAP ---------- */
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = target => lenis ? lenis.scrollTo(target, { offset: 0, duration: 1.4 }) : document.querySelector(target).scrollIntoView({ behavior: 'smooth' });
  $$('[data-scroll]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.getAttribute('href')); }));

  /* ---------- 배경: 마우스에 반응하는 점 격자 ---------- */
  const cv = $('#field'), ctx = cv.getContext('2d');
  let W, H, dpr, pts = [], mouse = { x: -9999, y: -9999 }, scrollY = 0;
  const build = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    const gap = 34 * dpr; pts = [];
    for (let y = gap / 2; y < H + gap; y += gap) for (let x = gap / 2; x < W + gap; x += gap) pts.push({ x, y, o: Math.random() * Math.PI * 2 });
  };
  build(); addEventListener('resize', build);
  addEventListener('pointermove', e => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
  addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
  const draw = t => {
    ctx.clearRect(0, 0, W, H);
    const R = 180 * dpr, shift = (scrollY * 0.15 * dpr) % (34 * dpr);
    const now = performance.now();
    const front = wave ? (now - wave.t0) * WAVE_SPEED * dpr : 0;
    if (wave && front - WAVE_BAND * dpr > Math.hypot(W, H)) wave = null;
    for (const p of pts) {
      const y = p.y - shift;
      const dx = p.x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
      const near = Math.max(0, 1 - d / R);
      const sw = (Math.sin(t / 1400 + p.o + p.x / 300) + 1) / 2;
      let r = (0.6 + sw * 0.7 + near * 2.4) * dpr, sx = 1, rgb = null, a = 0.05 + sw * 0.08;
      if (near > 0) { rgb = dotRGB; a = 0.18 + near * 0.7; }
      if (wave) {
        // 바둑돌처럼 뒤집힘: 파도가 지나가는 동안 납작해졌다가 새 색으로 돌아옴
        const k = (front - Math.hypot(p.x - wave.x, y - wave.y)) / (WAVE_BAND * dpr);
        if (k > 0 && k < 1) {
          const crest = Math.sin(k * Math.PI);
          sx = Math.abs(Math.cos(k * Math.PI));
          rgb = k < 0.5 ? wave.from : wave.to;
          a = 0.35 + crest * 0.65; r = (1.2 + crest * 3.6) * dpr;
        }
      }
      ctx.fillStyle = rgb ? `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})` : `rgba(238,243,239,${a})`;
      const px = p.x + (near ? dx / d * near * 10 * dpr : 0), py = y + (near ? dy / d * near * 10 * dpr : 0);
      ctx.beginPath(); ctx.ellipse(px, py, Math.max(0.3, r * sx), r, 0, 0, 7); ctx.fill();
    }
    if (!reduce || wave) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);

  /* ---------- 프로젝트: 스크롤로 도는 3D 휠 (관람차·슬롯 릴 느낌) ---------- */
  const list = $('[data-projects]'), wheel = $('[data-wheel]');
  list.innerHTML = PROJECTS.map((p, i) => `
    <li class="p-row w-card" data-i="${i}" data-cats="${p.cats.join(' ')}">
      <button type="button" aria-label="${esc(p.title)}">
        <span class="w-info">
          <span class="p-num">${String(i + 1).padStart(2, '0')}</span>
          <span class="p-main">
            <span class="p-label" data-pi="label">${esc(p.label)}</span>
            <span class="p-title" data-pi="title">${esc(p.title)}</span>
            <span class="p-sub" data-pi="subtitle">${esc(p.subtitle)}</span>
            <span class="p-desc" data-pi="desc">${esc(p.desc)}</span>
            <span class="w-more" data-i18n="w.more">자세히 보기 ↗</span>
          </span>
        </span>
        <span class="w-media">${p.slides.slice(0, 4).map((s, j) => `<img src="${esc(s.src)}" alt="" loading="lazy" class="${j ? '' : 'on'}">`).join('')}</span>
      </button>
    </li>`).join('');
  const cards = $$('.w-card'), wc = $('[data-wc]'), wt = $('[data-wt]'), wdots = $('[data-wdots]');
  let order = cards.map((_, i) => i), wheelPos = 0, shownPos = 0, active = -1, cycle = null;
  const STEP = 40 * Math.PI / 180;            // 카드 사이 각도
  const PER = 0.8;                            // 카드 하나당 스크롤 길이(화면 높이 배수)
  const layoutWheel = () => {
    wheel.style.height = `${100 + (order.length - 1) * PER * 100}vh`;
    cards.forEach(c => c.classList.toggle('is-hidden', !order.includes(+c.dataset.i)));
    wdots.innerHTML = order.map(() => '<i></i>').join('');
    wt.textContent = '/ ' + String(order.length).padStart(2, '0');
  };
  // 카드가 한가운데에서 잠깐 머물도록 계단 모양으로 진행
  const dwell = x => { const f = x - Math.floor(x), k = Math.min(1, Math.max(0, (f - .18) / .64)); return Math.floor(x) + k * k * (3 - 2 * k); };
  const setActive = j => {
    if (j === active) return; active = j;
    order.forEach((ci, k) => cards[ci].classList.toggle('is-active', k === j));
    $$('i', wdots).forEach((d, k) => d.classList.toggle('on', k === j));
    wc.textContent = String(order[j] + 1).padStart(2, '0');
    clearInterval(cycle);
    const imgs = $$('.w-media img', cards[order[j]]); let n = imgs.findIndex(im => im.classList.contains('on'));
    if (imgs.length > 1 && !reduce) cycle = setInterval(() => { imgs[n].classList.remove('on'); n = (n + 1) % imgs.length; imgs[n].classList.add('on'); }, 2200);
  };
  const renderWheel = () => {
    const h = cards[order[0]].offsetHeight || 400, R = h * 1.35;
    order.forEach((ci, k) => {
      const d = k - shownPos, ang = d * STEP, c = cards[ci], ad = Math.abs(d);
      if (ad > 2.2) { c.style.visibility = 'hidden'; return; }
      c.style.visibility = '';
      c.style.transform = `translate(-50%,-50%) translate3d(0,${Math.sin(ang) * R}px,${(Math.cos(ang) - 1) * R}px) rotateX(${-ang}rad) scale(${1 - .3 * Math.min(ad, 1.4)})`;
      c.style.opacity = Math.max(0, 1 - Math.max(0, ad - .6) * .55);
      c.style.setProperty('--dim', Math.min(1, ad).toFixed(3));
      c.style.zIndex = 100 - Math.round(ad * 10);
    });
    setActive(Math.min(order.length - 1, Math.max(0, Math.round(shownPos))));
  };
  const wheelST = () => ScrollTrigger.getAll().find(s => s.trigger === wheel);
  layoutWheel();
  ScrollTrigger.create({ trigger: wheel, start: 'top top', end: 'bottom bottom', onUpdate: st => { wheelPos = dwell(st.progress * (order.length - 1)); } });
  gsap.ticker.add(() => {
    const t = shownPos + (wheelPos - shownPos) * .16;
    if (Math.abs(t - shownPos) > 1e-4 || active < 0) { shownPos = Math.abs(wheelPos - t) < 1e-4 ? wheelPos : t; renderWheel(); }
  });
  addEventListener('resize', renderWheel);
  const spinTo = k => {
    const st = wheelST(); if (!st) return;
    const y = st.start + (st.end - st.start) * (k / Math.max(1, order.length - 1));
    lenis ? lenis.scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: 'smooth' });
  };
  cards.forEach(c => $('button', c).addEventListener('click', () => {
    const k = order.indexOf(+c.dataset.i);
    if (k === active) openDetail(+c.dataset.i); else spinTo(k);   // 가운데 카드는 상세, 위·아래 카드는 그 카드로 돌림
  }));
  $$('.chip[data-filter]').forEach(c => c.addEventListener('click', () => {
    $$('.chip[data-filter]').forEach(x => x.classList.toggle('is-on', x === c));
    const f = c.dataset.filter;
    order = cards.map((_, i) => i).filter(i => f === 'all' || PROJECTS[i].cats.includes(f));
    active = -1; layoutWheel(); ScrollTrigger.refresh();
    const st = wheelST();
    wheelPos = shownPos = st ? dwell(st.progress * (order.length - 1)) : 0;
    gsap.fromTo(list, { opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)', duration: .5, clearProps: 'filter' });
    renderWheel();
  }));

  /* ---------- 프로젝트 상세 ---------- */
  const det = $('[data-detail]'), body = $('[data-detail-body]');
  let cur = 0, slides = [], timer = null;
  const show = k => {
    cur = (k + slides.length) % slides.length;
    $$('.d-stage img', body).forEach((im, j) => im.classList.toggle('on', j === cur));
    $('.d-cap', body).textContent = lang === 'ko' ? (slides[cur].cap || '') : '';
    $('.d-count', body).textContent = `${String(cur + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  };
  let openIdx = -1;
  function openDetail(i, keep) {
    const p = P(i); slides = p.slides; openIdx = i; const was = cur;
    body.innerHTML = `
      <p class="d-kicker">${esc(p.kicker)}</p>
      <h3 class="d-title">${esc(p.title)}</h3>
      <p class="d-sub">${esc(p.subtitle)}</p>
      <div class="d-stage">${slides.map((s, j) => `<img src="${esc(s.src)}" alt="${esc(s.cap)}" ${j > 1 ? 'loading="lazy"' : ''}>`).join('')}</div>
      <div class="d-ctrl"><button type="button" data-prev aria-label="${esc(T('detail.prev'))}">←</button><button type="button" data-next aria-label="${esc(T('detail.next'))}">→</button><span class="d-cap"></span><span class="d-count"></span></div>
      <div class="d-grid">
        <div><p class="d-desc">${esc(p.desc)}</p><ol class="d-notes">${p.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ol></div>
        <div>
          <div class="d-meta">${p.meta.map(([a, b]) => `<div><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`).join('')}</div>
          <div class="d-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
          <div class="d-links">${p.links.map((l, j) => `<a class="btn ${j ? 'ghost' : ''}" href="${esc(l.href)}" ${l.dl ? 'download' : 'target="_blank" rel="noopener noreferrer"'}>${esc(l.label)} <span>${l.dl ? '↓' : '↗'}</span></a>`).join('')}</div>
        </div>
      </div>`;
    $('[data-prev]', body).onclick = () => show(cur - 1);
    $('[data-next]', body).onclick = () => show(cur + 1);
    show(keep ? was : 0);
    if (keep) return;
    det.classList.add('open'); det.setAttribute('aria-hidden', 'false');
    $('.detail-panel').scrollTop = 0;
    lenis && lenis.stop();
    clearInterval(timer); timer = setInterval(() => show(cur + 1), 4000);
    $('.detail-panel').onpointerdown = () => clearInterval(timer);
  }
  const closeDetail = () => { openIdx = -1; det.classList.remove('open'); det.setAttribute('aria-hidden', 'true'); clearInterval(timer); lenis && lenis.start(); };
  $$('[data-close]', det).forEach(b => b.addEventListener('click', closeDetail));
  addEventListener('keydown', e => {
    if (!det.classList.contains('open')) return;
    if (e.key === 'Escape') closeDetail();
    if (e.key === 'ArrowRight') { clearInterval(timer); show(cur + 1); }
    if (e.key === 'ArrowLeft') { clearInterval(timer); show(cur - 1); }
  });

  /* ---------- 기술 표 (로고) ---------- */
  const tabs = $('[data-skill-tabs]'), sk = $('[data-skills]');
  tabs.innerHTML = `<button class="chip is-on" data-g="all" data-sk="-1">전체</button>` + SKILLS.map((g, i) => `<button class="chip" data-g="${i}" data-sk="${i}">${esc(g.ko)}</button>`).join('');
  const light = hex => { const n = parseInt(hex, 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) > 70; };
  sk.classList.add('all');
  sk.innerHTML = SKILLS.map((g, i) => `
    <div class="skill-group is-on" data-g="${i}"><h3>${esc(g.en)}</h3><div class="skill-grid blur-in">
      ${g.items.map(s => `<div class="skill" style="--c:${light(s.hex) ? '#' + s.hex : '#eef3ef'}">${s.path ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg>` : `<i class="txt-ic">${esc(/[가-힣]/.test(s.name) ? 'AI' : s.name.slice(0, 3).toUpperCase())}</i>`}<span data-skn="${esc(s.name)}">${esc(skillItem(s.name))}</span></div>`).join('')}
    </div></div>`).join('');
  $$('.chip', tabs).forEach(c => c.addEventListener('click', () => {
    $$('.chip', tabs).forEach(x => x.classList.toggle('is-on', x === c));
    const g = c.dataset.g; sk.classList.toggle('all', g === 'all');
    gsap.set($$('.skill-grid', sk), { opacity: 1, y: 0, filter: 'blur(0px)' });
    $$('.skill-group', sk).forEach(el => el.classList.toggle('is-on', g === 'all' || el.dataset.g === g));
    gsap.fromTo($$('.skill-group.is-on .skill', sk), { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .45, stagger: .025 });
    ScrollTrigger.refresh();
  }));

  /* ---------- 언어 전환: 파도 앞선이 닿는 순간, 그 자리의 글자·화면이 뒤로 뒤집히며 바뀜 ---------- */
  const targets = () => [
    ...$$('[data-i18n]').map(el => ({ el, html: () => T(el.dataset.i18n), after: () => { if (el.matches('[data-words]') && window.__rewrapStatement) window.__rewrapStatement(); } })),
    ...$$('.p-row').flatMap(r => $$('[data-pi]', r).map(el => ({ el, html: () => esc(P(+r.dataset.i)[el.dataset.pi]) }))),
    ...$$('[data-sk]').map(el => ({ el, html: () => esc(skillName(+el.dataset.sk)) })),
    ...$$('[data-skn]').map(el => ({ el, html: () => esc(skillItem(el.dataset.skn)) })),
  ];
  window.__i18nRefresh = () => targets().forEach(t => { t.el.innerHTML = t.html(); t.after && t.after(); });
  // 글을 단어 단위 조각으로 나눔 (강조 태그는 그대로 둠)
  const splitWords = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(' '));
          else { const sp = document.createElement('span'); sp.className = 'fw'; sp.textContent = w; frag.appendChild(sp); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('fw')) splitWords(n);
    });
  };
  const visible = r => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0;
  const FLIP_OUT = [{ transform: 'perspective(600px) rotateX(0deg)', opacity: 1 }, { transform: 'perspective(600px) rotateX(90deg)', opacity: 0.2 }];
  const FLIP_IN = [{ transform: 'perspective(600px) rotateX(-90deg)', opacity: 0.2 }, { transform: 'perspective(600px) rotateX(0deg)', opacity: 1 }];
  // 앞선이 (x,y)에 닿는 시각(ms) = 점들이 가장 높이 솟는 순간
  let W0 = null;
  const hitAt = (x, y) => W0.t0 + (Math.hypot(x - W0.x, y - W0.y) + WAVE_BAND / 2) / WAVE_SPEED;
  const at = (time, fn) => setTimeout(fn, Math.max(0, time - performance.now()));
  // 번역 글: 이전 글은 앞선이 닿는 순서대로 뒤로 넘어가고, 같은 자리에서 새 글이 넘어옴
  function sweepText({ el, html, after }) {
    const next = html();
    const r = el.getBoundingClientRect();
    if (!visible(r) || reduce) { el.innerHTML = next; after && after(); return; }
    const prevPos = el.style.position;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.innerHTML = `<span class="fx-old">${el.innerHTML}</span><span class="fx-new" aria-hidden="true">${next}</span>`;
    const oldBox = $('.fx-old', el), newBox = $('.fx-new', el);
    splitWords(oldBox); splitWords(newBox);
    let last = 0;
    $$('.fw', newBox).forEach(w => { w.style.opacity = 0; });
    $$('.fw', oldBox).forEach(w => {
      const b = w.getBoundingClientRect(), t = hitAt(b.left + b.width / 2, b.top + b.height / 2);
      last = Math.max(last, t);
      at(t - 130, () => { const a = w.animate(FLIP_OUT, { duration: 260, easing: 'ease-in', fill: 'forwards' }); });
    });
    $$('.fw', newBox).forEach(w => {
      const b = w.getBoundingClientRect(), t = hitAt(b.left + b.width / 2, b.top + b.height / 2);
      last = Math.max(last, t);
      at(t + 110, () => { w.style.opacity = ''; w.animate(FLIP_IN, { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
    });
    at(last + 600, () => { el.innerHTML = next; el.style.position = prevPos; after && after(); });
  }
  // 글이 안 바뀌는 화면 요소도 파도가 닿을 때 한 번 뒤로 뒤집힘 (화면 전체가 넘어가는 느낌)
  // 큰 제목은 글자 하나하나가 파도 닿는 순서대로 넘어감 (먼 글자는 파도가 올 때까지 그대로)
  const LETTERS = '.hero-title .line>span:not([data-i18n]), .sec-title';
  const splitChars = el => {
    if (el.dataset.split) return; el.dataset.split = 1;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...n.textContent].forEach(c => {
          if (/\s/.test(c)) { frag.appendChild(document.createTextNode(c)); return; }
          const sp = document.createElement('span'); sp.className = 'fc'; sp.textContent = c; frag.appendChild(sp);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  };
  const DECOR = '.hero-intro em, .p-num, .card i, .skill svg, .skill .txt-ic, .chip:not([data-i18n]):not([data-sk]), .btn, .nav a, .lang, .logo3d-cap b, .scroll-cue svg';
  function flipDecor() {
    $$(LETTERS).forEach(el => { if (visible(el.getBoundingClientRect()) && !reduce) splitChars(el); });
    $$(DECOR + ', .fc').forEach(el => {
      const b = el.getBoundingClientRect(); if (!visible(b) || reduce) return;
      const t = hitAt(b.left + b.width / 2, b.top + b.height / 2);
      at(t - 160, () => el.animate([
        { transform: 'perspective(800px) rotateX(0deg)' },
        { transform: 'perspective(800px) rotateX(90deg)', offset: .4 },
        { transform: 'perspective(800px) rotateX(-90deg)', offset: .401 },
        { transform: 'perspective(800px) rotateX(0deg)' }
      ], { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)' }));
    });
  }
  function setLang(next, ox, oy, animate) {
    if (next === lang || !(next === 'ko' || I18N[next])) return;
    const from = LANG_RGB[lang]; lang = next;
    document.documentElement.lang = next;
    $$('.lang button').forEach(b => { const on = b.dataset.lang === next; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    try { localStorage.setItem('pf-lang', next); } catch (e) {}
    if (!animate) { window.__i18nRefresh(); dotRGB = LANG_RGB[next]; if (openIdx >= 0) openDetail(openIdx, true); return; }
    const t0 = performance.now();
    wave = { x: ox * dpr, y: oy * dpr, t0, from, to: LANG_RGB[next] };
    W0 = { x: ox, y: oy, t0 };
    if (reduce) requestAnimationFrame(draw);
    setTimeout(() => { dotRGB = LANG_RGB[next]; }, 500);
    targets().forEach(sweepText);
    flipDecor();
    if (openIdx >= 0) setTimeout(() => openDetail(openIdx, true), 300);
    setTimeout(() => ScrollTrigger.refresh(), 2600);
  }
  $$('.lang button').forEach(b => b.addEventListener('click', e => {
    const r = b.getBoundingClientRect();
    setLang(b.dataset.lang, r.left + r.width / 2, r.top + r.height / 2, true);
  }));
  const qs = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('pf-lang'); } catch (e) {}
  const first = ['ko', 'en', 'ja'].includes(qs) ? qs : (['ko', 'en', 'ja'].includes(saved) ? saved : 'en');   // 처음 오면 영어
  if (first !== 'ko') setLang(first, 0, 0, false);

  /* ---------- 등장 효과 ---------- */
  if (reduce) return;
  gsap.to('.hero-title .line>span', { y: 0, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .15 });
  gsap.fromTo('.reveal-up', { opacity: 0, y: 30, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, delay: .6, stagger: .1 });

  $$('.blur-in').forEach(el => gsap.to(el, {
    opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out', onComplete: () => { el.style.filter = 'none'; },
    scrollTrigger: { trigger: el, start: 'top 88%' }
  }));

  /* 문장: 스크롤에 따라 단어가 하나씩 또렷해짐 */
  const st = $('[data-words]');
  const wrap = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(' '));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else wrap(n);
    });
  };
  wrap(st);
  let words = $$('.w', st);
  window.__rewrapStatement = () => { wrap(st); words = $$('.w', st); ScrollTrigger.refresh(); };
  ScrollTrigger.create({
    trigger: '.statement', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: s => {
      const n = s.progress * (words.length + 2);
      words.forEach((w, i) => { const v = Math.min(1, Math.max(0, n - i)); w.style.opacity = .12 + v * .88; w.style.filter = `blur(${(1 - v) * 6}px)`; });
    }
  });

  /* 연락 제목 */
  gsap.to('.contact-title .line>span', { y: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.contact', start: 'top 65%' } });

  /* 큰 제목이 스크롤에 따라 살짝 흩어짐 */
  gsap.to('.hero-title .l1', { xPercent: -6, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-title .l3', { xPercent: 6, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
})();
