const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
const navigationHeader = document.querySelector('.site-header');
const navigationBackdrop = document.querySelector('.nav-backdrop');
const compactNavigation = window.matchMedia('(max-width: 1000px)');
function toggleMenu(open, restoreFocus = false) {
  links.classList.toggle('open', open);
  navigationHeader.classList.toggle('is-nav-open', open);
  document.documentElement.classList.toggle('nav-overlay-open', open);
  links.inert = compactNavigation.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menu.textContent = open ? '×' : '☰';
  if (open) {
    requestAnimationFrame(() => (links.querySelector('[aria-current="location"]') || links.querySelector('a'))?.focus());
  } else if (restoreFocus) {
    menu.focus();
  }
}
toggleMenu(false);
compactNavigation.addEventListener('change', () => toggleMenu(false));
menu.addEventListener('click', () => {
  const opening = menu.getAttribute('aria-expanded') !== 'true';
  toggleMenu(opening, !opening);
});
navigationBackdrop.addEventListener('click', () => toggleMenu(false, true));
links.addEventListener('click', event => {
  if (!compactNavigation.matches) return;
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  toggleMenu(false);
  const section = document.getElementById(link.hash.slice(1));
  if (section) {
    section.tabIndex = -1;
    requestAnimationFrame(() => section.focus({preventScroll:true}));
  }
});
document.addEventListener('keydown', event => {
  if (menu.getAttribute('aria-expanded') !== 'true') return;
  if (event.key === 'Escape') {
    event.preventDefault();
    toggleMenu(false, true);
  } else if (event.key === 'Tab') {
    const controls = [menu, ...links.querySelectorAll('a')];
    const index = controls.indexOf(document.activeElement);
    if (event.shiftKey && index <= 0) {
      event.preventDefault();
      controls[controls.length - 1].focus();
    } else if (!event.shiftKey && (index === controls.length - 1 || index < 0)) {
      event.preventDefault();
      controls[0].focus();
    }
  }
});

const role = document.querySelector('#role');
const roles = ['UI/UX', 'Backend', 'FrontEnd', 'Database'];
let current = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let timer;
function updateRotation() {
  clearInterval(timer);
  if (!reducedMotion.matches) {
    timer = setInterval(() => {
      current = (current + 1) % roles.length;
      role.textContent = roles[current];
    }, 2000);
  }
}
updateRotation();
reducedMotion.addEventListener('change', updateRotation);

