import { Controller } from '@hotwired/stimulus'

// Tabs with the WAI-ARIA tab pattern: role="tab"/"tabpanel"/"tablist",
// aria-selected, a roving tabindex, and Left/Right (or Up/Down with
// aria-orientation="vertical"), Home and End to move between tabs.
export default class extends Controller {
  static targets = ['tab', 'panel']

  connect() {
    this.activeTabClasses = (this.data.get('activeTab') || 'active').split(/\s+/).filter(Boolean)
    this.inactiveTabClasses = (this.data.get('inactiveTab') || 'inactive').split(/\s+/).filter(Boolean)
    this._setRoles()
    if (this.anchor) this.index = this.tabTargets.findIndex(tab => tab.id === this.anchor)
    this.showTab()
    this.element.addEventListener('keydown', this._onKeydown)
  }

  disconnect() {
    this.element.removeEventListener('keydown', this._onKeydown)
  }

  change(event) {
    event.preventDefault()

    if (event.currentTarget.dataset.index) {
      this.index = event.currentTarget.dataset.index
    } else if (event.currentTarget.dataset.id) {
      this.index = this.tabTargets.findIndex(tab => tab.id == event.currentTarget.dataset.id)
    } else {
      this.index = this.tabTargets.indexOf(event.currentTarget)
    }

    window.dispatchEvent(new CustomEvent('tsc:tab-change'))
  }

  showTab() {
    this.tabTargets.forEach((tab, index) => {
      const panel = this.panelTargets[index]
      const active = index === this.index

      tab.setAttribute('aria-selected', active)
      tab.setAttribute('tabindex', active ? '0' : '-1')

      if (active) {
        panel?.classList.remove('hidden')
        tab.classList.remove(...this.inactiveTabClasses)
        tab.classList.add(...this.activeTabClasses)

        if (tab.id) this._setHash(tab.id)
      } else {
        panel?.classList.add('hidden')
        tab.classList.remove(...this.activeTabClasses)
        tab.classList.add(...this.inactiveTabClasses)
      }
    })
  }

  get index() {
    return parseInt(this.data.get('index') || 0)
  }

  set index(value) {
    this.data.set('index', value >= 0 ? value : 0)
    this.showTab()
  }

  get anchor() {
    return document.URL.split('#').length > 1 ? document.URL.split('#')[1] : null
  }

  _onKeydown = event => {
    const tab = this.tabTargets.find(tab => tab === event.target || tab.contains(event.target))
    if (!tab || event.altKey || event.ctrlKey || event.metaKey) return

    const tabs = this.tabTargets
    const current = tabs.indexOf(tab)
    const vertical = tab.parentElement?.getAttribute('aria-orientation') === 'vertical'
    const next = vertical ? 'ArrowDown' : 'ArrowRight'
    const previous = vertical ? 'ArrowUp' : 'ArrowLeft'
    let index

    switch (event.key) {
      case next:
        index = (current + 1) % tabs.length
        break
      case previous:
        index = (current - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        index = 0
        break
      case 'End':
        index = tabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    this.index = index
    tabs[index].focus()
    window.dispatchEvent(new CustomEvent('tsc:tab-change'))
  }

  _setRoles() {
    const tabs = this.tabTargets
    const parent = tabs[0]?.parentElement
    if (parent && tabs.every(tab => tab.parentElement === parent)) {
      const role = parent.getAttribute('role')
      if (!role || role === 'navigation') parent.setAttribute('role', 'tablist')
    }

    tabs.forEach((tab, index) => {
      const panel = this.panelTargets[index]
      if (!tab.hasAttribute('role')) tab.setAttribute('role', 'tab')
      if (!panel) return
      if (!panel.hasAttribute('role')) panel.setAttribute('role', 'tabpanel')
      if (panel.id && !tab.hasAttribute('aria-controls')) tab.setAttribute('aria-controls', panel.id)
      if (tab.id && !panel.hasAttribute('aria-labelledby')) {
        panel.setAttribute('aria-labelledby', tab.id)
      }
    })
  }

  // Keep the URL linkable to the open tab without adding a history entry per
  // click or scrolling the page to the tab, which setting location.hash does.
  _setHash(id) {
    if (location.hash === `#${id}`) return
    try {
      history.replaceState(history.state, '', `#${id}`)
    } catch {
      location.hash = id
    }
  }
}
