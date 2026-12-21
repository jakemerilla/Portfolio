const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
const navigationHeader = document.querySelector('.site-header');
const navigationBackdrop = document.querySelector('.nav-backdrop');
const compactNavigation = window.matchMedia('(max-width: 1000px)');
const sectionLinks = [...links.querySelectorAll('a[href^="#"]')];
const navigationSections = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
let currentLink;

function toggleMenu(open, restoreFocus = false) {
  links.classList.toggle('open', open);
  navigationHeader.classList.toggle('is-nav-open', open);
  document.documentElement.classList.toggle('nav-overlay-open', open);
  links.inert = compactNavigation.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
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

// Keep real anchors for copied links and new tabs, but scroll in place on a normal click.
links.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  const section = navigationSections[sectionLinks.indexOf(link)];
  if (!section) return;
  event.preventDefault();
  if (compactNavigation.matches) toggleMenu(false);
  // Preserve the browser's back/forward scroll positions without adding a fragment.
  if (link !== currentLink) history.pushState(history.state, '');
  section.tabIndex = -1;
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start'});
});

function openSectionFromHash() {
  const section = navigationSections.find(item => item && '#' + item.id === location.hash);
  if (!section) return;
  history.replaceState(history.state, '', location.href.split('#')[0]);
  section.scrollIntoView({block:'start', behavior:'instant'});
}
document.addEventListener('DOMContentLoaded', openSectionFromHash, {once:true});
window.addEventListener('hashchange', openSectionFromHash);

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
const cursor = document.querySelector('.roles .cursor');
const roles = ['UI/UX', 'Backend', 'FrontEnd', 'Database'];
let current = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let timer;
let roleFade;
function updateRotation() {
  clearInterval(timer);
  if (roleFade) {
    roleFade.onfinish = null;
    roleFade.cancel();
  }
  if (reducedMotion.matches || document.hidden || !role.animate) return;
  timer = setInterval(() => {
    roleFade = role.animate(
      [{opacity:1, translate:'0 0'}, {opacity:.25, translate:'0 -.18em'}],
      {duration:160, easing:'ease-in', fill:'forwards'}
    );
    roleFade.onfinish = () => {
      const previous = cursor.offsetLeft;
      current = (current + 1) % roles.length;
      role.textContent = roles[current];
      roleFade.cancel();
      roleFade = role.animate(
        [{opacity:.25, translate:'0 .2em'}, {opacity:1, translate:'0 0'}],
        {duration:320, easing:'cubic-bezier(.22,.7,.25,1)'}
      );
      cursor.animate([{translate:(previous - cursor.offsetLeft) + 'px 0'}, {translate:'0 0'}],
        {duration:320, easing:'cubic-bezier(.22,.7,.25,1)'});
    };
  }, 2400);
}
updateRotation();
reducedMotion.addEventListener('change', updateRotation);
document.addEventListener('visibilitychange', updateRotation);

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
const certificates = {
  cssnc2: {
    title:'Computer Systems Servicing NC II',
    description:'TESDA’s Computer Systems Servicing NC II recognizes skills in installing and configuring computer systems, setting up computer networks and servers, and maintaining and repairing computer systems and networks.',
    provider:'Technical Education and Skills Development Authority (TESDA)',
    date:'January 9, 2026', validUntil:'January 8, 2031'
  },
  completion: {
    title:'Computer Literacy Program',
    description:'This certificate recognizes completion of the 28-hour Computer Literacy Program, covering Windows, Microsoft Office, printing, design, animation and basic PC troubleshooting.',
    provider:'C.A.B. Industrial Technical Institute Inc. and Ralmex Opportunity Skills Development Services',
    date:'June 9, 2024'
  },
  excellence: {
    title:'Basic Computer Literacy Excellence',
    description:'This Certificate of Excellence recognizes a top student in the Basic Computer Literacy 2024 batch at CITI Training Center.',
    provider:'C.A.B. Industrial Technical Institute Inc. and Ralmex Opportunity Skills Development Services',
    date:'June 9, 2024'
  },
  bestpresenter: {
    title:'HUBOG 2026 Best Presenter',
    description:'This award recognizes exceptional presentation, creativity and dedication during HUBOG 2026 at the University of Camarines Norte.',
    provider:'HUBOG 2026, University of Camarines Norte',
    date:'November 13, 2026'
  }
};
const certificateButtons = [...document.querySelectorAll('[data-certificate]')];
let certificateIndex = 0;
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
    const accessible = document.createElement('span');
    accessible.className = 'typewriter-accessible';
    accessible.textContent = text;
    const visible = document.createElement('span');
    visible.className = 'typewriter-text';
    visible.setAttribute('aria-hidden', 'true');
    // Keep the untyped letters in the same line layout so words never jump.
    const tail = document.createElement('span');
    tail.className = 'typewriter-tail';
    tail.setAttribute('aria-hidden', 'true');
    tail.textContent = text;
    element.replaceChildren(accessible, visible, tail);
    return {element, text, visible, tail, shown:0};
  });
  let started = null;
  function frame(now) {
    if (started === null) started = now;
    let count = Math.floor((now - started) / 12);
    let complete = true;
    for (const node of certificateTypingNodes) {
      const shown = Math.max(0, Math.min(count, node.text.length));
      if (shown !== node.shown) {
        node.visible.textContent = node.text.slice(0, shown);
        node.tail.textContent = node.text.slice(shown);
        node.visible.classList.toggle('is-typing', shown < node.text.length);
        node.shown = shown;
      }
      if (count < node.text.length) complete = false;
      count -= node.text.length + 6;
    }
    if (complete) stopCertificateTyping();
    else certificateTypingFrame = requestAnimationFrame(frame);
  }
  certificateTypingFrame = requestAnimationFrame(frame);
}
/* Keep the previous frame visible while the next image decodes. */
const pendingImages = new WeakMap();
function switchImage(image, source, alt) {
  image.alt = alt;
  if (image.src === new URL(source, document.baseURI).href) return;
  const container = image.parentElement;
  let previous = container.querySelector('.outgoing-image');
  pendingImages.delete(image);
  if (reducedMotion.matches || !image.animate || !image.getClientRects().length) {
    previous?.remove();
    image.style.removeProperty('opacity');
    image.src = source;
    return;
  }
  if (image.complete && image.naturalWidth) {
    previous?.remove();
    previous = image.cloneNode();
    previous.removeAttribute('id');
    previous.removeAttribute('loading');
    previous.style.removeProperty('opacity');
    previous.classList.add('outgoing-image');
    previous.alt = '';
    image.before(previous);
  }
  image.style.opacity = '0';
  image.src = source;
  const request = image.decode();
  pendingImages.set(image, request);
  function reveal() {
    if (pendingImages.get(image) !== request) return;
    pendingImages.delete(image);
    image.style.removeProperty('opacity');
    if (reducedMotion.matches) {
      previous?.remove();
      return;
    }
    const options = {duration:320, easing:'cubic-bezier(.22,.7,.25,1)'};
    image.animate([{opacity:0}, {opacity:1}], options);
    if (previous) {
      const fade = previous.animate([{opacity:1}, {opacity:0}], options);
      fade.onfinish = () => previous.remove();
    }
  }
  request.then(reveal, reveal);
}

