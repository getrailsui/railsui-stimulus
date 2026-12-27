import { Controller } from '@hotwired/stimulus'
import { useTransition, useClickOutside } from 'stimulus-use'

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

// Backdrop used when the container has no background of its own. The
// `bg-black/80` class is still added for apps that generate it, but Tailwind
// never scans node_modules, so most apps don't have that class.
const BACKDROP = 'rgb(0 0 0 / 0.8)'

// Page scrolling is locked while any modal is open. Count them so closing one
// of two stacked modals doesn't unlock the page under the other.
let scrollLocks = 0
let savedOverflow = ''
const lockScroll = () => {
  if (scrollLocks++ === 0) {
    savedOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
  }
}
const unlockScroll = () => {
  if (scrollLocks === 0) return
  if (--scrollLocks === 0) document.documentElement.style.overflow = savedOverflow
}

export default class extends Controller {
  static targets = ['container', 'content']
  static values = {
    teleport: { type: Boolean, default: false },
  }

  connect() {
    // Hold on to the elements: once teleported they're outside of this
    // controller's scope, so target lookups can no longer find them.
    this.container = this.containerTarget
    this.content = this.contentTarget

    if (!this.container.hasAttribute('role') && !this.content.hasAttribute('role')) {
      this.container.setAttribute('role', 'dialog')
    }

    // Teleport to body if enabled
    if (this.teleportValue && this.container.parentNode !== document.body) {
      this.teleport()
    }

    useTransition(this, {
      element: this.content,
    })

    useClickOutside(this, {
      element: this.content,
    })
  }

  get isOpen() {
    return !this.container.classList.contains('hidden')
  }

  open(event) {
    event?.preventDefault()
    if (!this.isOpen) {
      const active = document.activeElement
      this._returnFocus = active && active !== document.body ? active : event?.currentTarget
    }
    this.enableAppearance()
    this.enter()
    this._trapFocus()
  }

  close(event) {
    event?.preventDefault()
    const wasOpen = this.isOpen
    this.leave()
    this.disableAppearance()
    this._releaseFocus(wasOpen)
  }

  clickOutside(event) {
    const opener = event.target.closest?.('[data-action]')
    if (opener && opener.dataset.action.includes(`${this.identifier}#open`)) return
    this.close(event)
  }

  closeWithEsc = event => {
    if ((event.key === 'Escape' || event.keyCode === 27) && this.isOpen) {
      this.close(event)
    }
  }

  enableAppearance() {
    if (!this._scrollLocked) {
      lockScroll()
      this._scrollLocked = true
    }
    this.container.classList.add('bg-black/80')
    this.container.classList.remove('hidden')
    if (!this._inlineBackdrop && this._hasNoBackground()) {
      this.container.style.backgroundColor = BACKDROP
      this._inlineBackdrop = true
    }
  }

  disableAppearance() {
    if (this._scrollLocked) {
      unlockScroll()
      this._scrollLocked = false
    }
    this.container.classList.add('hidden')
    this.container.classList.remove('bg-black/80')
    if (this._inlineBackdrop) {
      this.container.style.backgroundColor = ''
      this._inlineBackdrop = false
    }
  }

  disconnect() {
    this.leave()
    this.disableAppearance()
    this._releaseFocus(false)

    if (this.teleported) this.restore()
  }

  teleport() {
    // Store original position for cleanup
    this.originalParent = this.container.parentNode
    this.originalNextSibling = this.container.nextSibling

    document.body.appendChild(this.container)
    this.teleported = true

    // Stimulus doesn't handle data-action attributes outside of the
    // controller's element, so close actions are handled here instead.
    this.container.addEventListener('click', this._onTeleportedClick)
    window.addEventListener('keyup', this.closeWithEsc)
  }

  restore() {
    this.container.removeEventListener('click', this._onTeleportedClick)
    window.removeEventListener('keyup', this.closeWithEsc)

    const sibling = this.originalNextSibling
    this.originalParent.insertBefore(
      this.container,
      sibling?.parentNode === this.originalParent ? sibling : null,
    )
    this.teleported = false
  }

  _onTeleportedClick = event => {
    if (
      event.target.closest(
        `[data-action*="${this.identifier}#close"]:not([data-action*="#closeWithEsc"])`,
      )
    ) {
      this.close(event)
    }
  }

  // Focus management: move focus into the dialog on open, keep Tab and
  // Shift+Tab inside it while open, and give focus back to whatever opened it.
  _trapFocus() {
    document.removeEventListener('keydown', this._onKeydown)
    document.addEventListener('keydown', this._onKeydown)
    if (!this.content.contains(document.activeElement)) this._focusFirst()
  }

  _releaseFocus(restore) {
    document.removeEventListener('keydown', this._onKeydown)
    const target = this._returnFocus
    this._returnFocus = null
    if (restore && target?.isConnected && typeof target.focus === 'function') target.focus()
  }

  _focusable() {
    return [...this.content.querySelectorAll(FOCUSABLE)].filter(
      element => !element.closest('[hidden]'),
    )
  }

  _focusFirst() {
    const target = this.content.querySelector('[autofocus]') || this._focusable()[0]
    if (target) {
      target.focus()
    } else {
      if (!this.content.hasAttribute('tabindex')) this.content.setAttribute('tabindex', '-1')
      this.content.focus()
    }
  }

  _onKeydown = event => {
    if (!this.isOpen) return
    // Escape closes the modal whether or not the markup has the closeWithEsc
    // action. That action still works: by its keyup the modal is closed.
    if (event.key === 'Escape' && !event.defaultPrevented) {
      this.close(event)
      return
    }
    if (event.key !== 'Tab') return
    const items = this._focusable()
    const active = document.activeElement
    if (!items.length) {
      event.preventDefault()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    if (!this.content.contains(active)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    } else if (event.shiftKey && active === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  _hasNoBackground() {
    const color = getComputedStyle(this.container).backgroundColor
    return !color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)'
  }
}
