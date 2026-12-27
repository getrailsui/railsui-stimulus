import { Controller } from '@hotwired/stimulus'
import { useTransition } from 'stimulus-use'

export default class extends Controller {
  static values = {
    triggerOnLoad: { type: Boolean, default: false },
  }

  connect() {
    useTransition(this, {
      element: this.element,
    })

    // Trigger toggle
    if (this.triggerOnLoadValue) {
      this.toggle()
    }
  }

  // Uses enter/leave rather than stimulus-use's toggleTransition: after a
  // reconnect toggleTransition runs twice and the toast never changes state.
  toggle() {
    this.transitioned ? this.leave() : this.enter()
  }

  hide() {
    this.leave()
  }

  disconnect() {
    this.leave()
  }
}
