import { Controller } from '@hotwired/stimulus'

export default class extends Controller {
  static targets = ['range']

  connect() {
    this.updateTrack() // Set initial track based on value
  }

  updateTrack() {
    // Range inputs default to min 0 and max 100 when the attributes are missing.
    const { value, min, max } = this.rangeTarget
    const low = min === '' ? 0 : Number(min)
    const high = max === '' ? 100 : Number(max)
    const percent = high > low ? ((Number(value) - low) / (high - low)) * 100 : 0
    this.rangeTarget.style.setProperty('--range-fill', `${percent}%`)
  }

  onInput() {
    this.updateTrack() // Update track when input changes
  }
}
