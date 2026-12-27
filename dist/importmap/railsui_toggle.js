var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Controller } from "@hotwired/stimulus";
import { useTransition } from "stimulus-use";
const openToggles = [];
const handledEscapes = /* @__PURE__ */ new WeakSet();
class railsui_toggle_default extends Controller {
  constructor() {
    super(...arguments);
    __publicField(this, "_onKeydown", (event) => {
      if (event.key !== "Escape" || !this.transitioned || handledEscapes.has(event)) return;
      const active = document.activeElement;
      const owner = openToggles.filter((toggle) => toggle.element.contains(active)).pop() || openToggles.at(-1);
      if (owner !== this) return;
      handledEscapes.add(event);
      const focusWasInside = this.element.contains(active) || active === document.body;
      this.toggle();
      const trigger = this._trigger || this.element.querySelector('[data-action*="toggle"]');
      if (focusWasInside && trigger?.isConnected) trigger.focus();
    });
  }
  connect() {
    useTransition(this, {
      element: this.toggleableTarget
    });
    this._setAria(false);
    document.addEventListener("keydown", this._onKeydown);
  }
  disconnect() {
    document.removeEventListener("keydown", this._onKeydown);
    this._forget();
  }
  // Uses enter/leave rather than stimulus-use's toggleTransition: after a
  // reconnect (Turbo restores, moved elements) toggleTransition runs twice and
  // the element never changes state.
  toggle(event) {
    const open = !this.transitioned;
    if (event?.currentTarget) this._trigger = event.currentTarget;
    this._setAria(open, event?.currentTarget);
    this._forget();
    if (open) openToggles.push(this);
    open ? this.enter() : this.leave();
  }
  _forget() {
    const index = openToggles.indexOf(this);
    if (index !== -1) openToggles.splice(index, 1);
  }
  _setAria(expanded, trigger = this.element.querySelector('[data-action*="toggle"]')) {
    if (trigger) trigger.setAttribute("aria-expanded", expanded);
    this.toggleableTarget.setAttribute("aria-hidden", (!expanded).toString());
  }
}
__publicField(railsui_toggle_default, "targets", ["toggleable"]);
export {
  railsui_toggle_default as default
};
//# sourceMappingURL=railsui_toggle.js.map
