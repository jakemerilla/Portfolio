(() => {
  const days = document.querySelector('#personal-days');
  if (!days) return;
  const monthLabel = document.querySelector('#personal-month-label');
  const dateLabel = document.querySelector('#personal-date-label');
  const status = document.querySelector('#personal-now');
  // Philippine time is UTC+8 year-round. Use UTC getters on the shifted date.
  const manilaNow = () => new Date(Date.now() + 8 * 3600000);
  const dateObject = value => new Date(value + 'T00:00:00Z');
  const iso = date => date.toISOString().slice(0, 10);
  const format = (date, options) => new Intl.DateTimeFormat('en', {...options, timeZone:'UTC'}).format(date);
  let today = iso(manilaNow());
  let selected = today;
  let month = selected.slice(0, 7);
  let selectedButton;
  const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const fade = {duration:280, easing:'cubic-bezier(.22,.7,.25,1)'};

  function updateDateLabel() {
    dateLabel.textContent = format(dateObject(selected), {weekday:'long', month:'long', day:'numeric', year:'numeric'});
    if (selectedButton && !reducedMotion?.matches) {
      dateLabel.animate?.([{opacity:.4, translate:'0 4px'}, {opacity:1, translate:'0 0'}], fade);
    }
  }

  function updateStatus() {
    const manila = manilaNow();
    const currentDate = iso(manila);
    if (today !== currentDate) {
      // Follow midnight only when the visitor was looking at today.
      if (selected === today) {
        selected = currentDate;
        month = selected.slice(0, 7);
      }
      today = currentDate;
      render();
    }
    const free = manila.getUTCHours() >= 14 && manila.getUTCHours() < 17;
    const label = free ? 'Available now' : 'Busy now';
    if (status.textContent !== label) status.textContent = label;
    status.classList.toggle('is-available', free);
  }
  function render() {
    const first = dateObject(month + '-01');
    const previousHeight = days.offsetHeight;
    days.getAnimations?.().forEach(animation => animation.cancel());
    monthLabel.textContent = format(first, {month:'long', year:'numeric'});
    updateDateLabel();
    days.replaceChildren();
    for (let i = 0; i < first.getUTCDay(); i++) {
      const blank = document.createElement('span');
      blank.setAttribute('aria-hidden', 'true');
      days.append(blank);
    }
    for (let day = 1; day <= 31; day++) {
      const date = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), day));
      if (date.getUTCMonth() !== first.getUTCMonth()) break;
      const value = iso(date);
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(day);
      button.setAttribute('aria-label', format(date, {weekday:'long', month:'long', day:'numeric', year:'numeric'}) + ', available 2 to 5 PM');
      button.setAttribute('aria-pressed', String(value === selected));
      if (value === selected) selectedButton = button;
      if (value === today) button.setAttribute('aria-current', 'date');
      button.addEventListener('click', () => {
        if (value === selected) return;
        selectedButton.setAttribute('aria-pressed', 'false');
        selectedButton = button;
        selectedButton.setAttribute('aria-pressed', 'true');
        selected = value;
        updateDateLabel();
      });
      days.append(button);
    }
    if (previousHeight && !reducedMotion?.matches && days.animate) {
      const newHeight = days.offsetHeight;
      monthLabel.animate([{opacity:.35}, {opacity:1}], fade);
      days.animate([{opacity:.4, translate:'0 5px'}, {opacity:1, translate:'0 0'}], fade);
      if (newHeight !== previousHeight) {
        days.animate([{height:previousHeight + 'px'}, {height:newHeight + 'px'}], fade);
      }
    }
  }
  function move(amount) {
    const first = dateObject(month + '-01');
    const target = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + amount, 1));
    month = iso(target).slice(0, 7);
    selected = month + '-01';
    render();
  }
  document.querySelector('#personal-prev').addEventListener('click', () => move(-1));
  document.querySelector('#personal-next').addEventListener('click', () => move(1));
  document.querySelector('#personal-today').addEventListener('click', () => {
    today = iso(manilaNow());
    selected = today;
    month = selected.slice(0, 7);
    render();
  });
  render();
  updateStatus();
  setInterval(updateStatus, 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateStatus();
  });
})();
