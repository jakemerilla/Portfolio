const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function calendar(start = '2026-01-01T00:00:00Z') {
  let now = Date.parse(start);
  let refresh;
  class Clock extends Date {
    static now() { return now; }
  }
  class Element {
    constructor() { this.children = []; this.attributes = {}; this.listeners = {}; this.classList = {toggle() {}}; }
    setAttribute(key, value) { this.attributes[key] = value; }
    addEventListener(key, fn) { this.listeners[key] = fn; }
    append(child) { this.children.push(child); }
    replaceChildren() { this.children = []; }
    querySelector() { return {focus() {}}; }
  }
  const elements = Object.fromEntries(
    ['personal-days','personal-month-label','personal-date-label','personal-prev','personal-next','personal-today','personal-now']
      .map(id => ['#' + id, new Element()])
  );
  const document = {
    querySelector: selector => elements[selector],
    createElement: () => new Element(),
    addEventListener() {}
  };
  const source = fs.readFileSync(path.join(__dirname, '../scripts/personal-calendar.js'), 'utf8');
  vm.runInNewContext(source, {document, Date: Clock, Intl, setInterval(fn) { refresh = fn; }});
  return {elements, tick(time) { now = Date.parse(time); refresh(); }};
}

test('calendar renders dates, changes months and returns to today', () => {
  const {elements} = calendar();
  const initial = elements['#personal-month-label'].textContent;
  const days = elements['#personal-days'];
  assert.ok(days.children.filter(day => day.textContent).length >= 28);
  assert.equal(days.children.filter(day => day.attributes['aria-pressed'] === 'true').length,1);
  elements['#personal-next'].listeners.click();
  assert.notEqual(elements['#personal-month-label'].textContent, initial);
  elements['#personal-today'].listeners.click();
  assert.equal(elements['#personal-month-label'].textContent, initial);
  days.children.find(day => day.textContent === '1').listeners.click();
  assert.equal(days.children.find(day => day.textContent === '1').attributes['aria-pressed'],'true');
});

test('availability runs from 2 PM inclusive to 5 PM exclusive in Manila', () => {
  const {elements, tick} = calendar('2026-01-01T05:59:00Z');
  const status = elements['#personal-now'];
  assert.equal(status.textContent, 'Busy now');
  tick('2026-01-01T06:00:00Z');
  assert.equal(status.textContent, 'Available now');
  tick('2026-01-01T09:00:00Z');
  assert.equal(status.textContent, 'Busy now');
});

test('Manila midnight updates today across the year and preserves a browsed date', () => {
  const {elements, tick} = calendar('2026-12-31T15:59:00Z');
  const days = elements['#personal-days'];
  const current = () => days.children.find(day => day.attributes['aria-current'] === 'date');
  assert.equal(current().textContent, '31');
  tick('2026-12-31T16:00:00Z');
  assert.equal(elements['#personal-month-label'].textContent, 'January 2027');
  assert.equal(current().attributes['aria-pressed'], 'true');
  days.children.find(day => day.textContent === '8').listeners.click();
  tick('2027-01-01T16:00:00Z');
  assert.equal(current().textContent, '2');
  assert.equal(days.children.find(day => day.attributes['aria-pressed'] === 'true').textContent, '8');
});
