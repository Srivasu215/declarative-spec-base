import initAddListeners from "./addListeners/index.js";
import { specState } from "./state/store.js";
import { renderSpecGrid } from "./business/renderGrid.js";

async function start() {
    initAddListeners(document.body);

    const response = await fetch("../../json/v2/spec.json");
    if (!response.ok) {
        throw new Error(`Failed to load spec.json (HTTP ${response.status})`);
    }

    const specs = await response.json();
    specState.specs = specs;
    specState.entries = Object.entries(specs);
    renderSpecGrid();
}

start().catch((error) => {
    console.error(error);
    const grid = document.getElementById("specGrid");
    if (grid) {
        grid.innerHTML = `<div class="col-12"><div class="alert alert-danger">${error.message}</div></div>`;
    }
});