/* Size the lace after layout, including changes from loaded fonts and images. */
const card = document.querySelector('.id-card');
const stage = document.querySelector('.card-stage');
const hanging = document.querySelector('.hanging');
const hero = document.querySelector('.hero');
function documentTop(target) {
  let top = 0;
  for (let element = target; element; element = element.offsetParent) {
    top += element.offsetTop;
  }
  return top;
}
function sizeLace() {
  const top = documentTop(hanging);
  const origin = window.matchMedia('(max-width: 760px)').matches
    ? documentTop(stage) + 8 : documentTop(hero);
  const distance = Math.max(80, top - origin);
  hanging.style.setProperty('--strap-length', (distance / Math.cos(12 * Math.PI / 180) + 12) + 'px');
  hanging.style.setProperty('--drop-distance', -(distance + card.offsetHeight) + 'px');
}
let laceFrame = 0;
function scheduleLaceSize() {
  if (laceFrame) return;
  laceFrame = requestAnimationFrame(() => { laceFrame = 0; sizeLace(); });
}
sizeLace();
window.addEventListener('resize', scheduleLaceSize);
window.addEventListener('load', scheduleLaceSize, {once:true});
document.fonts?.ready.then(scheduleLaceSize);
if ('ResizeObserver' in window) {
  const laceObserver = new ResizeObserver(scheduleLaceSize);
  laceObserver.observe(stage);
  laceObserver.observe(card);
}
hanging.addEventListener('animationend', e => { if (e.animationName === 'dropIn') hanging.classList.remove('intro-drop'); });
const certificateExamples = {
  cssnc2: {
    title:'Computer Systems Servicing NC II',
    description:'TESDA’s Computer Systems Servicing NC II recognizes skills in installing and configuring computer systems, setting up computer networks and servers, and maintaining and repairing computer systems and networks.',
    provider:'Technical Education and Skills Development Authority (TESDA)',
    date:'January 9, 2026', validUntil:'January 8, 2031',
    image:'ImportantFile/certificates/tesda-computer-systems-servicing-ncii.svg'
  },
  completion: {
    title:'Computer Literacy Program',
    description:'This certificate recognizes completion of the 28-hour Computer Literacy Program, covering Windows, Microsoft Office, printing, design, animation and basic PC troubleshooting.',
    provider:'C.A.B. Industrial Technical Institute Inc. and Ralmex Opportunity Skills Development Services',
    date:'June 9, 2024',
    image:'ImportantFile/certificates/computer-literacy-completion.svg'
  },
  excellence: {
    title:'Basic Computer Literacy Excellence',
    description:'This Certificate of Excellence recognizes a top student in the Basic Computer Literacy 2024 batch at CITI Training Center.',
    provider:'C.A.B. Industrial Technical Institute Inc. and Ralmex Opportunity Skills Development Services',
    date:'June 9, 2024',
    image:'ImportantFile/certificates/basic-computer-literacy-excellence.svg'
  },
  bestpresenter: {
    title:'HUBOG 2026 Best Presenter',
    description:'This award recognizes exceptional presentation, creativity and dedication during HUBOG 2026 at the University of Camarines Norte.',
    provider:'HUBOG 2026, University of Camarines Norte',
    date:'November 13, 2026',
    image:'ImportantFile/certificates/hubog-2026-best-presenter-transparent.png'
  }
};
let certificateVisible = false;
let certificateTypingFrame = 0;
let certificateTypingNodes = [];
function stopCertificateTyping() {
  if (certificateTypingFrame) cancelAnimationFrame(certificateTypingFrame);
  certificateTypingFrame = 0;
  for (const {element, text} of certificateTypingNodes) element.textContent = text;
  certificateTypingNodes = [];
}
function typeCertificateText() {
  stopCertificateTyping();
  if (!certificateVisible || reducedMotion.matches) return;
  const elements = ['#certificate-title', '#certificate-definition', '#certificate-date', '#certificate-valid-until']
    .map(selector => document.querySelector(selector))
    .filter(element => element && !element.closest('[hidden]') && element.textContent.trim());
  certificateTypingNodes = elements.map(element => {
    const text = element.textContent;
    const characters = Array.from(text);
    const accessible = document.createElement('span');
    accessible.className = 'typewriter-accessible';
    accessible.textContent = text;
    const reserve = document.createElement('span');
    reserve.className = 'typewriter-reserve';
    reserve.setAttribute('aria-hidden', 'true');
    reserve.textContent = text;
    const visible = document.createElement('span');
    visible.className = 'typewriter-text';
    visible.setAttribute('aria-hidden', 'true');
    element.replaceChildren(accessible, reserve, visible);
    return {element, text, characters, visible};
  });
  let started = null;
  function frame(now) {
    if (started === null) started = now;
    let count = Math.floor((now - started) / 15);
    let complete = true;
    for (const node of certificateTypingNodes) {
      const shown = Math.max(0, Math.min(count, node.characters.length));
      node.visible.textContent = node.characters.slice(0, shown).join('');
      node.visible.classList.toggle('is-typing', count >= 0 && count < node.characters.length);
      if (count < node.characters.length) complete = false;
      count -= node.characters.length + 8;
    }
    if (complete) stopCertificateTyping();
    else certificateTypingFrame = requestAnimationFrame(frame);
  }
  certificateTypingFrame = requestAnimationFrame(frame);
}
function selectCertificate(key) {
  const item = certificateExamples[key];
  if (!item) return;
  stopCertificateTyping();
  document.querySelectorAll('[data-certificate]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.certificate === key));
  });
  document.querySelector('#certificate-title').textContent = item.title;
  document.querySelector('#certificate-definition').textContent = item.description;
  document.querySelector('#certificate-date').textContent = item.date || 'Not provided';
  const validity = document.querySelector('#certificate-validity');
  validity.hidden = !item.validUntil;
  document.querySelector('#certificate-valid-until').textContent = item.validUntil || '';
  if (certificateVisible) document.querySelector('#certificate-announcement').textContent = item.title + ' selected';
  const photo = document.querySelector('#certificate-photo');
  photo.src = item.image;
  photo.alt = item.title + ' certificate';
  const selected = document.querySelector('[data-certificate="' + key + '"]');
  const viewport = document.querySelector('.certificate-thumbnails');
  if (selected && viewport) {
    const frame = viewport.getBoundingClientRect();
    const button = selected.getBoundingClientRect();
    const vertical = getComputedStyle(viewport).flexDirection === 'column';
    const outside = vertical
      ? button.top < frame.top || button.bottom > frame.bottom
      : button.left < frame.left || button.right > frame.right;
    if (outside) {
      viewport.scrollTo({
        ...(vertical
          ? {top:viewport.scrollTop + button.top - frame.top - (frame.height - button.height) / 2}
          : {left:viewport.scrollLeft + button.left - frame.left - (frame.width - button.width) / 2}),
        behavior:reducedMotion.matches ? 'auto' : 'smooth'
      });
    }
  }
  typeCertificateText();
}
document.querySelectorAll('[data-certificate]').forEach(button => {
  button.addEventListener('click', () => selectCertificate(button.dataset.certificate));
});
selectCertificate('cssnc2');
const certificateSection = document.querySelector('#certificates');
if ('IntersectionObserver' in window) {
  const certificateObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && !certificateVisible) {
        certificateVisible = true;
        typeCertificateText();
      } else if (!entry.isIntersecting && certificateVisible) {
        certificateVisible = false;
        stopCertificateTyping();
      }
    }
  }, {threshold:0.01});
  certificateObserver.observe(certificateSection);
} else {
  certificateVisible = true;
  typeCertificateText();
}
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) stopCertificateTyping();
});

