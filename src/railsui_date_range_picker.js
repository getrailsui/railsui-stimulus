import { Controller } from '@hotwired/stimulus'
import flatpickr from 'flatpickr'

const currentDate = new Date()
const oneWeekLater = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000)

export default class extends Controller {
  static targets = ['label', 'input']
  static values = {
    mode: { type: String, default: 'range' },
    minDate: { type: String, default: 'today' },
    dateFormat: { type: String, default: 'Y-m-d' },
    range: {
      type: Array,
      default: [currentDate, oneWeekLater],
    },
  }

  connect() {
    // Parse the rangeValue if passed otherwise fallback to defaults (today + 1.week)
    // Add to data-controller wrapper data-date-range-picker-range-value='["2023-11-18", "2023-11-25"]' =>
    const defaultDate = this.rangeValue.map(date => this.parseDate(date))

    let self = this
    this.picker = flatpickr(this.element, {
      mode: this.modeValue,
      minDate: this.minDateValue,
      dateFormat: this.dateFormatValue,
      defaultDate,
      onChange: function (selectedDates, dateStr, instance) {
        self.setCurrentRange(instance)
      },
    })

    this.setCurrentRange(this.picker)
  }

  disconnect() {
    this.picker.destroy()
  }

  // `new Date('2023-11-18')` is midnight UTC, which is the previous day in
  // time zones behind UTC. Parse date-only strings as local dates instead.
  parseDate(date) {
    return new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00` : date)
  }

  setCurrentRange(picker) {
    const formatDate = date => {
      const options = { month: 'short', day: 'numeric' }
      return date.toLocaleDateString('en-US', options)
    }

    const range = picker.selectedDates.map(formatDate).join(' - ')

    if (this.hasLabelTarget) {
      this.labelTarget.textContent = range
    }

    if (this.hasInputTarget) {
      // Update formatting to match your data type needs
      // See: https://flatpickr.js.org/options/
      this.inputTarget.value = picker.selectedDates
    }

    // Do something with the server to return dates
  }
}
