const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('calendar renders dates, changes months and returns to today', () => {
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
  const document = {querySelector:selector => elements[selector], createElement:() => new Element()};
  vm.runInNewContext(fs.readFileSync('personal-calendar.js','utf8'), {document, Date, Intl, setInterval() {}});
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
