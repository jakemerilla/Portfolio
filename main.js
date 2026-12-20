const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
const sidebarMobile = window.matchMedia('(max-width: 1000px)');
function toggleMenu(open) {
  links.classList.toggle('open', open);

  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menu.textContent = open ? '×' : '☰';
}
toggleMenu(false);
sidebarMobile.addEventListener('change', () => toggleMenu(false));
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => {
  if (!menu.contains(e.target) &&
      (!links.contains(e.target) || e.target.closest('a'))) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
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

/* Size the lace and entrance animation. */
const card = document.querySelector('.id-card');
const stage = document.querySelector('.card-stage');
const hanging = document.querySelector('.hanging');
const hero = document.querySelector('.hero');
function sizeLace() {
  let top = 0;
  for (let element = hanging; element; element = element.offsetParent) {
    top += element.offsetTop;
  }
  const origin = window.matchMedia("(max-width: 760px)").matches ? top - 180 : hero.offsetTop;
  const distance = Math.max(80, top - origin);
  hanging.style.setProperty('--strap-length', (distance / Math.cos(12 * Math.PI / 180) + 12) + 'px');
  hanging.style.setProperty('--drop-distance', -(distance + card.offsetHeight) + 'px');
}
sizeLace();
window.addEventListener('resize', sizeLace);
hanging.addEventListener('animationend', e => { if (e.animationName === 'dropIn') hanging.classList.remove('intro-drop'); });
/* Shared booking calendar. Availability is always checked by the server. */
const appointmentForm = document.querySelector('#appointment-form');
const appointmentStatus = document.querySelector('#appointment-status');
const calendarDownload = document.querySelector('#calendar-download');
const daysElement = document.querySelector('#calendar-days');
const slotsElement = document.querySelector('#time-slots');
const bookButton = document.querySelector('#book-button');
const bookingModeNote = document.querySelector('#booking-mode-note');
const slotHeading = document.querySelector('#slot-heading');
const bookingApiBase = document.querySelector('meta[name="booking-api-base"]')?.content.trim() || '';
const githubRepo = document.querySelector('meta[name="github-booking-repo"]')?.content.trim() || '';
const githubBooking = !bookingApiBase && location.hostname.endsWith('.github.io') &&
  /^[\w.-]+\/[\w.-]+$/.test(githubRepo);
if (githubBooking) {
  for (const name of ['name', 'email', 'details']) {
    const input = appointmentForm.elements[name];
    input.disabled = true;
    input.closest('label').hidden = true;
  }
}
function apiUrl(route) {
  return bookingApiBase
    ? new URL('api/' + route, bookingApiBase.replace(/\/$/, '') + '/').href
    : new URL('api/' + route, document.baseURI).href;
}
function staticHosting() {
  return !bookingApiBase && (location.protocol === 'file:' || location.hostname.endsWith('.github.io'));
}
const previousMonth = document.querySelector('#previous-month');
const nextMonth = document.querySelector('#next-month');
const monthLabel = document.querySelector('#month-label');
function manilaDate() {
  return new Date(Date.now() + 8 * 3600000).toISOString().slice(0,10);
}
const firstMonth = manilaDate().slice(0,7);
let month = firstMonth, selectedDate = '', selectedTime = '', availableDays = [], requestNumber = 0, calendarOnline = false;
let calendarContent = '';
function shiftMonth(value, amount) {
  const d = new Date(value + '-01T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth() + amount);
  return d.toISOString().slice(0,7);
}
function formatMonth(value) {
  return new Intl.DateTimeFormat('en', {month:'long',year:'numeric',timeZone:'UTC'})
    .format(new Date(value + '-01T00:00:00Z'));
}
function formatDay(value) {
  return new Intl.DateTimeFormat('en', {weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})
    .format(new Date(value + 'T00:00:00Z'));
}
function resetSelection() {
  selectedDate = selectedTime = '';
  bookButton.disabled = true;
  calendarContent = '';
  calendarDownload.hidden = true;
}
function renderSlots() {
  slotsElement.replaceChildren();
  const day = availableDays.find(item => item.date === selectedDate);
  if (!day) {
    slotsElement.textContent = 'Select an available date.';
    return;
  }
  if (!day.slots.length) {
    slotsElement.textContent = calendarOnline ? 'No available times on this date.' : 'Live availability is offline.';
    return;
  }
  for (const time of day.slots) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = time;
    button.setAttribute('aria-pressed', String(time === selectedTime));
    button.onclick = () => {
      selectedTime = time;
      bookButton.disabled = false;
      appointmentStatus.textContent = formatDay(selectedDate) + ' at ' + time + ' (Philippine time)';
      renderSlots();
    };
    slotsElement.append(button);
  }
}
function renderDays() {
  daysElement.replaceChildren();
  const offset = new Date(month + '-01T00:00:00Z').getUTCDay();
  for (let i=0; i<offset; i++) daysElement.append(document.createElement('span'));
  for (const day of availableDays) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(Number(day.date.slice(-2)));
    button.classList.toggle('no-slots', day.slots.length === 0);
    button.setAttribute('aria-label', formatDay(day.date) + (day.slots.length ? ', available' : ', unavailable'));
    button.setAttribute('aria-pressed', String(day.date === selectedDate));
    button.disabled = !day.slots.length;
    button.onclick = () => {
      selectedDate = day.date;
      selectedTime = '';
      bookButton.disabled = true;
      appointmentStatus.textContent = 'Selected ' + formatDay(day.date) + '.';
      renderDays(); renderSlots();
    };
    daysElement.append(button);
  }
}
function offlineDays(value) {
  const days = [];
  for (let day = 1; day <= 31; day++) {
    const date = value + '-' + String(day).padStart(2,'0');
    const parsed = new Date(date + 'T00:00:00Z');
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0,10) !== date) break;
    days.push({date, slots:[]});
  }
  return days;
}
function showOfflineCalendar() {
  bookingModeNote.hidden = false;
  bookingModeNote.textContent = 'Online booking is temporarily unavailable. Please try again later.';
  availableDays = offlineDays(month);
  renderDays();
  renderSlots();
}
let githubReservations = null, githubReservationsAt = 0;
async function loadGithubReservations() {
  if (githubReservations && Date.now() - githubReservationsAt < 30000) return githubReservations;
  const all = [];
  for (let page = 1; ; page++) {
    const response = await fetch('https://api.github.com/repos/' + githubRepo +
      '/issues?state=all&labels=portfolio-booking-confirmed&per_page=100&page=' + page);
    if (!response.ok) throw new Error('GitHub availability unavailable');
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error('Invalid response');
    for (const issue of batch) {
      const match = /^Portfolio booking \| (\d{4}-\d{2}-\d{2}) \| (\d{2}:\d{2}) \| (15|30|60)$/.exec(issue.title);
      if (!match || issue.pull_request) continue;
      const start = new Date(match[1] + 'T' + match[2] + ':00+08:00').getTime();
      if (Number.isFinite(start)) all.push({start, end:start + Number(match[3]) * 60000});
    }
    if (batch.length < 100) break;
  }
  githubReservations = all;
  githubReservationsAt = Date.now();
  return all;
}
function githubDays(value, duration, reservations) {
  return offlineDays(value).map(day => {
    const weekday = new Date(day.date + 'T00:00:00Z').getUTCDay();
    if (weekday === 0 || weekday === 6) return day;
    for (let m = 540; m + duration <= 1020; m += 15) {
      const time = String(Math.floor(m / 60)).padStart(2,'0') + ':' + String(m % 60).padStart(2,'0');
      const start = new Date(day.date + 'T' + time + ':00+08:00').getTime();
      const end = start + duration * 60000;
      if (start > Date.now() && start <= Date.now() + 90 * 86400000 &&
          !reservations.some(r => start < r.end && end > r.start)) day.slots.push(time);
    }
    return day;
  });
}
async function loadCalendar() {
  const number = ++requestNumber;
  resetSelection();
  availableDays = [];
  monthLabel.textContent = formatMonth(month);
  previousMonth.disabled = month <= firstMonth;
  const lastMonth = new Date(Date.now() + 8 * 3600000 + 90 * 86400000).toISOString().slice(0,7);
  nextMonth.disabled = shiftMonth(month,1) > lastMonth;
  calendarOnline = false;
  availableDays = offlineDays(month);
  renderDays();
  slotsElement.textContent = 'Checking availability…';
  if (githubBooking) {
    try {
      const reservations = await loadGithubReservations();
      if (number !== requestNumber) return;
      calendarOnline = true;
      availableDays = githubDays(month, Number(appointmentForm.elements.duration.value), reservations);
      bookingModeNote.hidden = false;
      bookingModeNote.textContent = 'Requests are public on GitHub and require a GitHub account. Your time is reserved after confirmation on the issue.';
      bookButton.textContent = 'Continue to GitHub';
      renderDays(); renderSlots();
    } catch {
      if (number === requestNumber) showOfflineCalendar();
    }
    return;
  }
  if (staticHosting()) { showOfflineCalendar(); return; }
  try {
    const duration = appointmentForm.elements.duration.value;
    const response = await fetch(apiUrl('availability?month=' + month + '&duration=' + duration), {cache:'no-store'});
    if (!response.ok) throw new Error('Unavailable');
    const result = await response.json();
    if (number !== requestNumber) return;
    calendarOnline = true;
    bookingModeNote.hidden = true;
    bookingModeNote.textContent = '';
    document.querySelector('#appointment-intro').textContent = 'Choose an available time. All appointments use Philippine time (Asia/Manila).';
    slotHeading.textContent = 'Available times';
    bookButton.textContent = 'Book appointment';
    availableDays = result.days;
    renderDays(); renderSlots();
  } catch {
    if (number !== requestNumber) return;
    calendarOnline = false;
    showOfflineCalendar();
  }
}
previousMonth.onclick = () => { month = shiftMonth(month,-1); loadCalendar(); };
nextMonth.onclick = () => { month = shiftMonth(month,1); loadCalendar(); };
appointmentForm.elements.duration.onchange = () => { appointmentStatus.textContent = ''; loadCalendar(); };
function calendarStamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}
function escapeCalendar(value) {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}
appointmentForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!selectedDate || !selectedTime) return;
  const data = new FormData(appointmentForm);
  const booking = {
    date:selectedDate, time:selectedTime, duration:Number(data.get('duration')),
    name:data.get('name'), email:data.get('email'), details:data.get('details')
  };
  if (githubBooking) {
    const title = 'Portfolio booking | ' + booking.date + ' | ' + booking.time + ' | ' + booking.duration;
    const url = 'https://github.com/' + githubRepo + '/issues/new?' +
      new URLSearchParams({title, body:'Public appointment request. Submit this issue to request the selected time. Please do not add private information.'});
    window.open(url, '_blank', 'noopener,noreferrer');
    githubReservationsAt = 0;
    appointmentStatus.textContent = 'Submit the issue on GitHub to request this time. The issue will show the confirmation.';
    return;
  }
  bookButton.disabled = true;
  appointmentStatus.textContent = 'Checking your selected time…';
  try {
    const response = await fetch(apiUrl('bookings'), {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(booking)
    });
    const result = await response.json();
    if (!response.ok) {
      await loadCalendar();
      appointmentStatus.textContent = result.error || 'Unable to book. Please choose another time.';
      return;
    }
    const start = new Date(booking.date + 'T' + booking.time + ':00+08:00');
    const end = new Date(start.getTime() + booking.duration * 60000);
    calendarContent = [
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jake Merilla Portfolio//Appointments//EN',
      'BEGIN:VEVENT','UID:' + result.id + '@portfolio.local','DTSTAMP:' + calendarStamp(new Date()),
      'DTSTART:' + calendarStamp(start),'DTEND:' + calendarStamp(end),
      'SUMMARY:Meeting with Jake Merilla','STATUS:CONFIRMED',
      'DESCRIPTION:' + escapeCalendar(booking.details),'END:VEVENT','END:VCALENDAR'
    ].join('\r\n');
    const savedCalendar = calendarContent;
    appointmentForm.reset();
    await loadCalendar();
    calendarContent = savedCalendar;
    calendarDownload.hidden = false;
    appointmentStatus.textContent = 'Booked for ' + formatDay(booking.date) + ' at ' + booking.time + ' (Philippine time).';
  } catch {
    appointmentStatus.textContent = 'Could not verify the booking. Refresh availability before trying again.';
    await loadCalendar();
  }
});
calendarDownload.onclick = () => {
  if (!calendarContent) return;
  const url = URL.createObjectURL(new Blob([calendarContent],{type:'text/calendar;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url; link.download = 'appointment.ics'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
loadCalendar();









/* Replace sample dates and add image paths when your certificates are ready. */
const certificateExamples = {
  web: {
    title:'Responsive Web Design',
    description:'freeCodeCamp is an online learning platform with programming lessons and projects. Its web design curriculum covers HTML and CSS.',
    provider:'freeCodeCamp', date:null, image:null
  },
  javascript: {
    title:'JavaScript',
    description:'freeCodeCamp offers interactive programming lessons and projects. Its JavaScript curriculum covers functions, arrays, events and asynchronous code.',
    provider:'freeCodeCamp', date:null, image:null
  },
  fullstack: {
    title:'Full-Stack Developer',
    description:'freeCodeCamp provides a full-stack curriculum covering the skills used to build both the interface and server side of web applications.',
    provider:'freeCodeCamp', date:null, image:null
  }
};
function selectCertificate(key) {
  const item = certificateExamples[key];
  if (!item) return;
  document.querySelectorAll('[data-certificate]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.certificate === key));
    const entry = certificateExamples[button.dataset.certificate];
    if (entry.image) {
      const paper = button.querySelector('.thumb-paper');
      const image = document.createElement('img');
      image.src = entry.image; image.alt = '';
      paper.replaceChildren(image);
    }
  });
  document.querySelector('#certificate-title').textContent = item.title;
  document.querySelector('#certificate-definition').textContent = item.description;
  document.querySelector('#certificate-date').textContent = item.date || 'Not provided';
  document.querySelector('#certificate-preview-title').textContent = item.title;
  document.querySelector('#certificate-preview-provider').textContent = item.provider;
  const photo = document.querySelector('#certificate-photo');
  const paper = document.querySelector('#certificate-paper');
  photo.hidden = !item.image;
  paper.hidden = Boolean(item.image);
  if (item.image) { photo.src = item.image; photo.alt = item.title + ' certificate'; }
  else { photo.removeAttribute('src'); photo.alt = ''; }
}
document.querySelectorAll('[data-certificate]').forEach(button => {
  button.addEventListener('click', () => selectCertificate(button.dataset.certificate));
});
selectCertificate('web');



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
    const viewportRect = certificateViewport.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const vertical = getComputedStyle(certificateViewport).flexDirection === 'column';
    const scroll = vertical
      ? {top:certificateViewport.scrollTop + buttonRect.top - viewportRect.top -
          (viewportRect.height - buttonRect.height) / 2}
      : {left:certificateViewport.scrollLeft + buttonRect.left - viewportRect.left -
          (viewportRect.width - buttonRect.width) / 2};
    certificateViewport.scrollTo({
      ...scroll, behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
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
let navigationFrame = 0;
function updateCurrentSection() {
  navigationFrame = 0;
  const headerHeight = document.querySelector('.site-header').offsetHeight;
  const marker = headerHeight + Math.min(100, window.innerHeight * .15);
  let currentSection = 0;
  navigationSections.forEach((section, index) => {
    if (section && section.getBoundingClientRect().top <= marker) currentSection = index;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    currentSection = sectionLinks.length - 1;
  }
  sectionLinks.forEach((link, index) => {
    if (index === currentSection) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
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
    ['#projects .project-item', 'rise'],
    ['.certificate-explorer', 'slide'],
    ['.design-carousel', 'zoom'],
    ['.academics-grid .template-card', 'rise'],
    ['.appointment-form', 'focus']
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
}
/* Account for the header growing when text is enlarged. */
const pageHeader = document.querySelector('.site-header');
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', pageHeader.offsetHeight + 'px');
}
updateHeaderHeight();
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(pageHeader);
else window.addEventListener('resize', updateHeaderHeight);