/* Tilt the displayed certificate toward the pointer on hover. */
const certificatePreview = document.querySelector('.certificate-preview');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
let tiltFrame = 0, tiltPoint = null;
function resetCertificateTilt() {
  if (tiltFrame) cancelAnimationFrame(tiltFrame);
  tiltFrame = 0;
  tiltPoint = null;
  certificatePreview.classList.remove('is-tilting');
  certificatePreview.style.removeProperty('--tilt-x');
  certificatePreview.style.removeProperty('--tilt-y');
  certificatePreview.style.removeProperty('--shadow-x');
}
certificatePreview.addEventListener('pointermove', event => {
  if (!canHover.matches || reducedMotion.matches || event.pointerType === 'touch' ||
      document.querySelector('#certificate-photo').hidden) return;
  tiltPoint = {x:event.clientX, y:event.clientY};
  if (tiltFrame) return;
  tiltFrame = requestAnimationFrame(() => {
    tiltFrame = 0;
    if (!tiltPoint) return;
    const rect = certificatePreview.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(-1, Math.min(1, (tiltPoint.x - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (tiltPoint.y - rect.top) / rect.height * 2 - 1));
    certificatePreview.style.setProperty('--tilt-x', (-y * 10) + 'deg');
    certificatePreview.style.setProperty('--tilt-y', (x * 12) + 'deg');
    certificatePreview.style.setProperty('--shadow-x', (-x * 12) + 'px');
    certificatePreview.classList.add('is-tilting');
  });
});
certificatePreview.addEventListener('pointerleave', resetCertificateTilt);
certificatePreview.addEventListener('pointercancel', resetCertificateTilt);
reducedMotion.addEventListener('change', resetCertificateTilt);
canHover.addEventListener('change', resetCertificateTilt);


/* Seamless gallery adapted from the supplied CodePen loop.
   Sources: https://codepen.io/tommyho and https://codepen.io/GreenSock/pen/qBqEZKg
   Position is scrubbed smoothly without pinning or hijacking page scrolling. */
const designCarousel = document.querySelector('.design-carousel');
if (designCarousel) {
  const track = designCarousel.querySelector('.design-carousel-track');
  const sources = [...track.querySelectorAll('.gallery-card')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const spacing = 0.1;
  const snap = snapToStep(spacing);
  const slots = new Map();
  let position = 0, target = 0, frame = 0, drag = null, suppressClick = false;
  let wheelTimer, lastFrameTime = 0;
  function snapToStep(step) { return value => Math.round(value / step) * step; }
  function sourceIndex(index) { return ((index % sources.length) + sources.length) % sources.length; }
  function renderLoop() {
    const middle = Math.round(position);
    const keep = new Set();
    for (let index = middle - 3; index <= middle + 3; index++) {
      keep.add(index);
      let card = slots.get(index);
      if (!card) {
        card = sources[sourceIndex(index)].cloneNode(true);
        card.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        card.querySelectorAll('img').forEach(image => { image.draggable = false; });
        slots.set(index,card);
        track.append(card);
      }
      const distance = index - position;
      const magnitude = Math.abs(distance);
      const scale = Math.max(.56,1 - magnitude * .22);
      const opacity = magnitude > 2.4 ? 0 : Math.max(.16,1 - magnitude * .28);
      card.style.transform = 'translate(-50%,-50%) translateX(' + (distance * 54) +
        '%) scale(' + scale + ')';
      card.style.opacity = String(opacity);
      card.style.visibility = opacity ? 'visible' : 'hidden';
      card.style.zIndex = String(100 - Math.round(magnitude * 20));
      const link = card.querySelector('a');
      link.tabIndex = index === middle ? 0 : -1;
      card.setAttribute('aria-hidden',String(index !== middle));
      card.dataset.loopIndex = String(index);
      card.classList.toggle('loop-current',index === middle);
    }
    for (const [index,card] of slots) {
      if (!keep.has(index)) { card.remove(); slots.delete(index); }
    }

  }
  function tick(time) {
    frame = 0;
    const elapsed = lastFrameTime ? Math.min(50, time - lastFrameTime) : 16;
    lastFrameTime = time;
    const easing = reduced.matches ? 1 : 1 - Math.exp(-elapsed / 140);
    position += (target - position) * easing;
    if (Math.abs(target-position) < .002) position = target;
    renderLoop();
    if (position !== target) frame = requestAnimationFrame(tick);
    else lastFrameTime = 0;
  }
  function animateTo(value) {
    target = value;
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function stepBy(amount) { animateTo(Math.round(target) + amount); }
  if (sources.length === 1) {
    designCarousel.classList.add('is-single');
  }
  if (sources.length > 1) {
    track.replaceChildren();
    track.tabIndex = 0;
    track.setAttribute('aria-label','Graphic designs. Use arrow keys or drag to browse.');
    designCarousel.classList.add('is-ready','is-looping');
    renderLoop();
    track.addEventListener('click', event => {
      const card = event.target.closest('.gallery-card');
      if (!card) return;
      const index = Number(card.dataset.loopIndex);
      if (suppressClick || index !== Math.round(position)) {
        event.preventDefault();
        if (!suppressClick) animateTo(index);
      }
    });
    track.addEventListener('dragstart', event => event.preventDefault());
    track.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      track.focus({preventScroll:true});
      drag = {id:event.pointerId,x:event.clientX,base:position,moved:false};
    });
    window.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 7) {
        drag.moved = true;
        track.setPointerCapture(event.pointerId);
        designCarousel.classList.add('is-loop-dragging');
      }
      if (drag.moved) {
        event.preventDefault();
        const unit = Math.max(100,track.clientWidth * .32);
        position = target = drag.base - dx / unit;
        renderLoop();
      }
    },{passive:false});
    function endDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      designCarousel.classList.remove('is-loop-dragging');
      if (moved) {
        suppressClick = true;
        animateTo(snap(Math.round(position) * spacing) / spacing);
        setTimeout(() => { suppressClick = false; },120);
      }
    }
    window.addEventListener('pointerup',endDrag);
    window.addEventListener('pointercancel',endDrag);
    track.addEventListener('keydown', event => {
      if (['ArrowRight','ArrowDown','PageDown'].includes(event.key)) {
        event.preventDefault(); stepBy(1);
      } else if (['ArrowLeft','ArrowUp','PageUp'].includes(event.key)) {
        event.preventDefault(); stepBy(-1);
      }
    });
    track.addEventListener('wheel', event => {
      // Vertical wheel scrolling controls the loop once the gallery has focus.
      if (!track.contains(document.activeElement) && !event.shiftKey && Math.abs(event.deltaY) >= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1;
      animateTo(target + Math.max(-.7,Math.min(.7,delta * multiplier / 260)));
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => animateTo(Math.round(target)),140);
    },{passive:false});
  }
}


