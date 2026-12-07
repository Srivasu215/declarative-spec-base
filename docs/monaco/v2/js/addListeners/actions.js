import { specState } from "../state/store.js";
import { renderSpecGrid } from "../business/renderGrid.js";
import { copySpecByKey } from "../business/copySpec.js";

export const actions = {
    filterSpecs(event, matchElement) {
        const input = matchElement || event.target.closest("#specFilterInput");
        specState.filterText = input?.value || "";
        renderSpecGrid();
    },

    changeStyleMode(event, matchElement) {
        const select = matchElement || event.target.closest("#styleModeSelect");
        specState.styleMode = select?.value || "mixed";
        renderSpecGrid();
    },

    copySpecJson(event, matchElement) {
        const button = matchElement || event.target.closest("[data-copy-key]");
        const key = button?.dataset.copyKey;
        if (key) copySpecByKey(button, key);
    }
};

export default actions;
