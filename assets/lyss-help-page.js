const slugifyHeading = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const setHeadingId = (heading, index) => {
  if (heading.id) return heading.id;

  const base = `ajuda-${slugifyHeading(heading.textContent.trim()) || index + 1}`;
  let id = base;
  let suffix = 2;

  while (document.getElementById(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }

  heading.id = id;
  return id;
};

const enhanceHelpPage = (page) => {
  const content = page.querySelector('.page-content rte-formatter');
  if (!content) return;

  content.querySelector('.lyss-help__topics')?.remove();

  const categories = [...content.querySelectorAll('h2')];
  if (categories.length) {
    const navigation = document.createElement('nav');
    navigation.className = 'lyss-help__topics';
    navigation.setAttribute('aria-label', 'Tópicos da Central de Ajuda');

    categories.forEach((heading, index) => {
      const link = document.createElement('a');
      link.href = `#${setHeadingId(heading, index)}`;
      link.textContent = heading.textContent.trim();
      navigation.append(link);
    });

    categories[0].before(navigation);
  }

  const questions = [...content.querySelectorAll('h3')].filter(
    (heading) => heading.textContent.trim().endsWith('?') && !heading.closest('details')
  );

  questions.forEach((question) => {
    const item = document.createElement('details');
    item.className = 'lyss-help-faq';

    const summary = document.createElement('summary');
    const label = document.createElement('span');
    label.textContent = question.textContent.trim();
    summary.append(label);

    const answer = document.createElement('div');
    answer.className = 'lyss-help-faq__answer';

    let sibling = question.nextSibling;
    while (sibling && !(sibling.nodeType === 1 && sibling.matches('h2, h3'))) {
      const next = sibling.nextSibling;
      answer.append(sibling);
      sibling = next;
    }

    item.append(summary, answer);
    question.replaceWith(item);
  });
};

const initializeHelpPages = () => {
  document.querySelectorAll('.lyss-help-page').forEach(enhanceHelpPage);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeHelpPages, { once: true });
} else {
  initializeHelpPages();
}

document.addEventListener('shopify:section:load', initializeHelpPages);
