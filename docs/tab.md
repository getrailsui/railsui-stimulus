# Tab

## Usage

```javascript
import { RailsuiTabs } from 'railsui-stimulus'
application.register('railsui-tabs', RailsuiTabs)
```

### Example

```html
<div
  data-controller="railsui-tabs"
  data-railsui-tabs-active-tab="py-3 px-4 border-b border-neutral-900 bg-white text-neutral-900"
  data-railsui-tabs-inactive-tab="py-3 px-4 border-b border-neutral-300 bg-white text-neutral-600"
>
  <div class="border-neutral-200 border-b text-neutral-600">
    <nav class="-mb-px flex items-center gap-0">
      <a
        href="#"
        data-railsui-tabs-target="tab"
        data-action="click->railsui-tabs#change"
        class="py-3 px-4 border-b border-neutral-900 bg-white whitespace-nowrap"
        >Activity</a
      >
      <a
        href="#"
        data-railsui-tabs-target="tab"
        data-action="click->railsui-tabs#change"
        class="py-3 px-4 border-b border-neutral-300 bg-white text-neutral-600"
        >Account</a
      >
      <a
        href="#"
        data-railsui-tabs-target="tab"
        data-action="click->railsui-tabs#change"
        class="py-3 px-4 border-b border-neutral-300 bg-white text-neutral-600"
        >Billing</a
      >
      <a
        href="#"
        data-railsui-tabs-target="tab"
        data-action="click->railsui-tabs#change"
        class="py-3 px-4 border-b border-neutral-300 bg-white text-neutral-700"
        >Team</a
      >
    </nav>
  </div>
  <div class="p-4 prose prose-neutral" data-railsui-tabs-target="panel">
    <p>Some activities...</p>
  </div>

  <div class="hidden p-4 prose prose-neutral" data-railsui-tabs-target="panel">
    <p>Account information...</p>
  </div>

  <div class="hidden p-4 prose prose-neutral" data-railsui-tabs-target="panel">
    <p>Billing information...</p>
  </div>
  <div class="hidden p-4 prose prose-neutral" data-railsui-tabs-target="panel">
    <p>Team information...</p>
  </div>
</div>
```

### Options

- `active-tab` - Classes for the active tab
- `inactive-tab` - Classes for the inactive tab

### Accessibility

- Tabs get `role="tab"`, `aria-selected` and a roving `tabindex`, so only the active tab is in the Tab order. Panels get `role="tabpanel"`.
- When all tabs share one parent, that parent gets `role="tablist"` (replacing `role="navigation"` if it had it).
- If a panel has an `id`, its tab gets `aria-controls`. If a tab has an `id`, its panel gets `aria-labelledby`.
- Left and Right arrows move to the previous and next tab, Home and End to the first and last. Add `aria-orientation="vertical"` to the tab list to use Up and Down instead.
- Roles and attributes you set yourself are left alone.

### Linking to a tab

Give a tab an `id` and the URL hash follows the open tab, so `/page#billing` opens the tab with `id="billing"`. The hash is updated with `history.replaceState`: switching tabs doesn't add history entries or scroll the page.
