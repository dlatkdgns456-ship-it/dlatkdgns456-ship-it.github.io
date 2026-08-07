(() => {
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const projects = [...document.querySelectorAll('.project-scroll')];
  const navLinks = [...document.querySelectorAll('[data-nav]')];
  let ticking = false;

  function setFrame(section, index) {
    const frames = [...section.querySelectorAll('.project-frame')];
    const dots = [...section.querySelectorAll('.frame-dot')];
    if (!frames.length) return;
    const next = clamp(index, 0, frames.length - 1);
    frames.forEach((frame, i) => frame.classList.toggle('is-active', i === next));
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === next));
    const active = frames[next];
    section.dataset.activeFrame = String(next);
    const current = section.querySelector('[data-frame-current]');
    const caption = section.querySelector('[data-frame-caption]');
    if (current) current.textContent = String(next + 1).padStart(2, '0');
    if (caption) caption.textContent = active.dataset.caption || '';
  }

  function setPengjunFrame(section, index) {
    const cards = [...section.querySelectorAll('[data-pengjun-index]')];
    if (!cards.length) return;
    const next = clamp(index, 0, cards.length - 1);
    cards.forEach((card, i) => card.classList.toggle('is-active', i === next));
    section.dataset.activePengjunFrame = String(next);
  }

  function updateScrollScenes() {
    const viewport = window.innerHeight;
    const documentHeight = Math.max(document.documentElement.scrollHeight - viewport, 1);
    const pageProgress = clamp(window.scrollY / documentHeight, 0, 1);
    document.documentElement.style.setProperty('--page-progress', pageProgress.toFixed(4));

    let nearest = { id: '', distance: Infinity };
    projects.forEach(section => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(section.offsetHeight - viewport, 1);
      const desktopScene = window.innerWidth > 1100;
      const progress = desktopScene ? clamp(-rect.top / scrollable, 0, 1) : 0;
      const centered = Math.sin(progress * Math.PI);
      const phase = progress - 0.5;

      section.style.setProperty('--section-progress', progress.toFixed(4));
      section.style.setProperty('--stage-scale', (0.965 + centered * 0.035).toFixed(4));
      section.style.setProperty('--stage-opacity', (0.84 + centered * 0.16).toFixed(4));
      section.style.setProperty('--visual-y', `${(-phase * 24).toFixed(1)}px`);
      section.style.setProperty('--copy-y', `${(phase * 18).toFixed(1)}px`);
      section.style.setProperty('--orb-x', `${(phase * 42).toFixed(1)}px`);
      section.style.setProperty('--orb-y', `${(-phase * 24).toFixed(1)}px`);
      section.style.setProperty('--orb-x-2', `${(-phase * 23).toFixed(1)}px`);
      section.style.setProperty('--orb-y-2', `${(phase * 11).toFixed(1)}px`);

      if (desktopScene) {
        const frames = section.querySelectorAll('.project-frame');
        if (frames.length) {
          const frameIndex = Math.round(progress * Math.max(frames.length - 1, 0));
          if (Number(section.dataset.activeFrame || -1) !== frameIndex) setFrame(section, frameIndex);
        }
        const pengjunCards = section.querySelectorAll('[data-pengjun-index]');
        if (pengjunCards.length) {
          const pengjunIndex = Math.round(progress * Math.max(pengjunCards.length - 1, 0));
          if (Number(section.dataset.activePengjunFrame || -1) !== pengjunIndex) setPengjunFrame(section, pengjunIndex);
        }
      }

      const centerDistance = Math.abs(rect.top + rect.height / 2 - viewport / 2);
      if (centerDistance < nearest.distance) nearest = { id: section.id, distance: centerDistance };
    });

    const pageCenter = window.scrollY + viewport / 2;
    const firstProject = projects[0];
    const lastProject = projects[projects.length - 1];
    const withinProjectRange = firstProject && lastProject
      ? pageCenter >= firstProject.offsetTop && pageCenter <= lastProject.offsetTop + lastProject.offsetHeight
      : false;
    const activeId = withinProjectRange ? nearest.id : '';
    navLinks.forEach(link => link.classList.toggle('is-active', link.dataset.nav === activeId));
    ticking = false;
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollScenes);
    }
  }

  projects.forEach(section => {
    const dots = [...section.querySelectorAll('.frame-dot')];
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const index = Number(dot.dataset.index);
        if (window.innerWidth <= 1100) {
          setFrame(section, index);
          return;
        }
        const ratio = dots.length <= 1 ? 0 : index / (dots.length - 1);
        const target = section.offsetTop + ratio * (section.offsetHeight - window.innerHeight);
        window.scrollTo({ top: target, behavior: 'smooth' });
      });
    });
  });

  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox.querySelector('img');
  const lightboxCaption = lightbox.querySelector('figcaption');
  let currentSection = null;
  let currentIndex = 0;

  function showLightboxFrame() {
    const frames = [...currentSection.querySelectorAll('.project-frame')];
    const frame = frames[currentIndex];
    lightboxImage.src = frame.querySelector('img').src;
    lightboxImage.alt = frame.dataset.caption || '';
    lightboxCaption.textContent = frame.dataset.caption || '';
  }
  function openLightbox(section, index) {
    currentSection = section;
    currentIndex = index;
    showLightboxFrame();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.project-frame').forEach(frame => {
    frame.addEventListener('click', () => openLightbox(frame.closest('.project-scroll'), Number(frame.dataset.index)));
  });
  lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  lightbox.querySelector('.lightbox-prev').addEventListener('click', () => {
    const count = currentSection.querySelectorAll('.project-frame').length;
    currentIndex = (currentIndex - 1 + count) % count;
    showLightboxFrame();
  });
  lightbox.querySelector('.lightbox-next').addEventListener('click', () => {
    const count = currentSection.querySelectorAll('.project-frame').length;
    currentIndex = (currentIndex + 1) % count;
    showLightboxFrame();
  });
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') lightbox.querySelector('.lightbox-prev').click();
    if (event.key === 'ArrowRight') lightbox.querySelector('.lightbox-next').click();
  });


  // Load YouTube only after a click. Error 153 occurs when a local file has no HTTP Referer.
  // On GitHub Pages the player receives a real HTTPS origin; local previews open YouTube instead of showing an error screen.
  document.querySelectorAll('.youtube-lite').forEach(player => {
    const button = player.querySelector('.youtube-play');
    if (!button) return;
    button.addEventListener('click', () => {
      if (player.classList.contains('is-loaded')) return;
      const videoId = String(player.dataset.videoId || '').trim();
      if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return;
      const watchUrl = `https://www.youtube.com/shorts/${videoId}`;

      if (!/^https?:$/.test(window.location.protocol)) {
        const note = document.createElement('div');
        note.className = 'youtube-local-note';
        note.innerHTML = '<div>로컬 파일 미리보기에서는 YouTube가 출처 정보를 받지 못해 재생이 차단됩니다.<br>GitHub Pages에 게시하면 이 자리에서 재생됩니다.<br><a href="' + watchUrl + '" target="_blank" rel="noopener noreferrer">지금 YouTube에서 영상 열기 ↗</a></div>';
        player.replaceChildren(note);
        player.classList.add('is-loaded');
        return;
      }

      const params = new URLSearchParams({
        autoplay: '1',
        playsinline: '1',
        rel: '0',
        origin: window.location.origin,
        widget_referrer: window.location.href
      });
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
      iframe.title = '박펭준 AI 캐릭터 숏폼 대표 영상';
      iframe.loading = 'eager';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      player.classList.add('is-loaded');
      player.replaceChildren(iframe);
    });
  });

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  projects.forEach(section => { setFrame(section, 0); setPengjunFrame(section, 0); });
  updateScrollScenes();
})();
