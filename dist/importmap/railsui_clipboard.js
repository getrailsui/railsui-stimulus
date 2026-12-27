var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Controller } from "@hotwired/stimulus";
import tippy from "tippy.js";
class railsui_clipboard_default extends Controller {
  disconnect() {
    this.feedback?.destroy();
    this.feedback = null;
  }
  async copy(event) {
    event.preventDefault();
    const element = event.currentTarget;
    const copied = await this.writeText(this.textToCopy);
    this.showFeedback(element, copied ? "Copied!" : "Copy failed");
  }
  get textToCopy() {
    const { value, innerText, textContent } = this.contentTarget;
    return value || innerText || textContent || "";
  }
  // navigator.clipboard only exists on secure pages (https or localhost) and
  // can be refused. Fall back to the older copy command, and select the text
  // so the user can copy it by hand if that fails too.
  async writeText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return this.fallbackCopy(text);
    }
  }
  fallbackCopy(text) {
    const content = this.contentTarget;
    const active = document.activeElement;
    let field = content;
    if (typeof content.select !== "function") {
      field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
    }
    let copied = false;
    try {
      field.select();
      copied = document.execCommand?.("copy") === true;
    } catch {
      copied = false;
    }
    if (field !== content) {
      field.remove();
      active?.focus?.();
    }
    return copied;
  }
  showFeedback(element, message) {
    if (!element.isConnected) return;
    this.feedback?.destroy();
    this.feedback = tippy(element, {
      content: message,
      showOnCreate: true,
      onHidden: (instance) => {
        instance.destroy();
        if (this.feedback === instance) this.feedback = null;
      }
    });
  }
}
__publicField(railsui_clipboard_default, "targets", ["content"]);
export {
  railsui_clipboard_default as default
};
//# sourceMappingURL=railsui_clipboard.js.map
