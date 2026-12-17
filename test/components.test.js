/**
 * Component behavior tests, run against the built CJS bundle.
 */
process.env.TZ = 'America/Chicago'

const { test, beforeEach, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const { JSDOM } = require('jsdom')

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'https://example.com',
  pretendToBeVisual: true,
})
const errors = []

const globals = [
  'window',
  'document',
  'Node',
  'Element',
  'HTMLElement',
  'SVGElement',
  'HTMLCollection',
  'NodeList',
  'MutationObserver',
  'Event',
  'CustomEvent',
  'MouseEvent',
  'KeyboardEvent',
  'getComputedStyle',
  'requestAnimationFrame',
  'cancelAnimationFrame',
]
globals.forEach(name => {
  const value = dom.window[name]
  const isFunction = typeof value === 'function' && !value.prototype
  globalThis[name] = isFunction ? value.bind(dom.window) : value
})

const { Application } = require('@hotwired/stimulus')
const components = require('../dist/railsui-stimulus.cjs')

const settle = (ms = 20) => new Promise(resolve => setTimeout(resolve, ms))
const $ = selector => document.querySelector(selector)
const click = element =>
  element.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true }))

let application

async function render(identifier, component, html) {
  document.body.innerHTML = html
  application = new Application(document.documentElement)
  application.handleError = error => errors.push(error)
  application.register(identifier, component)
  await application.start()
  await settle()
  return application.getControllerForElementAndIdentifier($('[data-controller]'), identifier)
}

beforeEach(() => {
  errors.length = 0
})

afterEach(async () => {
  document.body.innerHTML = ''
  await settle()
  application.stop()
  assert.deepEqual(errors, [])
})

const modal = attributes => `
  <div id="wrapper">
    <div data-controller="railsui-modal" ${attributes}>
      <button id="open" data-action="click->railsui-modal#open">Open</button>
      <div id="container" class="hidden" data-railsui-modal-target="container"
        data-action="keyup@window->railsui-modal#closeWithEsc">
        <div id="content" class="hidden" data-railsui-modal-target="content">
          <button id="close" data-action="click->railsui-modal#close"><span id="icon">x</span></button>
        </div>
      </div>
    </div>
  </div>`

for (const [name, attributes] of [
  ['modal', ''],
  ['teleported modal', 'data-railsui-modal-teleport-value="true"'],
]) {
  test(`${name} opens, then closes from its button and the Escape key`, async () => {
    await render('railsui-modal', components.RailsuiModal, modal(attributes))
    const container = $('#container')

    click($('#open'))
    await settle()
    assert.equal(container.classList.contains('hidden'), false)

    click($('#icon'))
    await settle()
    assert.equal(container.classList.contains('hidden'), true)

    click($('#open'))
    await settle()
    const escape = new dom.window.KeyboardEvent('keyup', { key: 'Escape', keyCode: 27 })
    dom.window.dispatchEvent(escape)
    assert.equal(container.classList.contains('hidden'), true)
  })

  test(`${name} is hidden and back in place after disconnecting`, async () => {
    const controller = await render('railsui-modal', components.RailsuiModal, modal(attributes))
    const { element } = controller
    const container = $('#container')

    click($('#open'))
    await settle()
    element.removeAttribute('data-controller')
    await settle(50)

    assert.equal(container.parentNode, element)
    assert.equal(container.classList.contains('hidden'), true)
  })
}

test('combobox works without active and inactive classes', async () => {
  await render(
    'railsui-combobox',
    components.RailsuiCombobox,
    `
    <div data-controller="railsui-combobox">
      <div id="box" data-railsui-combobox-target="box" data-action="click->railsui-combobox#toggleDropdown">
        <span id="text" data-railsui-combobox-target="text"></span>
      </div>
      <input type="hidden" data-railsui-combobox-target="hiddenInput">
      <div data-railsui-combobox-target="list" class="hidden">
        <input data-railsui-combobox-target="input">
        <div id="one" data-value="1" data-railsui-combobox-target="option" data-action="click->railsui-combobox#selectOption">One</div>
      </div>
    </div>`,
  )

  click($('#box'))
  click($('#one'))
  await settle()
  assert.equal($('#text').textContent, 'One')
  assert.equal($('[type=hidden]').value, '1')
})

test('tooltip without content disconnects cleanly', async () => {
  const { error } = console
  console.error = () => {}
  await render(
    'railsui-tooltip',
    components.RailsuiTooltip,
    '<b data-controller="railsui-tooltip"></b>',
  )
  console.error = error
})

const datePicker = attributes => `
  <button data-controller="railsui-date-range-picker" ${attributes}>
    <span id="label" data-railsui-date-range-picker-target="label"></span>
  </button>`

test('date range picker keeps the given calendar days and works without an input', async () => {
  await render(
    'railsui-date-range-picker',
    components.RailsuiDateRangePicker,
    datePicker(`
    data-railsui-date-range-picker-min-date-value="2023-01-01"
    data-railsui-date-range-picker-range-value='["2023-11-18", "2023-11-25"]'`),
  )

  assert.equal($('#label').textContent, 'Nov 18 - Nov 25')
})

test('date range picker removes its calendar on disconnect', async () => {
  await render('railsui-date-range-picker', components.RailsuiDateRangePicker, datePicker(''))
  assert.ok($('.flatpickr-calendar'))

  $('[data-controller]').remove()
  await settle()
  assert.equal($('.flatpickr-calendar'), null)
})

test('select all stops listening on disconnect', async () => {
  const controller = await render(
    'railsui-select-all',
    components.RailsuiSelectAll,
    `
    <div data-controller="railsui-select-all">
      <input id="all" type="checkbox" data-railsui-select-all-target="selectAll">
      <input id="one" type="checkbox" data-railsui-select-all-target="checkbox">
    </div>`,
  )
  const { element } = controller

  click($('#all'))
  assert.equal($('#one').checked, true)

  element.removeAttribute('data-controller')
  await settle()
  click($('#all'))
  assert.equal($('#one').checked, true)
})

test('count up stops counting on disconnect', async () => {
  let intersect
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      intersect = () => callback([{ isIntersecting: true }])
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  await render(
    'railsui-count-up',
    components.RailsuiCountUp,
    `
    <span id="count" data-controller="railsui-count-up" data-railsui-count-up-target-value="100000"></span>`,
  )
  const element = $('#count')

  intersect()
  await settle(60)
  element.removeAttribute('data-controller')
  await settle()
  const { textContent } = element
  assert.notEqual(textContent, '')

  await settle(60)
  assert.equal(element.textContent, textContent)
})
