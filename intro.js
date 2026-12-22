/*
 * Unmask — intro animation.
 * A scam message is scanned, its warning signs light up, and it splits open to
 * reveal the logo, which then glides into its place on the page.
 *
 * Loaded at the very top of <body> so the page never flashes before the intro.
 * Everything is created here, so without JavaScript there is simply no intro.
 */
(function () {
  'use strict';

  // ✏️ Settings
  const ONCE_PER_TAB = false; // true = play only the first time in each browser tab
  const REVEAL_ENDS = 4300;   // ms before the logo moves into place (matches intro.css)
  const MOVE_TIME = 650;      // ms the logo takes to reach its place

  const root = document.documentElement;
  // Respect visitors who have turned animations off in their system settings.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (ONCE_PER_TAB) {
    try {
      if (sessionStorage.getItem('unmask-intro')) return;
      sessionStorage.setItem('unmask-intro', '1');
    } catch (e) { /* storage blocked: just play it */ }
  }

  // ✏️ The fictional scam message. The link uses the reserved ".example" ending.
  const message = `
    <p class="intro-from">Unknown sender</p>
    <p class="intro-line">Your account will be</p>
    <p class="intro-line"><mark>blocked today.</mark><span>Pressure</span></p>
    <p class="intro-line"><mark>Share your OTP</mark><span>Asks for a secret</span></p>
    <p class="intro-line"><mark>kyc-verify.example</mark><span>Odd link</span></p>
    <i class="intro-beam"></i>`;

  const intro = document.createElement('div');
  intro.className = 'intro';
  intro.innerHTML = `
    <div class="intro-stage" aria-hidden="true">
      <div class="intro-logo">
        <img class="intro-shield" src="logo.png" alt="">
        <img class="intro-words" src="logo.png" alt="">
      </div>
      <div class="intro-card intro-left">${message}</div>
      <div class="intro-card intro-right">${message}</div>
    </div>
    <button type="button" class="intro-skip">Skip intro</button>`;
  root.classList.add('intro-on');
  document.body.prepend(intro);

  const logo = intro.querySelector('.intro-logo');
  const behind = () => document.querySelectorAll('.shell, a.skip, .chat');
  let timer = 0, state = 'playing';

  // While the intro covers the page, keep keyboard focus out of what is behind it.
  document.addEventListener('DOMContentLoaded', () => {
    if (state === 'playing') behind().forEach(el => { el.inert = true; });
  });

  function showPage() {
    root.classList.remove('intro-on');
    behind().forEach(el => { el.inert = false; });
    document.removeEventListener('keydown', onKey);
  }

  function remove() {
    clearTimeout(timer);
    state = 'done';
    root.classList.remove('intro-landing');
    intro.remove();
  }

  /** Normal ending: move the intro logo exactly onto the page logo. */
  function land() {
    if (state !== 'playing') return;
    const target = document.querySelector('.logo-full');
    if (!target) { timer = setTimeout(land, 100); return; } // page still loading
    state = 'landing';
    root.classList.add('intro-landing');
    showPage();
    const from = logo.getBoundingClientRect(), to = target.getBoundingClientRect();
    logo.style.transition = `transform ${MOVE_TIME}ms cubic-bezier(.65, 0, .2, 1)`;
    logo.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
    timer = setTimeout(remove, MOVE_TIME + 30);
  }

  /** Skip: show the page straight away. */
  function skip() {
    if (state !== 'playing') return;
    clearTimeout(timer);
    showPage();
    remove();
  }
  function onKey(e) { if (e.key === 'Escape') skip(); }

  intro.querySelector('.intro-skip').addEventListener('click', skip);
  document.addEventListener('keydown', onKey);

  // Start once the logo is ready, or after 1.5 s on a slow connection.
  let started = false;
  function start() {
    if (started || state !== 'playing') return;
    started = true;
    intro.classList.add('play');
    timer = setTimeout(land, REVEAL_ENDS);
  }
  logo.querySelector('img').decode().then(start, start);
  setTimeout(start, 1500);
})();
