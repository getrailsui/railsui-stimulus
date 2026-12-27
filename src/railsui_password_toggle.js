import { Controller } from '@hotwired/stimulus'

export default class extends Controller {
  static targets = ['input', 'toggle', 'iconShow', 'iconHide']

  connect() {
    this._updateUI()
  }

  toggle(event) {
    event.preventDefault()
    this.inputTarget.type = this.inputTarget.type === 'password' ? 'text' : 'password'
    this._updateUI()
  }

  _updateUI() {
    const isVisible = this.inputTarget.type === 'text'

    // A toggle button keeps one label and reports its state with aria-pressed:
    // "Show password, pressed". Changing the label too read as "Hide password,
    // pressed". A label set in the markup is kept.
    this.toggleTarget.setAttribute('aria-pressed', isVisible)
    if (!this.toggleTarget.hasAttribute('aria-label') || this._ownsLabel) {
      this.toggleTarget.setAttribute('aria-label', 'Show password')
      this._ownsLabel = true
    }

    if (this.hasIconShowTarget && this.hasIconHideTarget) {
      this.iconShowTarget.classList.toggle('hidden', isVisible)
      this.iconHideTarget.classList.toggle('hidden', !isVisible)
    }
  }
}
