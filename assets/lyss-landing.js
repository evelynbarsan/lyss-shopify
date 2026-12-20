function updateLyssDesktopScale() {
  const desktopScale = String(Math.min(document.documentElement.clientWidth / 980, 1));
  const mobileScale = String(Math.min(document.documentElement.clientWidth / 360, 1));
  const isLandscapeDesktop = window.matchMedia(
    '(min-width: 770px) and (orientation: landscape)'
  ).matches;
  const headerHeight = Number.parseFloat(
    getComputedStyle(document.body).getPropertyValue('--header-group-height')
  ) || document.querySelector('#header-group')?.getBoundingClientRect().height || 0;
  const benefitsSection = document.querySelector('#b_3647728_1_179063885209621186');

  document.querySelectorAll('.lyss-landing-section').forEach((section) => {
    section.style.setProperty('--lyss-desktop-scale', desktopScale);
    section.style.setProperty('--lyss-mobile-scale', mobileScale);
  });

  if (benefitsSection && isLandscapeDesktop) {
    benefitsSection.style.setProperty(
      '--lyss-benefits-height-scale',
      String(Math.max(0, (window.innerHeight - headerHeight) / 682))
    );
  } else {
    benefitsSection?.style.removeProperty('--lyss-benefits-height-scale');
  }
}

updateLyssDesktopScale();
window.addEventListener('resize', updateLyssDesktopScale);

/*
 * Eixo do header (web, a partir de 770px): vai da borda visível da logo até a borda do último
 * ícone do header. As seções da home usam essas variáveis em assets/lyss-landing.css para
 * alinhar conteúdo e escalar textos junto com o eixo.
 */
const lyssLogoInsets = new Map();

// Fração da largura da imagem que é transparente à esquerda (margem interna da arte da logo).
function readLyssLogoInset(image) {
  const key = image.currentSrc || image.src;
  if (!key || lyssLogoInsets.has(key)) return;
  lyssLogoInsets.set(key, 0);

  const probe = new Image();
  probe.crossOrigin = 'anonymous';
  probe.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = probe.naturalWidth;
      canvas.height = probe.naturalHeight;
      const context = canvas.getContext('2d');
      context.drawImage(probe, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let firstColumn = canvas.width;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < firstColumn; x++) {
          if (data[(y * canvas.width + x) * 4 + 3] > 40) {
            firstColumn = x;
            break;
          }
        }
      }
      lyssLogoInsets.set(key, firstColumn >= canvas.width ? 0 : firstColumn / canvas.width);
      updateLyssAxis();
    } catch (error) {
      lyssLogoInsets.set(key, 0);
    }
  };
  probe.src = key;
}

// Quanto da caixa da imagem fica vazio à esquerda do desenho, em px já renderizados.
function lyssLogoInsetPx(image) {
  readLyssLogoInset(image);
  const box = image.getBoundingClientRect();
  const insetRatio = lyssLogoInsets.get(image.currentSrc || image.src) || 0;
  if (!box.width || !image.naturalWidth) return 0;

  let drawnWidth = box.width;
  let offset = 0;
  if (getComputedStyle(image).objectFit === 'contain') {
    drawnWidth = image.naturalWidth * Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
    offset = (box.width - drawnWidth) / 2;
  }
  return offset + insetRatio * drawnWidth;
}

function updateLyssAxis() {
  const root = document.documentElement;
  const logo = document.querySelector('#header-component .lyss-header-logo img');
  const icons = Array.from(document.querySelectorAll('#header-component .header__column--right svg'))
    .map((icon) => icon.getBoundingClientRect())
    .filter((box) => box.width > 0 && box.height > 0);
  const properties = ['--lyss-axis-left', '--lyss-axis-width', '--lyss-axis-w', '--lyss-axis-right-gap', '--lyss-footer-logo-inset'];

  if (!logo || !icons.length || !window.matchMedia('(min-width: 770px)').matches) {
    properties.forEach((property) => root.style.removeProperty(property));
    return;
  }

  const left = logo.getBoundingClientRect().left + lyssLogoInsetPx(logo);
  const right = Math.max(...icons.map((box) => box.right));
  root.style.setProperty('--lyss-axis-left', `${left.toFixed(2)}px`);
  root.style.setProperty('--lyss-axis-width', `${(right - left).toFixed(2)}px`);
  root.style.setProperty('--lyss-axis-w', (right - left).toFixed(2));
  // A largura útil do rodapé pode ser menor que a da janela (barra de rolagem), então mede o próprio rodapé.
  const pageRight = (document.querySelector('.lyss-footer') || document.body).getBoundingClientRect().right;
  root.style.setProperty('--lyss-axis-right-gap', `${Math.max(0, pageRight - right).toFixed(2)}px`);

  const footerLogo = document.querySelector('.lyss-footer__logo');
  if (footerLogo) root.style.setProperty('--lyss-footer-logo-inset', `${lyssLogoInsetPx(footerLogo).toFixed(2)}px`);
}

let lyssAxisFrame = 0;
function scheduleLyssAxis() {
  cancelAnimationFrame(lyssAxisFrame);
  lyssAxisFrame = requestAnimationFrame(updateLyssAxis);
}

updateLyssAxis();
window.addEventListener('resize', scheduleLyssAxis);
window.addEventListener('load', scheduleLyssAxis);
document.fonts?.ready.then(scheduleLyssAxis);
document.querySelectorAll('#header-component .lyss-header-logo img, .lyss-footer__logo').forEach((image) => {
  image.addEventListener('load', scheduleLyssAxis);
});
if ('ResizeObserver' in window) {
  const axisObserver = new ResizeObserver(scheduleLyssAxis);
  const headerRow = document.querySelector('#header-component .header__row--top');
  if (headerRow) axisObserver.observe(headerRow);
}
document.addEventListener('shopify:section:load', scheduleLyssAxis);
document.addEventListener('shopify:section:reorder', scheduleLyssAxis);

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
