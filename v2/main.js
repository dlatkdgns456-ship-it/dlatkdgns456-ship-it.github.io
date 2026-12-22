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

  /* ---------- 서울 시계 ---------- */
  const clock = $('[data-clock]');
  const fmt = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 1000);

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
    for (const p of pts) {
      const y = p.y - shift;
      const dx = p.x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
      const near = Math.max(0, 1 - d / R);
      const wave = (Math.sin(t / 1400 + p.o + p.x / 300) + 1) / 2;
      const r = (0.6 + wave * 0.7 + near * 2.4) * dpr;
      ctx.fillStyle = near > 0 ? `rgba(126,232,182,${0.18 + near * 0.7})` : `rgba(238,243,239,${0.05 + wave * 0.08})`;
      ctx.beginPath(); ctx.arc(p.x + (near ? dx / d * near * 10 * dpr : 0), y + (near ? dy / d * near * 10 * dpr : 0), r, 0, 7); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);

  /* ---------- 프로젝트 목록 ---------- */
  const list = $('[data-projects]');
  list.innerHTML = PROJECTS.map((p, i) => `
    <li class="p-row blur-in" data-i="${i}" data-cats="${p.cats.join(' ')}">
      <button type="button" aria-label="${esc(p.title)} 자세히 보기">
        <span class="p-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="p-main">
          <span class="p-label">${esc(p.label)}</span>
          <span class="p-title">${esc(p.title)}</span>
          <span class="p-sub">${esc(p.subtitle)}</span>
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
    $('.d-cap', body).textContent = slides[cur].cap || '';
    $('.d-count', body).textContent = `${String(cur + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  };
  function openDetail(i) {
    const p = PROJECTS[i]; slides = p.slides;
    body.innerHTML = `
      <p class="d-kicker">${esc(p.kicker)}</p>
      <h3 class="d-title">${esc(p.title)}</h3>
      <p class="d-sub">${esc(p.subtitle)}</p>
      <div class="d-stage">${slides.map((s, j) => `<img src="${esc(s.src)}" alt="${esc(s.cap)}" ${j > 1 ? 'loading="lazy"' : ''}>`).join('')}</div>
      <div class="d-ctrl"><button type="button" data-prev aria-label="이전">←</button><button type="button" data-next aria-label="다음">→</button><span class="d-cap"></span><span class="d-count"></span></div>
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
    show(0);
    det.classList.add('open'); det.setAttribute('aria-hidden', 'false');
    $('.detail-panel').scrollTop = 0;
    lenis && lenis.stop();
    clearInterval(timer); timer = setInterval(() => show(cur + 1), 4000);
    $('.detail-panel').onpointerdown = () => clearInterval(timer);
  }
  const closeDetail = () => { det.classList.remove('open'); det.setAttribute('aria-hidden', 'true'); clearInterval(timer); lenis && lenis.start(); };
  $$('[data-close]', det).forEach(b => b.addEventListener('click', closeDetail));
  addEventListener('keydown', e => {
    if (!det.classList.contains('open')) return;
    if (e.key === 'Escape') closeDetail();
    if (e.key === 'ArrowRight') { clearInterval(timer); show(cur + 1); }
    if (e.key === 'ArrowLeft') { clearInterval(timer); show(cur - 1); }
  });

  /* ---------- 기술 표 (로고) ---------- */
  const tabs = $('[data-skill-tabs]'), sk = $('[data-skills]');
  tabs.innerHTML = `<button class="chip is-on" data-g="all">전체</button>` + SKILLS.map((g, i) => `<button class="chip" data-g="${i}">${esc(g.ko)}</button>`).join('');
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

  /* ---------- 등장 효과 ---------- */
  if (reduce) return;
  gsap.to('.hero-title .line>span', { y: 0, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .15 });
  gsap.fromTo('.reveal-up', { opacity: 0, y: 30, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, delay: .6, stagger: .1 });

  $$('.blur-in').forEach(el => gsap.to(el, {
    opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out',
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
  const words = $$('.w', st);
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
