import { Controller } from '@hotwired/stimulus'
import tippy from 'tippy.js'

// One polite live region for the page, visually hidden, so screen readers hear
// "Copied!" or "Copy failed" as well as seeing the tooltip.
const announce = message => {
  let region = document.getElementById('railsui-clipboard-status')
  if (!region) {
    region = document.createElement('div')
    region.id = 'railsui-clipboard-status'
    region.setAttribute('role', 'status')
    region.setAttribute('aria-live', 'polite')
    Object.assign(region.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: '0',
    })
    document.body.appendChild(region)
  }
  region.textContent = ''
  setTimeout(() => {
    region.textContent = message
  }, 50)
}

export default class extends Controller {
  static targets = ['content']

  disconnect() {
    this.feedback?.destroy()
    this.feedback = null
  }

  async copy(event) {
    event.preventDefault()
    const element = event.currentTarget
    const copied = await this.writeText(this.textToCopy)
    const message = copied ? 'Copied!' : 'Copy failed'
    announce(message)
    this.showFeedback(element, message)
  }

  get textToCopy() {
    const { value, innerText, textContent } = this.contentTarget
    return value || innerText || textContent || ''
  }

  // navigator.clipboard only exists on secure pages (https or localhost) and
  // can be refused. Fall back to the older copy command, and select the text
  // so the user can copy it by hand if that fails too.
  async writeText(text) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return this.fallbackCopy(text)
    }
  }

  fallbackCopy(text) {
    const content = this.contentTarget
    const active = document.activeElement
    let field = content
    if (typeof content.select !== 'function') {
      field = document.createElement('textarea')
      field.value = text
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
    }

    let copied = false
    try {
      field.select()
      copied = document.execCommand?.('copy') === true
    } catch {
      copied = false
    }

    if (field !== content) {
      field.remove()
      active?.focus?.()
    }
    return copied
  }

  showFeedback(element, message) {
    if (!element.isConnected) return
    this.feedback?.destroy()
    this.feedback = tippy(element, {
      content: message,
      showOnCreate: true,
      onHidden: instance => {
        instance.destroy()
        if (this.feedback === instance) this.feedback = null
      },
    })
  }
}
