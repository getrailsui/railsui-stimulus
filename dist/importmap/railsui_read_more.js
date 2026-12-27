var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Controller } from "@hotwired/stimulus";
class railsui_read_more_default extends Controller {
  constructor() {
    super(...arguments);
    __publicField(this, "_restore", () => {
      if (this.originalText === void 0 || !this.hasContentTarget) return;
      this.contentTarget.textContent = this.originalText;
    });
  }
  connect() {
    this.originalText = this.contentTarget.textContent;
    this.expanded = false;
    this.truncate();
    document.addEventListener("turbo:before-cache", this._restore);
  }
  // Put the full text back before the page is cached or the element is moved,
  // so the next connect doesn't take the shortened text for the original.
  disconnect() {
    document.removeEventListener("turbo:before-cache", this._restore);
    this._restore();
  }
  truncate() {
    if (this.originalText.length <= this.maxLengthValue) {
      if (this.hasButtonTarget) this.buttonTarget.classList.add("hidden");
      return;
    }
    if (!this.expanded) {
      this.contentTarget.textContent = this.originalText.slice(0, this.maxLengthValue) + "...";
      if (this.hasButtonTarget) this.buttonTarget.textContent = this.moreTextValue;
    }
    this._setAria();
  }
  toggle() {
    this.expanded = !this.expanded;
    if (this.expanded) {
      this.contentTarget.textContent = this.originalText;
      if (this.hasButtonTarget) this.buttonTarget.textContent = this.lessTextValue;
      this._setAria();
    } else {
      this.truncate();
    }
  }
  _setAria() {
    if (!this.hasButtonTarget) return;
    this.buttonTarget.setAttribute("aria-expanded", this.expanded);
    if (this.contentTarget.id) this.buttonTarget.setAttribute("aria-controls", this.contentTarget.id);
  }
}
__publicField(railsui_read_more_default, "targets", ["content", "button"]);
__publicField(railsui_read_more_default, "values", {
  maxLength: { type: Number, default: 100 },
  moreText: { type: String, default: "Read more" },
  lessText: { type: String, default: "Read less" }
});
export {
  railsui_read_more_default as default
};
//# sourceMappingURL=railsui_read_more.js.map
