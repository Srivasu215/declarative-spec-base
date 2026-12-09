// Interactive helpers for declarative-spec-base Study V2 documentation

function fallbackCopyText(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
}

async function copyString(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
    }
    return fallbackCopyText(text);
}

function initCopyButtons() {
    document.addEventListener("click", async (event) => {
        const btn = event.target.closest("[data-copy-target]");
        if (!btn) return;

        const targetId = btn.dataset.copyTarget;
        const target = document.getElementById(targetId);
        if (!target) return;

        const original = btn.textContent;
        try {
            const ok = await copyString(target.textContent || "");
            btn.textContent = ok ? "Copied!" : "Failed";
        } catch {
            btn.textContent = fallbackCopyText(target.textContent || "") ? "Copied!" : "Failed";
        }

        setTimeout(() => {
            btn.textContent = original;
        }, 1400);
    });
}

function initCatalogExplorer() {
    const grid = document.getElementById("catalogChipGrid");
    if (!grid) return;

    const searchInput = document.getElementById("catalogSearch");
    const countLabel = document.getElementById("catalogCount");
    const filterButtons = Array.from(document.querySelectorAll("[data-family-filter]"));
    const previewTitle = document.getElementById("inspectorKeyName");
    const previewCode = document.getElementById("inspectorJsonCode");

    const CATALOG_FAMILIES = {
        tables: [
            "buildHeader", "tableSearchBar", "buildBodyTr", "buildColGroup",
            "tableHeaderClickable", "buildFooter", "buildBodyCell", "button",
            "buttonCell", "optionsButtonCell", "emptyCell", "headerSerialCell",
            "colGroupForSerial", "colGroupForOption", "headerForOption",
            "tdWithButtonSaveWarning", "tableSearch", "tableWithSearch",
            "tableSimple", "tableWithFooter", "tableBodyOnly", "tableBodyOnly1",
            "tableFooterOnly", "tableHeaderOnly", "tableHeaderOnly1",
            "tableHeaderAndFooter", "optionsEditButtonCell",
            "optionsDeleteButtonCell", "headerForEditOption",
            "headerForDeleteOption", "colGroupForEditOption",
            "colGroupForDeleteOption", "tableWithFooterParent",
            "tableWithSearchAndFooter"
        ],
        forms: [
            "buildOption", "buildSelect", "buildDataList", "buildFormField",
            "selectBase", "dataListBase", "dataListSimple", "selectOptionsOnlyBase",
            "searchInputBase", "formBase", "formSimple", "searchToolbar",
            "searchLabel", "searchHelper", "searchInput",
            "buildFormFieldNative_hidden", "buildFormFieldNative_text",
            "buildFormFieldNative_search", "buildFormFieldNative_tel",
            "buildFormFieldNative_url", "buildFormFieldNative_email",
            "buildFormFieldNative_password", "buildFormFieldNative_date",
            "buildFormFieldNative_month", "buildFormFieldNative_week",
            "buildFormFieldNative_time", "buildFormFieldNative_datetime_local",
            "buildFormFieldNative_number", "buildFormFieldNative_range",
            "buildFormFieldNative_color", "buildFormFieldNative_checkbox",
            "buildFormFieldNative_radio", "buildFormFieldNative_file",
            "buildFormFieldNative_submit", "buildFormFieldNative_image",
            "buildFormFieldNative_reset", "buildFormFieldNative_button"
        ],
        cards: [
            "accordionSimple", "accordionFlush", "buildAccordionItem",
            "cardSimple", "cardWithHeader", "cardWithFooter", "cardImageTop",
            "buildCardBodyTemplate", "buildCardHeaderTemplate", "buildCardFooterTemplate"
        ],
        lists: [
            "listSimple", "listGroup", "listOrdered", "menuSimple",
            "menuCardsBase", "buildListItemTemplate", "buildListGroupItemTemplate",
            "buildMenuItemTemplate", "buildMenuCardItemTemplate",
            "bootstrapHeader", "headerBase"
        ]
    };

    const allEntries = Object.entries(CATALOG_FAMILIES).flatMap(([family, keys]) =>
        keys.map((key) => ({ key, family }))
    );

    let activeFamily = "all";
    let selectedKey = "tableSimple";
    let loadedSpecs = null;
    let loadAttempted = false;

    async function ensureSpecsLoaded() {
        if (loadedSpecs || loadAttempted) return loadedSpecs;
        loadAttempted = true;
        try {
            const res = await fetch("../../json/v2/spec.json");
            if (res.ok) {
                loadedSpecs = await res.json();
            }
        } catch {
            loadedSpecs = null;
        }
        return loadedSpecs;
    }

    async function showBlueprint(key) {
        selectedKey = key;
        if (previewTitle) previewTitle.textContent = key;

        const specs = await ensureSpecsLoaded();
        if (previewCode) {
            if (specs && specs[key]) {
                previewCode.textContent = JSON.stringify({ [key]: specs[key] }, null, 2);
            } else {
                previewCode.textContent =
`// Serve the docs folder over HTTP (for example: npx serve docs)
// to load live JSON from ../../json/v2/spec.json.
// Selected blueprint key: "${key}"
// Or open the Monaco Gallery to inspect and copy all 92 entries.`;
            }
        }
        renderChips();
    }

    function renderChips() {
        const q = (searchInput?.value || "").trim().toLowerCase();
        const filtered = allEntries.filter(({ key, family }) => {
            const familyMatch = activeFamily === "all" || family === activeFamily;
            const queryMatch = !q || key.toLowerCase().includes(q);
            return familyMatch && queryMatch;
        });

        if (countLabel) {
            countLabel.textContent = `Showing ${filtered.length} of ${allEntries.length} V2 blueprints`;
        }

        grid.replaceChildren();
        if (filtered.length === 0) {
            const empty = document.createElement("span");
            empty.style.color = "#64748b";
            empty.style.fontSize = "0.86rem";
            empty.textContent = "No matching blueprint keys found.";
            grid.appendChild(empty);
            return;
        }

        const frag = document.createDocumentFragment();
        for (const { key } of filtered) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = key === selectedKey ? "key-chip selected" : "key-chip";
            btn.textContent = key;
            btn.addEventListener("click", () => showBlueprint(key));
            frag.appendChild(btn);
        }
        grid.appendChild(frag);
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            activeFamily = btn.dataset.familyFilter || "all";
            filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
            renderChips();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("input", renderChips);
    }

    renderChips();
    showBlueprint(selectedKey);
}

document.addEventListener("DOMContentLoaded", () => {
    initCopyButtons();
    initCatalogExplorer();
});