const certificateViewport = document.querySelector('.certificate-thumbnails');
const certificateButtons = [...document.querySelectorAll('[data-certificate]')];
if (certificateViewport && certificateButtons.length) {
  let certificateIndex = 0;
  function moveCertificate(direction) {
    certificateIndex = (certificateIndex + direction + certificateButtons.length) % certificateButtons.length;
    const button = certificateButtons[certificateIndex];
    selectCertificate(button.dataset.certificate);
  }
  certificateButtons.forEach((button,index) => button.addEventListener('click', () => { certificateIndex = index; }));
  document.querySelector('#certificate-previous').onclick = () => moveCertificate(-1);
  document.querySelector('#certificate-next').onclick = () => moveCertificate(1);
}

const timelineCards = document.querySelectorAll('.technology-timeline .template-card');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const timelineObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        timelineObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -24px 0px' });
  timelineCards.forEach(card => {
    card.classList.add('reveal-on-scroll');
    timelineObserver.observe(card);
  });
}
/* Track the section currently in view for the top navigation. */
const sectionLinks = [...document.querySelectorAll('#links a[href^="#"]')];
const navigationSections = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
let currentLink;

// Move one highlight between links, then return it to the current section.
function positionNavIndicator() {
  if (compactNavigation.matches) {
    links.classList.remove('has-indicator');
    return;
  }
  const target = links.querySelector('a:focus-visible') || links.querySelector('a:hover') || currentLink;
  if (!target) return;
  const bounds = target.getBoundingClientRect();
  const bar = links.getBoundingClientRect();
  links.style.setProperty('--indicator-x', (bounds.left - bar.left) + 'px');
  links.style.setProperty('--indicator-y', (bounds.top - bar.top) + 'px');
  links.style.setProperty('--indicator-width', bounds.width + 'px');
  links.style.setProperty('--indicator-height', bounds.height + 'px');
  links.classList.add('has-indicator');
}
links.addEventListener('pointerover', positionNavIndicator);
links.addEventListener('pointerleave', positionNavIndicator);
links.addEventListener('focusin', positionNavIndicator);
links.addEventListener('focusout', () => requestAnimationFrame(positionNavIndicator));
compactNavigation.addEventListener('change', positionNavIndicator);
document.fonts?.ready.then(positionNavIndicator);
if ('ResizeObserver' in window) new ResizeObserver(positionNavIndicator).observe(links);
else window.addEventListener('resize', positionNavIndicator);

