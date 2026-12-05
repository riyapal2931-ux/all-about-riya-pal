const slides = Array.from(document.querySelectorAll('.deck-slide'));
const previousButton = document.querySelector('#previous-slide');
const nextButton = document.querySelector('#next-slide');
const slideCount = document.querySelector('#slide-count');
const slideLabel = document.querySelector('#slide-label');
const progressFill = document.querySelector('#progress-fill');
const dotsContainer = document.querySelector('#slide-dots');
let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));

function renderControls() {
  const slide = slides[activeIndex];
  if (!slide) return;
  const total = slides.length;
  slideCount.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  slideLabel.textContent = slide.dataset.title || '';
  slideLabel.setAttribute('aria-label', `Current slide: ${slide.dataset.title || ''}`);
  progressFill.style.width = `${((activeIndex + 1) / total) * 100}%`;
  previousButton.disabled = activeIndex === 0;
  nextButton.disabled = activeIndex === total - 1;
  dotsContainer.querySelectorAll('button').forEach((dot, index) => {
    dot.classList.toggle('is-current', index === activeIndex);
    dot.setAttribute('aria-current', index === activeIndex ? 'step' : 'false');
  });
}

function goToSlide(nextIndex, direction = 1, updateHash = true) {
  if (nextIndex < 0 || nextIndex >= slides.length || nextIndex === activeIndex) return;
  const oldSlide = slides[activeIndex];
  const nextSlide = slides[nextIndex];
  oldSlide.classList.remove('is-active');
  oldSlide.classList.toggle('exit-back', direction < 0);
  oldSlide.setAttribute('aria-hidden', 'true');
  oldSlide.inert = true;
  nextSlide.classList.remove('exit-back');
  nextSlide.classList.add('is-active');
  nextSlide.setAttribute('aria-hidden', 'false');
  nextSlide.inert = false;
  activeIndex = nextIndex;
  renderControls();
  if (updateHash) history.replaceState(null, '', `#slide-${activeIndex + 1}`);
}

slides.forEach((slide, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'slide-dot';
  dot.setAttribute('aria-label', `Go to slide ${index + 1}: ${slide.dataset.title || ''}`);
  dot.addEventListener('click', () => goToSlide(index, index < activeIndex ? -1 : 1));
  dotsContainer.append(dot);
});

previousButton.addEventListener('click', () => goToSlide(activeIndex - 1, -1));
nextButton.addEventListener('click', () => goToSlide(activeIndex + 1, 1));
document.querySelectorAll('[data-go]').forEach((link) => link.addEventListener('click', (event) => {
  event.preventDefault();
  goToSlide(Number(link.dataset.go), 1);
}));

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (event.key === 'ArrowRight' || event.key === 'PageDown') {
    event.preventDefault();
    goToSlide(activeIndex + 1, 1);
  } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
    event.preventDefault();
    goToSlide(activeIndex - 1, -1);
  }
});

let touchStartX = 0;
let touchStartY = 0;
document.querySelector('#deck').addEventListener('touchstart', (event) => {
  if (event.target.closest('a, button, input, label')) return;
  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;
}, { passive: true });
document.querySelector('#deck').addEventListener('touchend', (event) => {
  if (!touchStartX) return;
  const deltaX = event.changedTouches[0].clientX - touchStartX;
  const deltaY = event.changedTouches[0].clientY - touchStartY;
  touchStartX = 0;
  if (Math.abs(deltaX) < 65 || Math.abs(deltaX) < Math.abs(deltaY) * 1.3) return;
  goToSlide(activeIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
}, { passive: true });

const initialSlide = Number(location.hash.match(/^#slide-(\d+)$/)?.[1]);
slides.forEach((slide, index) => {
  const active = index === (Number.isInteger(initialSlide) && initialSlide > 0 && initialSlide <= slides.length ? initialSlide - 1 : 0);
  slide.classList.toggle('is-active', active);
  slide.classList.remove('exit-back');
  slide.setAttribute('aria-hidden', String(!active));
  slide.inert = !active;
});
activeIndex = slides.findIndex((slide) => slide.classList.contains('is-active'));
renderControls();

const portraitSvg = document.querySelector('#riya-character');
const eyePupils = Array.from(document.querySelectorAll('.eye-pupil'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (portraitSvg && eyePupils.length && !reduceMotion) {
  function resetEyes() {
    eyePupils.forEach((pupil) => pupil.setAttribute('transform', 'translate(0 0)'));
  }

  function followPointer(event) {
    if (event.pointerType === 'touch') return;
    const matrix = portraitSvg.getScreenCTM();
    if (!matrix) return;
    const pointer = portraitSvg.createSVGPoint();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const point = pointer.matrixTransform(matrix.inverse());

    eyePupils.forEach((pupil) => {
      const dx = point.x - Number(pupil.dataset.eyeX);
      const dy = point.y - Number(pupil.dataset.eyeY);
      const distance = Math.hypot(dx, dy) || 1;
      const travel = Math.min(7.5, distance * 0.16);
      const x = (dx / distance * travel).toFixed(2);
      const y = (dy / distance * travel * 0.6).toFixed(2);
      pupil.setAttribute('transform', `translate(${x} ${y})`);
    });
  }

  window.addEventListener('pointermove', followPointer, { passive: true });
  window.addEventListener('blur', resetEyes);
  document.documentElement.addEventListener('pointerleave', resetEyes);
}

