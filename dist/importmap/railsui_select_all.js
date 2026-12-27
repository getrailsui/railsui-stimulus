var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Controller } from "@hotwired/stimulus";
class railsui_select_all_default extends Controller {
  constructor() {
    super(...arguments);
    __publicField(this, "selectAll", () => {
      if (!this.hasSelectAllTarget) return;
      const isChecked = this.selectAllTarget.checked;
      this.enabledCheckboxes.forEach((checkbox) => {
        if (checkbox.checked === isChecked) return;
        checkbox.checked = isChecked;
        checkbox.dispatchEvent(new Event("change", { bubbles: true }));
      });
    });
    __publicField(this, "updateSelectAllState", () => {
      if (!this.hasSelectAllTarget) return;
      const boxes = this.enabledCheckboxes;
      const checkedCount = boxes.filter((checkbox) => checkbox.checked).length;
      if (checkedCount === 0) {
        this.selectAllTarget.checked = false;
        this.selectAllTarget.indeterminate = false;
      } else if (checkedCount === boxes.length) {
        this.selectAllTarget.checked = true;
        this.selectAllTarget.indeterminate = false;
      } else {
        this.selectAllTarget.checked = false;
        this.selectAllTarget.indeterminate = true;
      }
    });
  }
  connect() {
    this.updateSelectAllState();
  }
  selectAllTargetConnected(element) {
    element.addEventListener("change", this.selectAll);
  }
  selectAllTargetDisconnected(element) {
    element.removeEventListener("change", this.selectAll);
  }
  // Rows added or removed later (Turbo Streams, pagination) change the
  // select-all state too, so recount when that happens.
  checkboxTargetConnected(element) {
    element.addEventListener("change", this.updateSelectAllState);
    this.updateSelectAllState();
  }
  checkboxTargetDisconnected(element) {
    element.removeEventListener("change", this.updateSelectAllState);
    this.updateSelectAllState();
  }
  get enabledCheckboxes() {
    return this.checkboxTargets.filter((checkbox) => !checkbox.disabled);
  }
}
__publicField(railsui_select_all_default, "targets", ["checkbox", "selectAll"]);
export {
  railsui_select_all_default as default
};
//# sourceMappingURL=railsui_select_all.js.map
