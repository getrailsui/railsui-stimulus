# Tooltip

Drop-in tooltips with the help of [tippy.js](https://atomiks.github.io/tippyjs/)

## Usage

```javascript
import { RailsuiTooltip } from 'railsui-stimulus'
application.register('railsui-tooltip', RailsuiTooltip)
```

```html
<button
  data-controller="railsui-tooltip"
  data-railsui-tooltip-content-value="Hi, from the tips of tools"
  class="underline"
>
  Hover here
</button>
<button
  data-controller="railsui-tooltip"
  data-railsui-tooltip-content-value="We raised over $1 billion to engineer the greatest tooltip of our lives. <strong>What's super cool</strong> is that HTML can be embedded into the tooltip for max emphasis."
  data-railsui-tooltip-allow-html-value="true"
  class="underline"
>
  and here
</button>
```

Tooltips open on hover and on keyboard focus, and Escape closes them. If the element can't take focus (a `span` or an icon, say), the controller gives it `tabindex="0"` so keyboard users can reach it. Changing `data-railsui-tooltip-content-value` updates the tooltip.

### Options

Pass these as Stimulus values, for example `data-railsui-tooltip-placement-value="top"`.

- `content` - The content of the tooltip. Required.
- `allowHtml` - Allow HTML elements within the tooltip content. default: `false`
- `animation` - default: `fade`
- `arrow` - default: `true`
- `delay` - `[show, hide]` in milliseconds. default: `[150, 0]`
- `duration` - `[show, hide]` in milliseconds. default: `[300, 250]`
- `followCursor` - Follow the mouse pointer. default: `false`
- `interactive` - Let the pointer move into the tooltip. default: `false`
- `interactiveBorder` - default: `15`
- `maxWidth` - default: `350`
- `offset` - `[skidding, distance]`. default: `[0, 10]`
- `placement` - default: `bottom`
- `touch` - default: `["hold", 500]`
- `zIndex` - default: `9999`
