import { Controller } from '@hotwired/stimulus'
import flatpickr from 'flatpickr'

const WEEK = 7 * 24 * 60 * 60 * 1000

// Today and a week from today, worked out when the picker connects. A default
// computed once at import time goes stale on long-lived pages (Turbo).
const defaultRange = () => {
  const today = new Date()
  return [today, new Date(today.getTime() + WEEK)]
}

export default class extends Controller {
  static targets = ['label', 'input']
  static values = {
    mode: { type: String, default: 'range' },
    minDate: { type: String, default: 'today' },
    dateFormat: { type: String, default: 'Y-m-d' },
    // No custom default: Stimulus reports has*Value as true for any value
    // with one, which would hide whether the attribute was set.
    range: Array,
  }

  connect() {
    // Parse the rangeValue if passed otherwise fallback to defaults (today + 1.week)
    // Add to data-controller wrapper data-railsui-date-range-picker-range-value='["2023-11-18", "2023-11-25"]' =>
    const range = this.hasRangeValue ? this.rangeValue : defaultRange()
    const defaultDate = range.map(date => this.parseDate(date))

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
    this.picker?.destroy()
    this.picker = null
  }

  // `new Date('2023-11-18')` is midnight UTC, which is the previous day in
  // time zones behind UTC. Parse date-only strings as local dates instead.
  parseDate(date) {
    if (date instanceof Date) return date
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
      // Dates in the picker's dateFormat (Y-m-d unless set), joined by commas.
      // This used to be each date's full JavaScript string, which depended on
      // the visitor's time zone. Rails parses Y-m-d directly.
      this.inputTarget.value = picker.selectedDates
        .map(date => picker.formatDate(date, this.dateFormatValue))
        .join(',')
    }

    // Do something with the server to return dates
  }
}
