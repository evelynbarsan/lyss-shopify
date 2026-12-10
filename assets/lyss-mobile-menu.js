document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  const toggle = event.target.closest('.lyss-mobile-nav__toggle');
  if (toggle) {
    const dialog = toggle.parentElement?.querySelector('.lyss-mobile-nav__panel');
    if (dialog && !dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('lyss-mobile-menu-open');
    }
    return;
  }

  const dialog = event.target.closest('.lyss-mobile-nav__panel');
  if (!dialog) return;

  if (event.target.closest('.lyss-mobile-nav__close, a')) {
    dialog.close();
  } else if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  }
});

document.addEventListener('close', (event) => {
  if (event.target instanceof HTMLDialogElement && event.target.matches('.lyss-mobile-nav__panel')
    && !document.querySelector('.lyss-mobile-nav__panel[open]')) {
    document.documentElement.classList.remove('lyss-mobile-menu-open');
  }
}, true);

window.matchMedia('(min-width: 770px)').addEventListener('change', (event) => {
  if (event.matches) document.querySelector('.lyss-mobile-nav__panel[open]')?.close();
});
