function updateLyssDesktopScale() {
  const desktopScale = String(Math.min(document.documentElement.clientWidth / 980, 1));
  const mobileScale = String(Math.min(document.documentElement.clientWidth / 360, 1));
  const scale = Number(desktopScale);
  const headerLogo = document.querySelector('#header-component .lyss-header-logo');
  const headerRow = document.querySelector('#header-component .header__row--top');

  if (headerLogo && headerRow) {
    const logoRect = headerLogo.getBoundingClientRect();
    const rowRect = headerRow.getBoundingClientRect();
    const contentLeft = logoRect.left;
    const contentRight = rowRect.right;
    document.documentElement.style.setProperty('--lyss-desktop-content-left', `${contentLeft / scale}px`);
    document.documentElement.style.setProperty('--lyss-desktop-content-width', `${Math.max(320, contentRight - contentLeft) / scale}px`);
  } else {
    document.documentElement.style.removeProperty('--lyss-desktop-content-width');
  }

  document.querySelectorAll('.lyss-landing-section').forEach((section) => {
    section.style.setProperty('--lyss-desktop-scale', desktopScale);
    section.style.setProperty('--lyss-mobile-scale', mobileScale);
  });
}

updateLyssDesktopScale();
window.addEventListener('resize', updateLyssDesktopScale);

function initializeLyssCarousel(carousel) {
  if (carousel.classList.contains('lyss-carousel-ready')) return;

  const track = carousel.querySelector('.gsi_imagens');
  const slides = Array.from(carousel.querySelectorAll('.gsi_imagens .imagem'));
  if (!track || slides.length < 2) return;

  carousel.classList.add('lyss-carousel-ready');
  carousel.setAttribute('role', 'region');
  carousel.setAttribute('aria-roledescription', 'carrossel');
  carousel.setAttribute('aria-label', 'Fotos dos modelos. Use as setas para navegar e a barra de espaço para pausar ou retomar.');
  carousel.tabIndex = 0;

  const abort = new AbortController();
  const { signal } = abort;
  let current = Math.max(0, slides.findIndex((slide) => slide.classList.contains('ativo')));
  let paused = false;
  let focused = false;
  let editing = false;
  let pointerStart = null;
  let animationTimer;

  const status = document.createElement('span');
  status.className = 'lyss-carousel-status';
  status.setAttribute('aria-live', 'polite');
  carousel.append(status);

  const previousControl = carousel.querySelector('.gsi_anterior');
  const nextControl = carousel.querySelector('.gsi_proximo');

  [previousControl, nextControl].forEach((control) => {
    if (!control) return;
    control.classList.remove('sf-hidden', 'esconder');
    control.setAttribute('role', 'button');
    control.setAttribute('tabindex', '0');
  });

  previousControl?.setAttribute('aria-label', 'Foto anterior');
  nextControl?.setAttribute('aria-label', 'Próxima foto');

  previousControl?.addEventListener('click', () => move(-1), { signal });
  nextControl?.addEventListener('click', () => move(1), { signal });
  previousControl?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      move(-1);
    }
  }, { signal });
  nextControl?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      move(1);
    }
  }, { signal });

  function resetSlides() {
    slides.forEach((slide, index) => {
      const active = index === current;
      slide.classList.toggle('ativo', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.style.transition = 'none';
      slide.style.transform = 'translateX(0)';
      slide.style.opacity = active ? '1' : '0';
    });
  }

  function move(direction, fromDrag = false) {
    clearTimeout(animationTimer);
    if (!fromDrag) resetSlides();
    const outgoing = slides[current];
    current = (current + direction + slides.length) % slides.length;
    const incoming = slides[current];
    outgoing.classList.remove('ativo');
    outgoing.setAttribute('aria-hidden', 'true');
    incoming.classList.add('ativo');
    incoming.setAttribute('aria-hidden', 'false');
    incoming.style.opacity = '1';
    if (!fromDrag) incoming.style.transform = `translateX(${direction * 100}%)`;
    incoming.getBoundingClientRect();
    const transition = 'transform 400ms linear';
    outgoing.style.transition = transition;
    incoming.style.transition = transition;
    outgoing.style.transform = `translateX(${-direction * 100}%)`;
    incoming.style.transform = 'translateX(0)';
    animationTimer = setTimeout(resetSlides, 400);
  }

  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      focused = true;
      move(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === ' ') {
      event.preventDefault();
      focused = true;
      paused = !paused;
      status.textContent = paused ? 'Carrossel pausado' : 'Reprodução automática retomada ao sair do carrossel';
    }
  }, { signal });
  carousel.addEventListener('focusin', () => { focused = carousel.matches(':focus-visible'); }, { signal });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) focused = false;
  }, { signal });
  track.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    focused = false;
    clearTimeout(animationTimer);
    resetSlides();
    pointerStart = { x: event.clientX, y: event.clientY, horizontal: false, deltaX: 0 };
    track.setPointerCapture(event.pointerId);
    track.classList.add('lyss-carousel-dragging');
  }, { signal });
  track.addEventListener('pointermove', (event) => {
    if (!pointerStart || !event.isPrimary) return;
    const scale = track.clientWidth / track.getBoundingClientRect().width;
    const deltaX = (event.clientX - pointerStart.x) * scale;
    const deltaY = (event.clientY - pointerStart.y) * scale;
    if (!pointerStart.horizontal) {
      if (Math.abs(deltaX) < 6 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
      pointerStart.horizontal = true;
    }
    const width = track.clientWidth;
    pointerStart.deltaX = Math.max(-width, Math.min(width, deltaX));
    const direction = pointerStart.deltaX < 0 ? 1 : -1;
    const neighbor = (current + direction + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      slide.style.transition = 'none';
      slide.style.opacity = index === current || index === neighbor ? '1' : '0';
      if (index === current) slide.style.transform = `translateX(${pointerStart.deltaX}px)`;
      if (index === neighbor) slide.style.transform = `translateX(${pointerStart.deltaX + direction * width}px)`;
    });
  }, { signal });
  track.addEventListener('pointerup', (event) => {
    if (!pointerStart || !event.isPrimary) return;
    const { deltaX, horizontal } = pointerStart;
    pointerStart = null;
    track.classList.remove('lyss-carousel-dragging');
    if (horizontal && Math.abs(deltaX) > 40) {
      move(deltaX < 0 ? 1 : -1, true);
    } else {
      resetSlides();
    }
  }, { signal });
  track.addEventListener('lostpointercapture', () => {
    if (pointerStart) resetSlides();
    pointerStart = null;
    track.classList.remove('lyss-carousel-dragging');
  }, { signal });
  resetSlides();
  carousel.addEventListener('shopify:block:select', (event) => {
    const index = slides.indexOf(event.target);
    if (index < 0) return;
    clearTimeout(animationTimer);
    editing = true;
    current = index;
    resetSlides();
  }, { signal });
  carousel.addEventListener('shopify:block:deselect', () => {
    editing = false;
  }, { signal });
  const timer = setInterval(() => {
    if (!paused && !editing && !pointerStart && !focused && !document.hidden) move(1);
  }, 4000);
  carousel.closest('.shopify-section')?.addEventListener('shopify:section:unload', () => {
    clearInterval(timer);
    clearTimeout(animationTimer);
    abort.abort();
  }, { signal, once: true });
}

function initializeLyssCarousels(root = document) {
  root.querySelectorAll('.gp-page .gsi').forEach(initializeLyssCarousel);
}

initializeLyssCarousels();
document.addEventListener('shopify:section:load', (event) => {
  updateLyssDesktopScale();
  initializeLyssCarousels(event.target);
});
