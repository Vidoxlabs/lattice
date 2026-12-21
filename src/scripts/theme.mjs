const root = document.documentElement;
// The header carries one theme switch on wide screens and the menu sheet
// carries another on phones; both read and set the same state.
const themeToggles = [...document.querySelectorAll('[data-theme-toggle]')];
const motionToggle = document.querySelector('[data-motion-toggle]');
const motionLabel = document.querySelector('[data-motion-label]');

// The header's switch is an icon whose glyph follows the theme through CSS,
// so only its name and tooltip change; the menu sheet's switch is a word.
function applyTheme(theme) {
  root.dataset.theme = theme;
  const label = `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`;
  for (const toggle of themeToggles) {
    toggle.setAttribute('aria-pressed', String(theme === 'light'));
    toggle.setAttribute('aria-label', label);
    if (toggle.getAttribute('data-theme-toggle') === 'icon') toggle.setAttribute('title', label);
    else toggle.textContent = theme === 'light' ? 'Dark theme' : 'Light theme';
  }
}

const saved = localStorage.getItem('lattice-theme');
applyTheme(saved === 'light' || saved === 'dark' ? saved : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
for (const toggle of themeToggles) {
  toggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('lattice-theme', theme);
    applyTheme(theme);
  });
}

function applyMotion(paused) {
  root.dataset.motion = paused ? 'paused' : 'running';
  motionToggle?.setAttribute('aria-pressed', String(paused));
  if (motionLabel) motionLabel.textContent = paused ? 'Resume background motion' : 'Pause background motion';
}

applyMotion(matchMedia('(prefers-reduced-motion: reduce)').matches || sessionStorage.getItem('lattice-motion') === 'paused');
motionToggle?.addEventListener('click', () => {
  const paused = root.dataset.motion !== 'paused';
  sessionStorage.setItem('lattice-motion', paused ? 'paused' : 'running');
  applyMotion(paused);
});

const menu = document.querySelector('[data-menu-toggle]');
const sheet = document.querySelector('#site-nav-sheet');
const close = document.querySelector('[data-menu-close]');
const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function setMenu(open) {
  if (!(sheet instanceof HTMLElement)) return;
  sheet.hidden = !open;
  root.dataset.navigation = open ? 'open' : 'closed';
  menu?.setAttribute('aria-expanded', String(open));
  if (open && close instanceof HTMLElement) close.focus();
  else if (menu instanceof HTMLElement) menu.focus();
}

menu?.addEventListener('click', () => setMenu(sheet instanceof HTMLElement && sheet.hidden));
close?.addEventListener('click', () => setMenu(false));
sheet?.addEventListener('click', event => {
  if (event.target === sheet || (event.target instanceof Element && event.target.closest('a'))) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (!(sheet instanceof HTMLElement) || sheet.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    setMenu(false);
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = [...sheet.querySelectorAll(focusableSelector)].filter(element => element instanceof HTMLElement && element.offsetParent !== null);
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    if (last instanceof HTMLElement) last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    if (first instanceof HTMLElement) first.focus();
  }
});
