const sections = Array.from(document.querySelectorAll('.deck-slide'));
const navLinks = Array.from(document.querySelectorAll('.primary-nav a[data-go]'));

if (location.search || location.hash) {
  history.replaceState(null, '', location.pathname);
}

document.querySelectorAll('[data-go]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const index = Number(link.dataset.go);
    const section = sections[index];
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

function markCurrentSection(index) {
  navLinks.forEach((link) => {
    const current = Number(link.dataset.go) === index;
    link.classList.toggle('is-current', current);
    if (current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) markCurrentSection(sections.indexOf(visible.target));
  }, { rootMargin: '-22% 0px -58% 0px', threshold: [0, 0.15, 0.4, 0.7] });
  sections.forEach((section) => observer.observe(section));
}
