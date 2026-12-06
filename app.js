const sections = Array.from(document.querySelectorAll('.deck-slide'));
const navLinks = Array.from(document.querySelectorAll('.primary-nav a[data-go]'));
const previousButton = document.querySelector('#previous-slide');
const nextButton = document.querySelector('#next-slide');
const slideCount = document.querySelector('#slide-count');
const slideLabel = document.querySelector('#slide-label');
const progressFill = document.querySelector('#progress-fill');
const dotsContainer = document.querySelector('#slide-dots');
let activeIndex = 0;

if (location.search || location.hash) {
  history.replaceState(null, '', location.pathname);
}

function renderControls() {
  const section = sections[activeIndex];
  if (!section) return;
  slideCount.textContent = String(activeIndex + 1).padStart(2, '0') + ' / ' + String(sections.length).padStart(2, '0');
  slideLabel.textContent = section.dataset.title || '';
  progressFill.style.width = (((activeIndex + 1) / sections.length) * 100) + '%';
  previousButton.disabled = activeIndex === 0;
  nextButton.disabled = activeIndex === sections.length - 1;
  dotsContainer.querySelectorAll('button').forEach((dot, index) => {
    dot.classList.toggle('is-current', index === activeIndex);
    dot.setAttribute('aria-current', index === activeIndex ? 'step' : 'false');
  });
  navLinks.forEach((link) => {
    const current = Number(link.dataset.go) === activeIndex;
    link.classList.toggle('is-current', current);
    if (current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function goToSection(index) {
  if (index < 0 || index >= sections.length) return;
  markCurrentSection(index);
  sections[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
}

sections.forEach((section, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'slide-dot';
  dot.setAttribute('aria-label', 'Go to section ' + (index + 1) + ': ' + (section.dataset.title || ''));
  dot.addEventListener('click', () => goToSection(index));
  dotsContainer.append(dot);
});

document.querySelectorAll('[data-go]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const section = sections[Number(link.dataset.go)];
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

previousButton.addEventListener('click', () => goToSection(activeIndex - 1));
nextButton.addEventListener('click', () => goToSection(activeIndex + 1));

function markCurrentSection(index) {
  if (index < 0 || index >= sections.length || index === activeIndex) return;
  activeIndex = index;
  renderControls();
}

let scrollFrame = 0;
function updateActiveFromScroll() {
  scrollFrame = 0;
  const headerBottom = document.querySelector('.deck-header')?.getBoundingClientRect().bottom || 0;
  const activeLine = Math.max(headerBottom + 32, window.innerHeight * 0.42);
  let currentIndex = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= activeLine) currentIndex = index;
  });
  markCurrentSection(currentIndex);
}

window.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(updateActiveFromScroll);
}, { passive: true });
window.addEventListener('resize', updateActiveFromScroll);
updateActiveFromScroll();
renderControls();