function selectCertificate(index) {
  const count = certificateButtons.length;
  const selected = certificateButtons[(index + count) % count];
  const item = certificates[selected.dataset.certificate];
  if (!item) return;
  certificateIndex = certificateButtons.indexOf(selected);
  stopCertificateTyping();
  certificateButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button === selected));
  });
  document.querySelector('#certificate-title').textContent = item.title;
  document.querySelector('#certificate-definition').textContent = item.description;
  document.querySelector('#certificate-date').textContent = item.date || 'Not provided';
  const validity = document.querySelector('#certificate-validity');
  validity.hidden = !item.validUntil;
  document.querySelector('#certificate-valid-until').textContent = item.validUntil || '';
  if (certificateVisible) document.querySelector('#certificate-announcement').textContent = item.title + ' selected';
  const photo = document.querySelector('#certificate-photo');
  switchImage(photo, selected.querySelector('img').src, item.title + ' certificate');
  const viewport = document.querySelector('.certificate-thumbnails');
  if (viewport) {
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
certificateButtons.forEach((button, index) => {
  button.addEventListener('click', () => selectCertificate(index));
});
document.querySelector('#certificate-previous').addEventListener('click', () => selectCertificate(certificateIndex - 1));
document.querySelector('#certificate-next').addEventListener('click', () => selectCertificate(certificateIndex + 1));
selectCertificate(0);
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
  const slots = new Map();
  let position = 0, target = 0, frame = 0, drag = null, suppressClick = false;
  let wheelTimer, lastFrameTime = 0;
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
      const opacity = Math.max(0, Math.min(1 - magnitude * .28, 2.5 - magnitude));
      card.style.transform = 'translate(-50%,-50%) translateX(' + (distance * 54) +
        '%) scale(' + scale + ')';
      card.style.opacity = String(opacity);
      card.style.visibility = opacity ? 'visible' : 'hidden';
      card.style.zIndex = String(100 - Math.round(magnitude * 20));
      const link = card.querySelector('a');
      // Keep keyboard focus out of slides that are about to be hidden.
      if (index !== middle && card.contains(document.activeElement)) {
        track.focus({preventScroll:true});
      }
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
    const easing = reducedMotion.matches || drag?.moved ? 1 : 1 - Math.exp(-elapsed / 125);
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
      clearTimeout(wheelTimer);
      drag = {id:event.pointerId,x:event.clientX,base:position,moved:false,
        unit:Math.max(100, track.clientWidth * .32)};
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
        animateTo(drag.base - dx / drag.unit);
      }
    },{passive:false});
    function endDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      designCarousel.classList.remove('is-loop-dragging');
      if (moved) {
        suppressClick = true;
        animateTo(Math.round(target));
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
      if (event.ctrlKey || event.metaKey) return;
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

/* Track the section currently in view for the top navigation. */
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

/* Replay entrances only after the entire section leaves the viewport.
   Moving a card across the viewport edge cannot restart its own animation. */
if ('IntersectionObserver' in window) {
  const sections = document.querySelectorAll('.content-section, .site-footer');
  const items = document.querySelectorAll([
    '.content-section > h2', '.project-item', '.certificate-explorer',
    '.design-carousel', '.academic-event', '.technology-timeline .template-card',
    '.personal-month', '.personal-availability', '.footer-socials'
  ].join(','));
  const nextStart = new WeakMap();
  let entrances;
  function revealEntries(entries) {
    const now = performance.now();
    for (const {target, isIntersecting, boundingClientRect} of entries) {
      if (target.matches('section, footer')) {
        if (!isIntersecting) {
          target.style.setProperty('--entry-direction', boundingClientRect.top < 0 ? -1 : 1);
          target.querySelectorAll('.motion-visible').forEach(item => {
            item.classList.remove('motion-visible');
            nextStart.delete(item.parentElement);
          });
        }
        continue;
      }
      if (!isIntersecting || target.classList.contains('motion-visible')) continue;
      const group = target.parentElement;
      const delay = Math.min(480, Math.max(0, (nextStart.get(group) || 0) - now));
      const interval = target.matches('.project-item') ? 150 : 90;
      nextStart.set(group, now + delay + interval);
      target.style.setProperty('--motion-delay', delay + 'ms');
      target.classList.add('motion-visible');
    }
  }
  function updateEntrances() {
    entrances?.disconnect();
    if (reducedMotion.matches) {
      items.forEach(item => item.classList.remove('motion-visible'));
      return;
    }
    // Exclude the sticky bar and the small gap above mobile anchor targets.
    const topInset = Math.max(16, navigationHeader.offsetHeight) + 1;
    entrances = new IntersectionObserver(revealEntries, {
      rootMargin: '-' + topInset + 'px 0px -1px 0px'
    });
    sections.forEach(section => entrances.observe(section));
    items.forEach(item => entrances.observe(item));
  }
  updateEntrances();
  reducedMotion.addEventListener('change', updateEntrances);
  if ('ResizeObserver' in window) new ResizeObserver(updateEntrances).observe(navigationHeader);
  else compactNavigation.addEventListener('change', updateEntrances);
}
/* Account for the header growing when text is enlarged. */
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', navigationHeader.offsetHeight + 'px');
}
updateHeaderHeight();
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(navigationHeader);
else window.addEventListener('resize', updateHeaderHeight);

/* The comic is a single gallery entry with a separate page viewer. */
const comicReader = document.querySelector('#comic-reader');
if (comicReader && typeof comicReader.showModal === 'function') {
  const comicPage = document.querySelector('#comic-page');
  const comicCount = document.querySelector('#comic-count');
  const comicPrev = document.querySelector('#comic-prev');
  const comicNext = document.querySelector('#comic-next');
  const comicPages = [1, 2, 3, 4].map(n => 'ImportantFile/graphic-design/uts-comic/page-' + n + '.png');
  let comicIndex = 0;
  let comicTrigger = null;
  function showComicPage(index) {
    comicIndex = Math.max(0, Math.min(comicPages.length - 1, index));
    switchImage(comicPage, comicPages[comicIndex], 'UTS comic, page ' + (comicIndex + 1));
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
    switchImage(viewerImage, image.src, image.alt);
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
