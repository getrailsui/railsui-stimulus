var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Controller } from "@hotwired/stimulus";
import { useTransition } from "stimulus-use";
const ITEMS = 'a[href], button:not([disabled]), [role="menuitem"], input:not([disabled]), [tabindex]:not([tabindex="-1"])';
class railsui_dropdown_default extends Controller {
  constructor() {
    super(...arguments);
    __publicField(this, "_onKeydown", (event) => {
      const inside = this.element.contains(document.activeElement);
      if (event.key === "Escape") {
        if (this.isOpen) this.close({ focusTrigger: inside });
        return;
      }
      if (!inside) return;
      const items = this._items();
      const index = items.indexOf(document.activeElement);
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          if (!this.isOpen) this.open();
          this._focus(items, index < 0 ? 0 : index + 1);
          break;
        case "ArrowUp":
          if (!this.isOpen) return;
          event.preventDefault();
          this._focus(items, index < 0 ? items.length - 1 : index - 1);
          break;
        case "Home":
          if (!this.isOpen || index < 0) return;
          event.preventDefault();
          this._focus(items, 0);
          break;
        case "End":
          if (!this.isOpen || index < 0) return;
          event.preventDefault();
          this._focus(items, items.length - 1);
          break;
      }
    });
    __publicField(this, "_onFocusout", (event) => {
      if (this.isOpen && event.relatedTarget && !this.element.contains(event.relatedTarget)) this.close();
    });
  }
  connect() {
    this._custom = ["enter-from", "enter-active", "enter-to"].some((name) => this.menuTarget.hasAttribute(`data-transition-${name}`));
    if (this._custom) useTransition(this, { element: this.menuTarget });
    this._trigger = this.element.querySelector('[data-action*="toggle"]');
    if (this._trigger) {
      this._trigger.setAttribute("aria-haspopup", "true");
      this._trigger.setAttribute("aria-expanded", "false");
    }
    this.menuTarget.setAttribute("aria-hidden", "true");
    document.addEventListener("keydown", this._onKeydown);
    this.element.addEventListener("focusout", this._onFocusout);
  }
  disconnect() {
    document.removeEventListener("keydown", this._onKeydown);
    this.element.removeEventListener("focusout", this._onFocusout);
    this._animation?.cancel();
  }
  get isOpen() {
    return !this.menuTarget.classList.contains("hidden");
  }
  toggle() {
    this.isOpen ? this.close() : this.open();
  }
  open() {
    if (this.isOpen) return;
    this._custom ? this.enter() : this._animateIn();
    this._setAria(true);
  }
  close({ focusTrigger = false } = {}) {
    if (!this.isOpen) return;
    this._custom ? this.leave() : this._animateOut();
    this._setAria(false);
    if (focusTrigger) this._trigger?.focus();
  }
  hide(event) {
    if (!this.element.contains(event.target)) this.close();
  }
  _items() {
    return [...this.menuTarget.querySelectorAll(ITEMS)].filter((item) => !item.closest("[hidden]"));
  }
  _focus(items, index) {
    if (!items.length) return;
    items[(index + items.length) % items.length].focus();
  }
  get _reducedMotion() {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  }
  _animateIn() {
    this._animation?.cancel();
    this.menuTarget.classList.remove("hidden");
    if (this._reducedMotion || !this.menuTarget.animate) return;
    this._animation = this.menuTarget.animate(
      [{ opacity: 0, transform: "scale(0.95)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: 100, easing: "ease-out" }
    );
  }
  _animateOut() {
    this._animation?.cancel();
    if (this._reducedMotion || !this.menuTarget.animate) {
      this.menuTarget.classList.add("hidden");
      return;
    }
    this._animation = this.menuTarget.animate(
      [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.95)" }],
      { duration: 75, easing: "ease-in" }
    );
    this._animation.onfinish = () => this.menuTarget.classList.add("hidden");
  }
  _setAria(expanded) {
    if (this._trigger) this._trigger.setAttribute("aria-expanded", expanded);
    this.menuTarget.setAttribute("aria-hidden", !expanded);
  }
}
__publicField(railsui_dropdown_default, "targets", ["menu"]);
export {
  railsui_dropdown_default as default
};
//# sourceMappingURL=railsui_dropdown.js.map
