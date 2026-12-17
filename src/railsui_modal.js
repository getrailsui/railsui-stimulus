import { Controller } from '@hotwired/stimulus'
import { useTransition, useClickOutside } from 'stimulus-use'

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

  open(event) {
    event.preventDefault()
    this.enableAppearance()
    this.toggleTransition()
  }

  close(event) {
    event.preventDefault()
    this.leave()
    this.disableAppearance()
  }

  clickOutside(event) {
    const action = event.target.dataset.action
    if (action == 'click->modal#open' || action == 'click->modal#open:prevent') {
      return
    }
    this.close(event)
  }

  closeWithEsc = event => {
    if (event.keyCode === 27 && !this.container.classList.contains('hidden')) {
      this.close(event)
    }
  }

  enableAppearance() {
    this.container.classList.add('bg-black/80')
    this.container.classList.remove('hidden')
  }

  disableAppearance() {
    this.container.classList.add('hidden')
    this.container.classList.remove('bg-black/80')
  }

  disconnect() {
    this.leave()
    this.disableAppearance()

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
}
