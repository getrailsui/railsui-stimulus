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
  'location',
  'history',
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

const tab = (options = {}) => {
  const event = new dom.window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, ...options })
  document.activeElement.dispatchEvent(event)
  // jsdom has no default Tab behaviour: emulate it when nothing prevented it.
  if (!event.defaultPrevented) {
    const items = [...document.querySelectorAll('a[href], button')]
    const index = items.indexOf(document.activeElement)
    items[(index + (options.shiftKey ? -1 : 1) + items.length) % items.length].focus()
  }
}

const modal = attributes => `
  <div id="wrapper">
    <div data-controller="railsui-modal" ${attributes}>
      <button id="open" data-action="click->railsui-modal#open">Open</button>
      <div id="container" class="hidden" data-railsui-modal-target="container"
        data-action="keyup@window->railsui-modal#closeWithEsc">
        <div id="content" class="hidden" data-railsui-modal-target="content">
          <a id="link" href="#">Link</a>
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

  test(`${name} moves focus in, keeps Tab inside and gives focus back on close`, async () => {
    await render('railsui-modal', components.RailsuiModal, modal(attributes))

    $('#open').focus()
    click($('#open'))
    await settle()
    assert.equal(document.activeElement.id, 'link', 'focus moves to the first focusable element')

    tab()
    assert.equal(document.activeElement.id, 'close')
    tab()
    assert.equal(document.activeElement.id, 'link', 'Tab from the last element wraps to the first')
    tab({ shiftKey: true })
    assert.equal(document.activeElement.id, 'close', 'Shift+Tab from the first wraps to the last')

    click($('#icon'))
    await settle()
    assert.equal(document.activeElement.id, 'open')

    $('#open').focus()
    click($('#open'))
    await settle()
    dom.window.dispatchEvent(new dom.window.KeyboardEvent('keyup', { key: 'Escape', keyCode: 27 }))
    assert.equal(document.activeElement.id, 'open', 'Escape gives focus back too')
  })

  test(`${name} has a backdrop and a dialog role without Tailwind generating bg-black/80`, async () => {
    await render('railsui-modal', components.RailsuiModal, modal(attributes))
    const container = $('#container')
    assert.equal(container.getAttribute('role'), 'dialog')

    click($('#open'))
    await settle()
    assert.equal(container.style.backgroundColor, 'rgba(0, 0, 0, 0.8)')

    click($('#icon'))
    await settle()
    assert.equal(container.style.backgroundColor, '')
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

const dropdown = attributes => `
  <div id="outside">
    <div data-controller="railsui-dropdown">
      <button id="trigger" type="button" data-action="click->railsui-dropdown#toggle click@window->railsui-dropdown#hide">Menu</button>
      <div id="menu" class="hidden" data-railsui-dropdown-target="menu" ${attributes}>
        <a id="first" href="#">First</a>
        <a id="second" href="#">Second</a>
        <button id="last" type="button">Last</button>
      </div>
    </div>
    <button id="elsewhere" type="button">Elsewhere</button>
  </div>`

const key = name => document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: name, bubbles: true }))

for (const [name, attributes] of [
  ['dropdown', ''],
  ['dropdown with Tailwind transitions', 'data-transition-enter-from="opacity-0" data-transition-enter-to="opacity-100" data-transition-leave-from="opacity-100" data-transition-leave-to="opacity-0"'],
]) {
  test(`${name} toggles, closes on outside click and keeps aria-expanded in step`, async () => {
    await render('railsui-dropdown', components.RailsuiDropdown, dropdown(attributes))
    const menu = $('#menu')

    click($('#trigger'))
    await settle()
    assert.equal(menu.classList.contains('hidden'), false)
    assert.equal($('#trigger').getAttribute('aria-expanded'), 'true')

    click($('#elsewhere'))
    await settle(100)
    assert.equal(menu.classList.contains('hidden'), true)
    assert.equal($('#trigger').getAttribute('aria-expanded'), 'false')
  })

  test(`${name} moves through items with the arrow keys and returns focus on Escape`, async () => {
    await render('railsui-dropdown', components.RailsuiDropdown, dropdown(attributes))

    $('#trigger').focus()
    key('ArrowDown')
    await settle()
    assert.equal($('#menu').classList.contains('hidden'), false)
    assert.equal(document.activeElement.id, 'first')

    key('ArrowDown')
    assert.equal(document.activeElement.id, 'second')
    key('End')
    assert.equal(document.activeElement.id, 'last')
    key('ArrowDown')
    assert.equal(document.activeElement.id, 'first', 'wraps to the top')
    key('ArrowUp')
    assert.equal(document.activeElement.id, 'last', 'wraps to the bottom')

    key('Escape')
    await settle(100)
    assert.equal($('#menu').classList.contains('hidden'), true)
    assert.equal(document.activeElement.id, 'trigger')
  })
}

test('Escape leaves a closed dropdown and the focus alone', async () => {
  await render('railsui-dropdown', components.RailsuiDropdown, dropdown(''))
  $('#elsewhere').focus()
  key('Escape')
  await settle()
  assert.equal($('#menu').classList.contains('hidden'), true)
  assert.equal(document.activeElement.id, 'elsewhere')
})

test('modal opens and closes when called without an event', async () => {
  const controller = await render('railsui-modal', components.RailsuiModal, modal(''))
  controller.open()
  await settle()
  assert.equal($('#container').classList.contains('hidden'), false)
  controller.close()
  await settle()
  assert.equal($('#container').classList.contains('hidden'), true)
})

const tabs = (classes = '') => `
  <div data-controller="railsui-tabs" ${classes}>
    <nav id="list" role="navigation">
      <a id="activity" href="#" data-railsui-tabs-target="tab" data-action="click->railsui-tabs#change">Activity</a>
      <a id="account" href="#" data-railsui-tabs-target="tab" data-action="click->railsui-tabs#change">Account</a>
      <a id="billing" href="#" data-railsui-tabs-target="tab" data-action="click->railsui-tabs#change">Billing</a>
    </nav>
    <div id="panel-activity" data-railsui-tabs-target="panel">Activity</div>
    <div id="panel-account" data-railsui-tabs-target="panel">Account</div>
    <div id="panel-billing" data-railsui-tabs-target="panel">Billing</div>
  </div>`

const keydownOn = (element, name) =>
  element.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))

test('tabs set tab roles, aria-selected and a roving tabindex', async () => {
  history.replaceState(null, '', '/')
  await render('railsui-tabs', components.RailsuiTabs, tabs())

  assert.equal($('#list').getAttribute('role'), 'tablist')
  assert.equal($('#activity').getAttribute('role'), 'tab')
  assert.equal($('#panel-activity').getAttribute('role'), 'tabpanel')
  assert.equal($('#activity').getAttribute('aria-controls'), 'panel-activity')
  assert.equal($('#panel-account').getAttribute('aria-labelledby'), 'account')
  assert.equal($('#activity').getAttribute('aria-selected'), 'true')
  assert.equal($('#activity').getAttribute('tabindex'), '0')
  assert.equal($('#account').getAttribute('aria-selected'), 'false')
  assert.equal($('#account').getAttribute('tabindex'), '-1')
  assert.equal($('#panel-account').classList.contains('hidden'), true)
})

test('tabs move with the arrow keys, Home and End', async () => {
  history.replaceState(null, '', '/')
  await render('railsui-tabs', components.RailsuiTabs, tabs())

  $('#activity').focus()
  keydownOn($('#activity'), 'ArrowRight')
  assert.equal(document.activeElement.id, 'account')
  assert.equal($('#account').getAttribute('aria-selected'), 'true')
  assert.equal($('#panel-account').classList.contains('hidden'), false)
  assert.equal($('#panel-activity').classList.contains('hidden'), true)

  keydownOn($('#account'), 'End')
  assert.equal(document.activeElement.id, 'billing')
  keydownOn($('#billing'), 'ArrowRight')
  assert.equal(document.activeElement.id, 'activity', 'wraps to the first tab')
  keydownOn($('#activity'), 'ArrowLeft')
  assert.equal(document.activeElement.id, 'billing', 'wraps to the last tab')
  keydownOn($('#billing'), 'Home')
  assert.equal(document.activeElement.id, 'activity')
})

test('tabs update the hash without adding history entries', async () => {
  history.replaceState(null, '', '/')
  await render('railsui-tabs', components.RailsuiTabs, tabs())
  const { length } = history

  click($('#billing'))
  assert.equal(location.hash, '#billing')
  assert.equal(history.length, length)
})

test('tabs accept class lists spread over several lines and a missing panel', async () => {
  history.replaceState(null, '', '/')
  await render(
    'railsui-tabs',
    components.RailsuiTabs,
    `
    <div data-controller="railsui-tabs" data-railsui-tabs-active-tab="font-bold
      text-black" data-railsui-tabs-inactive-tab="text-gray-500">
      <button id="one" data-railsui-tabs-target="tab" data-action="click->railsui-tabs#change">One</button>
      <button id="two" data-railsui-tabs-target="tab" data-action="click->railsui-tabs#change">Two</button>
      <div data-railsui-tabs-target="panel">One</div>
    </div>`,
  )

  assert.equal($('#one').classList.contains('font-bold'), true)
  click($('#two'))
  assert.equal($('#two').classList.contains('text-black'), true)
})

test('tooltip shows on focus, hides on Escape and makes a span focusable', async () => {
  const controller = await render(
    'railsui-tooltip',
    components.RailsuiTooltip,
    `<span id="tip" data-controller="railsui-tooltip" data-railsui-tooltip-content-value="Hello"
      data-railsui-tooltip-delay-value="[0, 0]" data-railsui-tooltip-duration-value="[0, 0]"></span>`,
  )
  const tip = $('#tip')
  assert.equal(tip.getAttribute('tabindex'), '0')

  tip.focus()
  await settle()
  assert.equal(controller.tippy.state.isShown, true)

  key('Escape')
  await settle()
  assert.equal(controller.tippy.state.isShown, false)

  tip.setAttribute('data-railsui-tooltip-content-value', 'Changed')
  await settle()
  assert.equal(controller.tippy.props.content, 'Changed')

  tip.removeAttribute('data-controller')
  await settle()
  assert.equal(tip.hasAttribute('tabindex'), false, 'removes the tabindex it added')
})

test('tooltip leaves focusable elements alone and supports followCursor', async () => {
  const controller = await render(
    'railsui-tooltip',
    components.RailsuiTooltip,
    `<button id="tip" data-controller="railsui-tooltip" data-railsui-tooltip-content-value="Hello"
      data-railsui-tooltip-follow-cursor-value="true"></button>`,
  )
  assert.equal($('#tip').hasAttribute('tabindex'), false)
  assert.equal(controller.tippy.props.followCursor, true)
})

const reconnect = async element => {
  const { parentNode, nextSibling } = element
  element.remove()
  await settle()
  parentNode.insertBefore(element, nextSibling)
  await settle()
}

test('toggle still opens after the controller reconnects', async () => {
  await render(
    'railsui-toggle',
    components.RailsuiToggle,
    `
    <div id="toggle" data-controller="railsui-toggle">
      <button id="button" data-action="click->railsui-toggle#toggle">Toggle</button>
      <div id="toggleable" class="hidden" data-railsui-toggle-target="toggleable">Hi</div>
    </div>`,
  )
  await reconnect($('#toggle'))

  click($('#button'))
  await settle(100)
  assert.equal($('#toggleable').classList.contains('hidden'), false)
  assert.equal($('#button').getAttribute('aria-expanded'), 'true')

  key('Escape')
  await settle(100)
  assert.equal($('#toggleable').classList.contains('hidden'), true)
  assert.equal($('#button').getAttribute('aria-expanded'), 'false')
})

test('toast still toggles after the controller reconnects', async () => {
  const controller = await render(
    'railsui-toast',
    components.RailsuiToast,
    '<div id="toast" class="hidden" data-controller="railsui-toast">Saved</div>',
  )
  await reconnect($('#toast'))

  controller.toggle()
  await settle(100)
  assert.equal($('#toast').classList.contains('hidden'), false)
})

const combobox = `
  <div data-controller="railsui-combobox">
    <div id="box" tabindex="0" data-railsui-combobox-target="box" data-action="click->railsui-combobox#toggleDropdown">
      <span id="text" data-railsui-combobox-target="text"></span>
    </div>
    <div data-railsui-combobox-target="list" class="hidden">
      <input id="search" data-railsui-combobox-target="input"
        data-action="input->railsui-combobox#filter keydown->railsui-combobox#handleKeydown">
      <div id="one" class="block" data-railsui-combobox-target="option" data-action="click->railsui-combobox#selectOption">One</div>
      <div data-railsui-combobox-target="option" data-action="click->railsui-combobox#selectOption">Two</div>
    </div>
  </div>`

test('combobox gives options ids, returns focus to the box and keeps option display', async () => {
  await render('railsui-combobox', components.RailsuiCombobox, combobox)
  const options = document.querySelectorAll('[data-railsui-combobox-target="option"]')
  assert.ok(options[1].id, 'an option without an id gets one')

  click($('#box'))
  await settle()
  assert.equal(document.activeElement.id, 'search')

  keydownOn($('#search'), 'ArrowDown')
  assert.equal($('#search').getAttribute('aria-activedescendant'), options[1].id)

  $('#search').value = 'tw'
  $('#search').dispatchEvent(new dom.window.Event('input', { bubbles: true }))
  assert.equal(options[0].style.display, 'none')
  $('#search').value = ''
  $('#search').dispatchEvent(new dom.window.Event('input', { bubbles: true }))
  assert.equal(options[0].style.display, '', 'does not force display: flex')

  keydownOn($('#search'), 'Escape')
  await settle()
  assert.equal(document.activeElement.id, 'box')
})

test('combobox selects with Enter without a hidden input', async () => {
  await render('railsui-combobox', components.RailsuiCombobox, combobox)
  click($('#box'))
  await settle()
  keydownOn($('#search'), 'Enter')
  await settle()
  assert.equal($('#text').textContent, 'One')
  assert.equal(document.activeElement.id, 'box')
})

const readMore = `
  <div id="read" data-controller="railsui-read-more" data-railsui-read-more-max-length-value="5">
    <span id="body" data-railsui-read-more-target="content">Hello there, world</span>
    <button id="more" data-railsui-read-more-target="button" data-action="railsui-read-more#toggle">Read more</button>
  </div>`

test('read more sets aria-expanded and keeps the full text across reconnects', async () => {
  await render('railsui-read-more', components.RailsuiReadMore, readMore)
  assert.equal($('#body').textContent, 'Hello...')
  assert.equal($('#more').getAttribute('aria-expanded'), 'false')

  await reconnect($('#read'))
  assert.equal($('#body').textContent, 'Hello...')
  click($('#more'))
  assert.equal($('#body').textContent, 'Hello there, world')
  assert.equal($('#more').getAttribute('aria-expanded'), 'true')
})

test('read more puts the full text back before Turbo caches the page', async () => {
  await render('railsui-read-more', components.RailsuiReadMore, readMore)
  document.dispatchEvent(new dom.window.Event('turbo:before-cache'))
  assert.equal($('#body').textContent, 'Hello there, world')
})

test('range fills correctly without min and max attributes', async () => {
  await render(
    'railsui-range',
    components.RailsuiRange,
    `<div data-controller="railsui-range">
      <input id="range" type="range" value="25" data-railsui-range-target="range">
    </div>`,
  )
  assert.equal($('#range').style.getPropertyValue('--range-fill'), '25%')
})

const countUpObserver = () => {
  let intersect
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      intersect = () => callback([{ isIntersecting: true }])
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  return () => intersect()
}

test('count up shows the target straight away with reduced motion', async () => {
  const intersect = countUpObserver()
  const { matchMedia } = dom.window
  dom.window.matchMedia = query => ({ matches: query.includes('reduce') })
  try {
    await render(
      'railsui-count-up',
      components.RailsuiCountUp,
      `<span id="count" data-controller="railsui-count-up" data-railsui-count-up-target-value="1000"></span>`,
    )
    intersect()
    assert.equal($('#count').textContent, (1000).toLocaleString())
  } finally {
    dom.window.matchMedia = matchMedia
  }
})

const clipboard = `
  <div data-controller="railsui-clipboard">
    <input data-railsui-clipboard-target="content" value="secret" readonly>
    <button id="copy" data-action="click->railsui-clipboard#copy">Copy</button>
  </div>`

const withClipboard = async (clipboardApi, run) => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis.navigator, 'clipboard')
  Object.defineProperty(globalThis.navigator, 'clipboard', { value: clipboardApi, configurable: true })
  try {
    await run()
  } finally {
    if (descriptor) Object.defineProperty(globalThis.navigator, 'clipboard', descriptor)
    else delete globalThis.navigator.clipboard
  }
}

test('clipboard says Copied! only once the text is copied', async () => {
  let written
  await withClipboard({ writeText: async text => (written = text) }, async () => {
    const controller = await render('railsui-clipboard', components.RailsuiClipboard, clipboard)
    click($('#copy'))
    await settle()
    assert.equal(written, 'secret')
    assert.equal(controller.feedback.props.content, 'Copied!')
  })
})

test('clipboard reports a failure instead of throwing', async () => {
  await withClipboard(undefined, async () => {
    const controller = await render('railsui-clipboard', components.RailsuiClipboard, clipboard)
    click($('#copy'))
    await settle()
    assert.equal(controller.feedback.props.content, 'Copy failed')
  })
})

test('date range picker works out its default range when it connects', async () => {
  // Pretend the page has been open since the bundle loaded and the date moved on.
  const RealDate = Date
  const later = new RealDate(2031, 2, 10, 12).getTime()
  globalThis.Date = class extends RealDate {
    constructor(...args) {
      super(...(args.length ? args : [later]))
    }
    static now() {
      return later
    }
  }
  try {
    await render('railsui-date-range-picker', components.RailsuiDateRangePicker, datePicker(''))
    assert.equal($('#label').textContent, 'Mar 10 - Mar 17')
  } finally {
    globalThis.Date = RealDate
  }
})

test('select all works without a select-all box and follows removed rows', async () => {
  await render(
    'railsui-select-all',
    components.RailsuiSelectAll,
    `
    <div data-controller="railsui-select-all">
      <input id="one" type="checkbox" data-railsui-select-all-target="checkbox">
    </div>`,
  )
  click($('#one'))

  document.body.innerHTML = `
    <div data-controller="railsui-select-all">
      <input id="all" type="checkbox" data-railsui-select-all-target="selectAll">
      <input id="one" type="checkbox" checked data-railsui-select-all-target="checkbox">
      <input id="two" type="checkbox" data-railsui-select-all-target="checkbox">
    </div>`
  await settle()
  assert.equal($('#all').indeterminate, true)

  $('#two').remove()
  await settle()
  assert.equal($('#all').indeterminate, false)
  assert.equal($('#all').checked, true)
})

const press = (k, target = document.activeElement || document.body, type = 'keydown') =>
  target.dispatchEvent(new dom.window.KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }))

test('Escape closes only the toggle holding focus, then returns focus to its button', async () => {
  await render(
    'railsui-toggle',
    components.RailsuiToggle,
    `
    <div id="a" data-controller="railsui-toggle">
      <button id="a-btn" data-action="click->railsui-toggle#toggle">A</button>
      <div id="a-panel" class="hidden" data-railsui-toggle-target="toggleable"><a id="a-link" href="#">in A</a></div>
    </div>
    <div id="b" data-controller="railsui-toggle">
      <button id="b-btn" data-action="click->railsui-toggle#toggle">B</button>
      <div id="b-panel" class="hidden" data-railsui-toggle-target="toggleable"><a href="#">in B</a></div>
    </div>`,
  )
  click($('#a-btn'))
  click($('#b-btn'))
  await settle()
  $('#a-link').focus()
  press('Escape')
  await settle()
  assert.equal($('#a-btn').getAttribute('aria-expanded'), 'false')
  assert.equal($('#b-btn').getAttribute('aria-expanded'), 'true')
  assert.equal(document.activeElement.id, 'a-btn')
  document.activeElement.blur()
  press('Escape')
  await settle()
  assert.equal($('#b-btn').getAttribute('aria-expanded'), 'false')
})

test('modal closes on Escape without the closeWithEsc action and locks page scrolling', async () => {
  await render(
    'railsui-modal',
    components.RailsuiModal,
    `
    <div data-controller="railsui-modal">
      <button id="open" data-action="click->railsui-modal#open">Open</button>
      <div id="container" class="hidden" data-railsui-modal-target="container">
        <div class="hidden" data-railsui-modal-target="content"><button id="inside">Inside</button></div>
      </div>
    </div>`,
  )
  document.documentElement.style.overflow = 'auto'
  click($('#open'))
  await settle()
  assert.equal(document.documentElement.style.overflow, 'hidden')
  press('Escape')
  await settle()
  assert.ok($('#container').classList.contains('hidden'))
  assert.equal(document.documentElement.style.overflow, 'auto')
  document.documentElement.style.overflow = ''
})

test('select all skips disabled boxes, fires change, and ignores them for its own state', async () => {
  await render(
    'railsui-select-all',
    components.RailsuiSelectAll,
    `
    <div data-controller="railsui-select-all">
      <input id="all" type="checkbox" data-railsui-select-all-target="selectAll">
      <input id="one" type="checkbox" data-railsui-select-all-target="checkbox">
      <input id="locked" type="checkbox" disabled data-railsui-select-all-target="checkbox">
    </div>`,
  )
  let changes = 0
  $('#one').addEventListener('change', () => changes++)
  click($('#all'))
  assert.equal($('#one').checked, true)
  assert.equal($('#locked').checked, false)
  assert.equal(changes, 1)
  assert.equal($('#all').checked, true)
  assert.equal($('#all').indeterminate, false)
})

test('combobox marks the chosen option selected, not the highlighted one', async () => {
  await render(
    'railsui-combobox',
    components.RailsuiCombobox,
    `
    <div data-controller="railsui-combobox">
      <div id="box" data-railsui-combobox-target="box" data-action="click->railsui-combobox#toggleDropdown"></div>
      <input type="hidden" value="2" data-railsui-combobox-target="hiddenInput">
      <div data-railsui-combobox-target="list" class="hidden">
        <input id="search" data-railsui-combobox-target="input" data-action="keydown->railsui-combobox#handleKeydown">
        <div id="one" data-value="1" data-railsui-combobox-target="option">One <span id="c1" class="hidden" data-railsui-combobox-target="checkmark"></span></div>
        <div id="two" data-value="2" data-railsui-combobox-target="option">Two <span id="c2" class="hidden" data-railsui-combobox-target="checkmark"></span></div>
      </div>
    </div>`,
  )
  click($('#box'))
  await settle()
  assert.equal($('#search').getAttribute('aria-activedescendant'), 'one')
  assert.equal($('#one').getAttribute('aria-selected'), 'false')
  assert.equal($('#two').getAttribute('aria-selected'), 'true')
  assert.equal($('#c2').classList.contains('hidden'), false)
  press('Enter', $('#search'))
  await settle()
  assert.equal($('#one').getAttribute('aria-selected'), 'true')
  assert.equal($('#two').getAttribute('aria-selected'), 'false')
  assert.equal($('#c1').classList.contains('hidden'), false)
  assert.equal($('#c2').classList.contains('hidden'), true)
})

test('date range picker writes dates in its own format to the input', async () => {
  await render(
    'railsui-date-range-picker',
    components.RailsuiDateRangePicker,
    `<div data-controller="railsui-date-range-picker"
      data-railsui-date-range-picker-min-date-value="2023-01-01"
      data-railsui-date-range-picker-range-value='["2023-11-18", "2023-11-25"]'>
      <input id="out" type="hidden" data-railsui-date-range-picker-target="input">
    </div>`,
  )
  assert.equal($('#out').value, '2023-11-18,2023-11-25')
})

test('password toggle keeps one label and reports state with aria-pressed', async () => {
  await render(
    'railsui-password-toggle',
    components.RailsuiPasswordToggle,
    `<div data-controller="railsui-password-toggle">
      <input id="pw" type="password" data-railsui-password-toggle-target="input">
      <button id="eye" data-railsui-password-toggle-target="toggle" data-action="click->railsui-password-toggle#toggle"></button>
    </div>`,
  )
  assert.equal($('#eye').getAttribute('aria-label'), 'Show password')
  click($('#eye'))
  assert.equal($('#pw').type, 'text')
  assert.equal($('#eye').getAttribute('aria-pressed'), 'true')
  assert.equal($('#eye').getAttribute('aria-label'), 'Show password')
})

test('clipboard announces the result in a live region', async () => {
  // Node has its own navigator, which is the one the bundle sees.
  Object.defineProperty(globalThis.navigator, 'clipboard', {
    value: { writeText: async () => {} },
    configurable: true,
  })
  await render(
    'railsui-clipboard',
    components.RailsuiClipboard,
    `<div data-controller="railsui-clipboard">
      <input value="ABC" data-railsui-clipboard-target="content">
      <button id="copy" data-action="click->railsui-clipboard#copy">Copy</button>
    </div>`,
  )
  click($('#copy'))
  await settle(100)
  const region = $('#railsui-clipboard-status')
  assert.equal(region.getAttribute('role'), 'status')
  assert.equal(region.textContent, 'Copied!')
})
