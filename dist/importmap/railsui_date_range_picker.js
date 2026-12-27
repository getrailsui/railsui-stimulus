var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Controller } from "@hotwired/stimulus";
import flatpickr from "flatpickr";
const WEEK = 7 * 24 * 60 * 60 * 1e3;
const defaultRange = () => {
  const today = /* @__PURE__ */ new Date();
  return [today, new Date(today.getTime() + WEEK)];
};
class railsui_date_range_picker_default extends Controller {
  connect() {
    const range = this.hasRangeValue ? this.rangeValue : defaultRange();
    const defaultDate = range.map((date) => this.parseDate(date));
    let self = this;
    this.picker = flatpickr(this.element, {
      mode: this.modeValue,
      minDate: this.minDateValue,
      dateFormat: this.dateFormatValue,
      defaultDate,
      onChange: function(selectedDates, dateStr, instance) {
        self.setCurrentRange(instance);
      }
    });
    this.setCurrentRange(this.picker);
  }
  disconnect() {
    this.picker?.destroy();
    this.picker = null;
  }
  // `new Date('2023-11-18')` is midnight UTC, which is the previous day in
  // time zones behind UTC. Parse date-only strings as local dates instead.
  parseDate(date) {
    if (date instanceof Date) return date;
    return new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00` : date);
  }
  setCurrentRange(picker) {
    const formatDate = (date) => {
      const options = { month: "short", day: "numeric" };
      return date.toLocaleDateString("en-US", options);
    };
    const range = picker.selectedDates.map(formatDate).join(" - ");
    if (this.hasLabelTarget) {
      this.labelTarget.textContent = range;
    }
    if (this.hasInputTarget) {
      this.inputTarget.value = picker.selectedDates.map((date) => picker.formatDate(date, this.dateFormatValue)).join(",");
    }
  }
}
__publicField(railsui_date_range_picker_default, "targets", ["label", "input"]);
__publicField(railsui_date_range_picker_default, "values", {
  mode: { type: String, default: "range" },
  minDate: { type: String, default: "today" },
  dateFormat: { type: String, default: "Y-m-d" },
  // No custom default: Stimulus reports has*Value as true for any value
  // with one, which would hide whether the attribute was set.
  range: Array
});
export {
  railsui_date_range_picker_default as default
};
//# sourceMappingURL=railsui_date_range_picker.js.map
