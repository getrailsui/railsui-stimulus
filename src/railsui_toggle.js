import { Controller } from '@hotwired/stimulus'
import { useTransition } from 'stimulus-use'

export default class extends Controller {
  static targets = ['toggleable']

  connect() {
    useTransition(this, {
      element: this.toggleableTarget,
    })

    this._setAria(false)
    document.addEventListener('keydown', this._onKeydown)
  }

  disconnect() {
    document.removeEventListener('keydown', this._onKeydown)
  }

  // Uses enter/leave rather than stimulus-use's toggleTransition: after a
  // reconnect (Turbo restores, moved elements) toggleTransition runs twice and
  // the element never changes state.
  toggle(event) {
    const open = !this.transitioned
    this._setAria(open, event?.currentTarget)
    open ? this.enter() : this.leave()
  }

  _setAria(expanded, trigger = this.element.querySelector('[data-action*="toggle"]')) {
    if (trigger) trigger.setAttribute('aria-expanded', expanded)
    this.toggleableTarget.setAttribute('aria-hidden', (!expanded).toString())
  }

  _onKeydown = event => {
    if (event.key === 'Escape' && this.transitioned) this.toggle()
  }
}
