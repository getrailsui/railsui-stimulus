import { Controller } from '@hotwired/stimulus'

export default class extends Controller {
  static targets = ['checkbox', 'selectAll']

  connect() {
    this.updateSelectAllState()
  }

  selectAllTargetConnected(element) {
    element.addEventListener('change', this.selectAll)
  }

  selectAllTargetDisconnected(element) {
    element.removeEventListener('change', this.selectAll)
  }

  // Rows added or removed later (Turbo Streams, pagination) change the
  // select-all state too, so recount when that happens.
  checkboxTargetConnected(element) {
    element.addEventListener('change', this.updateSelectAllState)
    this.updateSelectAllState()
  }

  checkboxTargetDisconnected(element) {
    element.removeEventListener('change', this.updateSelectAllState)
    this.updateSelectAllState()
  }

  selectAll = () => {
    if (!this.hasSelectAllTarget) return
    const isChecked = this.selectAllTarget.checked
    // Disabled boxes keep their state. Boxes that change fire `change`, so
    // other code listening to them (counters, bulk-action bars) hears it.
    this.enabledCheckboxes.forEach(checkbox => {
      if (checkbox.checked === isChecked) return
      checkbox.checked = isChecked
      checkbox.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }

  get enabledCheckboxes() {
    return this.checkboxTargets.filter(checkbox => !checkbox.disabled)
  }

  updateSelectAllState = () => {
    if (!this.hasSelectAllTarget) return
    const boxes = this.enabledCheckboxes
    const checkedCount = boxes.filter(checkbox => checkbox.checked).length
    if (checkedCount === 0) {
      this.selectAllTarget.checked = false
      this.selectAllTarget.indeterminate = false
    } else if (checkedCount === boxes.length) {
      this.selectAllTarget.checked = true
      this.selectAllTarget.indeterminate = false
    } else {
      this.selectAllTarget.checked = false
      this.selectAllTarget.indeterminate = true
    }
  }
}