let navigationFrame = 0;
function updateCurrentSection() {
  navigationFrame = 0;
  const headerHeight = navigationHeader.offsetHeight;
  const marker = headerHeight + Math.min(100, window.innerHeight * .15);
  let currentSection = 0;
  navigationSections.forEach((section, index) => {
    if (section && section.getBoundingClientRect().top <= marker) currentSection = index;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    currentSection = sectionLinks.length - 1;
  }
  if (currentLink === sectionLinks[currentSection]) return;
  currentLink?.removeAttribute('aria-current');
  currentLink = sectionLinks[currentSection];
  currentLink.setAttribute('aria-current', 'location');
  positionNavIndicator();
}
function scheduleNavigationUpdate() {
  if (!navigationFrame) navigationFrame = requestAnimationFrame(updateCurrentSection);
}
window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate);
updateCurrentSection();
/* Section transitions use a different entrance for each type of content. */
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const motionGroups = [
    ['.content-section > h2', 'wipe'],
    ['.certificate-explorer', 'slide'],
    ['.design-carousel', 'zoom'],
    ['.academics-grid .template-card', 'rise'],
    ['.personal-calendar-layout', 'focus']
  ];
  const entranceTargets = new WeakMap();
  const entranceObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        (entranceTargets.get(entry.target) || entry.target).classList.add('motion-visible');
        entranceObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -20px 0px' });
  motionGroups.forEach(([selector, effect]) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.dataset.motion = effect;
      element.style.setProperty('--motion-delay', Math.min(index, 4) * 90 + 'ms');
      element.classList.add('motion-ready');
      const observationTarget = effect === 'wipe' ? element.parentElement : element;
      entranceTargets.set(observationTarget, element);
      entranceObserver.observe(observationTarget);
    });
  });

  /* Reveal visible projects in sequence, including when scrolling on mobile. */
  let nextProjectStart = 0;
  const projectObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting);
    const now = performance.now();
    visible.forEach(entry => {
      const delay = Math.min(540, Math.max(0, nextProjectStart - now));
      entry.target.style.setProperty('--motion-delay', delay + 'ms');
      entry.target.classList.add('motion-visible');
      nextProjectStart = now + delay + 180;
      projectObserver.unobserve(entry.target);
    });
  }, {threshold:0.12, rootMargin:'0px 0px -24px 0px'});
  document.querySelectorAll('#projects .project-item').forEach(item => {
    item.dataset.motion = 'rise';
    item.classList.add('motion-ready');
    projectObserver.observe(item);
  });
}
/* Account for the header growing when text is enlarged. */
const pageHeader = document.querySelector('.site-header');
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', pageHeader.offsetHeight + 'px');
}
updateHeaderHeight();
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(pageHeader);
else window.addEventListener('resize', updateHeaderHeight);

