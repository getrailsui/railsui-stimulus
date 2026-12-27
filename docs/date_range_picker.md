# Date Range Picker

A custom date range picker built with [flatpickr.js](https://github.com/flatpickr/flatpickr). Range selected outputs to a hidden input.

## Usage

```javascript
import { RailsuiDateRangePicker } from 'railsui-stimulus'
application.register('railsui-date-range-picker', RailsuiDateRangePicker)
```

### Example

Example with custom options passed

```html
<button
  type="button"
  class="btn btn-white..."
  data-controller="railsui-date-range-picker"
  data-railsui-date-range-picker-date-format-value="m-d-Y"
  data-railsui-date-range-picker-min-date-value="<%= Date.today.year - 1 %>"
>
  <span data-railsui-date-range-picker-target="label"></span>
  <input type="hidden" data-railsui-date-range-picker-target="input" />
</button>
```

### Options

Pass these as stimulus values:

- `mode`: default: `range`
- `dateFormat`: default `Y-m-d`
- `minDate`: default `today`
- `range`: an array of two dates, for example `data-railsui-date-range-picker-range-value='["2023-11-18", "2023-11-25"]'`. Defaults to today and a week from today, worked out when the picker connects.

The `label` and `input` targets are both optional.

The `input` target receives the selected dates in `dateFormat`, joined by commas, for example `2026-12-26,2027-01-02`. Before 1.3.0 it received each date's full JavaScript string, which depended on the visitor's time zone.
