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
  KO['detail.prev'] = '이전'; KO['detail.next'] = '다음';
  let lang = 'ko';
  const T = k => (lang === 'ko' ? KO[k] : (I18N[lang].ui[k] ?? KO[k])) ?? '';
  const P = i => {
    const p = PROJECTS[i]; if (lang === 'ko') return p;
    const tr = I18N[lang].projects[p.id] || {};
    return { ...p, ...tr, links: p.links.map((l, j) => ({ ...l, label: (tr.links || [])[j] || l.label })) };
  };
  const skillName = i => i < 0 ? (lang === 'ko' ? '전체' : I18N[lang].skills[0]) : (lang === 'ko' ? SKILLS[i].ko : I18N[lang].skills[i + 1]);
  const LANG_RGB = { ko: [126, 232, 182], en: [96, 160, 255], ja: [255, 168, 120] };
  let dotRGB = LANG_RGB.ko, wave = null;           // 언어 바꿀 때 퍼지는 파도
  const WAVE_SPEED = 1.1, WAVE_BAND = 280;          // px/ms, 파도 폭(px)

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

  /* ---------- 프로젝트 목록 ---------- */
  const list = $('[data-projects]');
  list.innerHTML = PROJECTS.map((p, i) => `
    <li class="p-row blur-in" data-i="${i}" data-cats="${p.cats.join(' ')}">
      <button type="button" aria-label="${esc(p.title)} 자세히 보기">
        <span class="p-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="p-main">
          <span class="p-label" data-pi="label">${esc(p.label)}</span>
          <span class="p-title" data-pi="title">${esc(p.title)}</span>
          <span class="p-sub" data-pi="subtitle">${esc(p.subtitle)}</span>
        </span>
        <span class="p-thumb"><img src="${esc(p.slides[0].src)}" alt="" loading="lazy"></span>
      </button>
    </li>`).join('');

  $$('.chip[data-filter]').forEach(c => c.addEventListener('click', () => {
    $$('.chip[data-filter]').forEach(x => x.classList.toggle('is-on', x === c));
    const f = c.dataset.filter;
    $$('.p-row').forEach(r => {
      const show = f === 'all' || r.dataset.cats.split(' ').includes(f);
      r.classList.toggle('is-hidden', !show);
      if (show) gsap.fromTo(r, { opacity: 0, y: 20, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .5 });
    });
    ScrollTrigger.refresh();
  }));

  /* 마우스를 따라다니는 미리보기 (넘기면 슬라이드가 바뀜) */
  const prev = $('.hover-preview'), prevImg = $('img', prev);
  let px = innerWidth / 2, py = innerHeight / 2, tx = px, ty = py, slideTimer = null;
  addEventListener('pointermove', e => { tx = e.clientX + 230; ty = e.clientY; });
  gsap.ticker.add(() => { px += (tx - px) * .14; py += (ty - py) * .14; prev.style.left = px + 'px'; prev.style.top = py + 'px'; });
  $$('.p-row').forEach(r => {
    const p = PROJECTS[r.dataset.i];
    r.addEventListener('pointerenter', () => {
      let k = 0; prevImg.src = p.slides[0].src; prev.classList.add('on');
      clearInterval(slideTimer);
      slideTimer = setInterval(() => { k = (k + 1) % p.slides.length; prevImg.src = p.slides[k].src; }, 900);
    });
    r.addEventListener('pointerleave', () => { prev.classList.remove('on'); clearInterval(slideTimer); });
    $('button', r).addEventListener('click', () => openDetail(+r.dataset.i));
  });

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
      ${g.items.map(s => `<div class="skill" style="--c:${light(s.hex) ? '#' + s.hex : '#eef3ef'}">${s.path ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg>` : `<i class="txt-ic">${esc(s.name.slice(0, 3).toUpperCase())}</i>`}<span>${esc(s.name)}</span></div>`).join('')}
    </div></div>`).join('');
  $$('.chip', tabs).forEach(c => c.addEventListener('click', () => {
    $$('.chip', tabs).forEach(x => x.classList.toggle('is-on', x === c));
    const g = c.dataset.g; sk.classList.toggle('all', g === 'all');
    gsap.set($$('.skill-grid', sk), { opacity: 1, y: 0, filter: 'blur(0px)' });
    $$('.skill-group', sk).forEach(el => el.classList.toggle('is-on', g === 'all' || el.dataset.g === g));
    gsap.fromTo($$('.skill-group.is-on .skill', sk), { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .45, stagger: .025 });
    ScrollTrigger.refresh();
  }));

  /* ---------- 언어 전환: 점들이 뒤집히며 파도가 지나가고, 지나간 자리부터 글이 바뀜 ---------- */
  const targets = () => [
    ...$$('[data-i18n]').map(el => ({ el, set: () => { el.innerHTML = T(el.dataset.i18n); if (el.matches('[data-words]') && window.__rewrapStatement) window.__rewrapStatement(); } })),
    ...$$('.p-row').flatMap(r => $$('[data-pi]', r).map(el => ({ el, set: () => { el.textContent = P(+r.dataset.i)[el.dataset.pi]; } }))),
    ...$$('[data-sk]').map(el => ({ el, set: () => { el.textContent = skillName(+el.dataset.sk); } })),
  ];
  window.__i18nRefresh = () => { if (lang !== 'ko') targets().forEach(t => t.set()); };
  const flip = (el, set, delay) => {
    const r = el.getBoundingClientRect();
    const onScreen = r.bottom > 0 && r.top < innerHeight && r.width > 0;
    if (!onScreen || reduce || !el.animate) { setTimeout(set, onScreen ? delay : 0); return; }
    setTimeout(() => {
      const a = el.animate([{ transform: 'perspective(700px) rotateX(0deg)', opacity: 1, filter: 'blur(0px)' }, { transform: 'perspective(700px) rotateX(88deg)', opacity: 0, filter: 'blur(6px)' }], { duration: 220, easing: 'ease-in' });
      a.onfinish = () => { set(); el.animate([{ transform: 'perspective(700px) rotateX(-88deg)', opacity: 0, filter: 'blur(6px)' }, { transform: 'perspective(700px) rotateX(0deg)', opacity: 1, filter: 'blur(0px)' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
    }, delay);
  };
  function setLang(next, ox, oy, animate) {
    if (next === lang || !(next === 'ko' || I18N[next])) return;
    const from = LANG_RGB[lang]; lang = next;
    document.documentElement.lang = next;
    $$('.lang button').forEach(b => { const on = b.dataset.lang === next; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    try { localStorage.setItem('pf-lang', next); } catch (e) {}
    if (!animate) { targets().forEach(t => t.set()); dotRGB = LANG_RGB[next]; if (openIdx >= 0) openDetail(openIdx, true); return; }
    wave = { x: ox * dpr, y: oy * dpr, t0: performance.now(), from, to: LANG_RGB[next] };
    if (reduce) requestAnimationFrame(draw);
    setTimeout(() => { dotRGB = LANG_RGB[next]; }, 500);
    targets().forEach(({ el, set }) => {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - ox, r.top + r.height / 2 - oy);
      flip(el, set, d / WAVE_SPEED + WAVE_BAND / WAVE_SPEED * 0.45);
    });
    if (openIdx >= 0) setTimeout(() => openDetail(openIdx, true), 300);
    setTimeout(() => ScrollTrigger.refresh(), 2200);
  }
  $$('.lang button').forEach(b => b.addEventListener('click', e => {
    const r = b.getBoundingClientRect();
    setLang(b.dataset.lang, r.left + r.width / 2, r.top + r.height / 2, true);
  }));
  const qs = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('pf-lang'); } catch (e) {}
  const first = qs || saved;
  if (first && first !== 'ko') setLang(first, 0, 0, false);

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