/* The comic is a single gallery entry with a separate page viewer. */
const comicReader = document.querySelector('#comic-reader');
if (comicReader && typeof comicReader.showModal === 'function') {
  const comicPage = document.querySelector('#comic-page');
  const comicCount = document.querySelector('#comic-count');
  const comicPrev = document.querySelector('#comic-prev');
  const comicNext = document.querySelector('#comic-next');
  const comicPages = [1, 2, 3, 4].map(n => 'ImportantFile/graphic-design/uts-comic-' + n + '.png');
  let comicIndex = 0;
  let comicTrigger = null;
  function showComicPage(index) {
    comicIndex = Math.max(0, Math.min(comicPages.length - 1, index));
    comicPage.src = comicPages[comicIndex];
    comicPage.alt = 'UTS comic, page ' + (comicIndex + 1);
    comicCount.textContent = 'Page ' + (comicIndex + 1) + ' of ' + comicPages.length;
    comicPrev.disabled = comicIndex === 0;
    comicNext.disabled = comicIndex === comicPages.length - 1;
  }
  document.addEventListener('click', event => {
    const trigger = event.target.closest('a.comic-open');
    if (!trigger || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    comicTrigger = trigger;
    showComicPage(0);
    comicReader.showModal();
  });
  document.querySelector('#comic-close').addEventListener('click', () => comicReader.close());
  comicPrev.addEventListener('click', () => showComicPage(comicIndex - 1));
  comicNext.addEventListener('click', () => showComicPage(comicIndex + 1));
  comicReader.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showComicPage(comicIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  comicReader.addEventListener('click', event => {
    if (event.target === comicReader) comicReader.close();
  });
  comicReader.addEventListener('close', () => {
    if (comicTrigger && comicTrigger.isConnected) comicTrigger.focus();
  });
}

/* Browse the featured academic event and its supporting images. */
const eventViewer = document.querySelector('#event-viewer');
const eventImages = [...document.querySelectorAll('[data-event-image]')];
if (eventViewer && typeof eventViewer.showModal === 'function' && eventImages.length) {
  const viewerImage = document.querySelector('#event-viewer-image');
  const viewerCount = document.querySelector('#event-count');
  let eventIndex = 0;
  let eventTrigger = null;
  function showEventImage(index) {
    eventIndex = (index + eventImages.length) % eventImages.length;
    const image = eventImages[eventIndex].querySelector('img');
    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    viewerCount.textContent = 'Image ' + (eventIndex + 1) + ' of ' + eventImages.length;
  }
  eventImages.forEach((button, index) => button.addEventListener('click', () => {
    eventTrigger = button;
    showEventImage(index);
    eventViewer.showModal();
  }));
  document.querySelector('#event-close').addEventListener('click', () => eventViewer.close());
  document.querySelector('#event-prev').addEventListener('click', () => showEventImage(eventIndex - 1));
  document.querySelector('#event-next').addEventListener('click', () => showEventImage(eventIndex + 1));
  eventViewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showEventImage(eventIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  eventViewer.addEventListener('click', event => {
    if (event.target === eventViewer) eventViewer.close();
  });
  eventViewer.addEventListener('close', () => eventTrigger?.focus());
}

/* Reveal all event text word by word when it enters view. */
const eventDetails = document.querySelector('.event-details');
if (eventDetails && 'IntersectionObserver' in window && !reducedMotion.matches) {
  let wordIndex = 0;
  const walker = document.createTreeWalker(eventDetails, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.textContent.trim()) textNodes.push(walker.currentNode);
  }
  textNodes.forEach(node => {
    const text = node.textContent;
    const accessible = document.createElement('span');
    accessible.className = 'typewriter-accessible';
    accessible.textContent = text;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    text.split(/(\s+)/).forEach(word => {
      if (!word.trim()) {
        visual.append(word);
        return;
      }
      const span = document.createElement('span');
      span.className = 'event-word';
      span.textContent = word;
      span.style.setProperty('--word-delay', Math.min(wordIndex++ * 24, 1800) + 'ms');
      visual.append(span);
    });
    node.replaceWith(accessible, visual);
  });
  eventDetails.classList.add('event-text-prepared');
  const eventTextObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      eventDetails.classList.add('event-text-visible');
      eventTextObserver.disconnect();
    }
  }, {threshold:0.1});
  eventTextObserver.observe(eventDetails);
}
