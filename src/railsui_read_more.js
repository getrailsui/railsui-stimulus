import { Controller } from '@hotwired/stimulus'

export default class extends Controller {
  static targets = ['content', 'button']
  static values = {
    maxLength: { type: Number, default: 100 },
    moreText: { type: String, default: 'Read more' },
    lessText: { type: String, default: 'Read less' },
  }

  connect() {
    this.originalText = this.contentTarget.textContent
    this.expanded = false
    this.truncate()
    document.addEventListener('turbo:before-cache', this._restore)
  }

  // Put the full text back before the page is cached or the element is moved,
  // so the next connect doesn't take the shortened text for the original.
  disconnect() {
    document.removeEventListener('turbo:before-cache', this._restore)
    this._restore()
  }

  truncate() {
    if (this.originalText.length <= this.maxLengthValue) {
      if (this.hasButtonTarget) this.buttonTarget.classList.add('hidden')
      return
    }

    if (!this.expanded) {
      this.contentTarget.textContent = this.originalText.slice(0, this.maxLengthValue) + '...'
      if (this.hasButtonTarget) this.buttonTarget.textContent = this.moreTextValue
    }
    this._setAria()
  }

  toggle() {
    this.expanded = !this.expanded

    if (this.expanded) {
      this.contentTarget.textContent = this.originalText
      if (this.hasButtonTarget) this.buttonTarget.textContent = this.lessTextValue
      this._setAria()
    } else {
      this.truncate()
    }
  }

  _setAria() {
    if (!this.hasButtonTarget) return
    this.buttonTarget.setAttribute('aria-expanded', this.expanded)
    if (this.contentTarget.id) this.buttonTarget.setAttribute('aria-controls', this.contentTarget.id)
  }

  _restore = () => {
    if (this.originalText === undefined || !this.hasContentTarget) return
    this.contentTarget.textContent = this.originalText
  }
}
