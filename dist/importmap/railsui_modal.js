var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Controller } from "@hotwired/stimulus";
import { useTransition, useClickOutside } from "stimulus-use";
class railsui_modal_default extends Controller {
  constructor() {
    super(...arguments);
    __publicField(this, "closeWithEsc", (event) => {
      if (event.keyCode === 27 && !this.container.classList.contains("hidden")) {
        this.close(event);
      }
    });
    __publicField(this, "_onTeleportedClick", (event) => {
      if (event.target.closest(
        `[data-action*="${this.identifier}#close"]:not([data-action*="#closeWithEsc"])`
      )) {
        this.close(event);
      }
    });
  }
  connect() {
    this.container = this.containerTarget;
    this.content = this.contentTarget;
    if (this.teleportValue && this.container.parentNode !== document.body) {
      this.teleport();
    }
    useTransition(this, {
      element: this.content
    });
    useClickOutside(this, {
      element: this.content
    });
  }
  open(event) {
    event.preventDefault();
    this.enableAppearance();
    this.toggleTransition();
  }
  close(event) {
    event.preventDefault();
    this.leave();
    this.disableAppearance();
  }
  clickOutside(event) {
    const action = event.target.dataset.action;
    if (action == "click->modal#open" || action == "click->modal#open:prevent") {
      return;
    }
    this.close(event);
  }
  enableAppearance() {
    this.container.classList.add("bg-black/80");
    this.container.classList.remove("hidden");
  }
  disableAppearance() {
    this.container.classList.add("hidden");
    this.container.classList.remove("bg-black/80");
  }
  disconnect() {
    this.leave();
    this.disableAppearance();
    if (this.teleported) this.restore();
  }
  teleport() {
    this.originalParent = this.container.parentNode;
    this.originalNextSibling = this.container.nextSibling;
    document.body.appendChild(this.container);
    this.teleported = true;
    this.container.addEventListener("click", this._onTeleportedClick);
    window.addEventListener("keyup", this.closeWithEsc);
  }
  restore() {
    this.container.removeEventListener("click", this._onTeleportedClick);
    window.removeEventListener("keyup", this.closeWithEsc);
    const sibling = this.originalNextSibling;
    this.originalParent.insertBefore(
      this.container,
      sibling?.parentNode === this.originalParent ? sibling : null
    );
    this.teleported = false;
  }
}
__publicField(railsui_modal_default, "targets", ["container", "content"]);
__publicField(railsui_modal_default, "values", {
  teleport: { type: Boolean, default: false }
});
export {
  railsui_modal_default as default
};
//# sourceMappingURL=railsui_modal.js.map
