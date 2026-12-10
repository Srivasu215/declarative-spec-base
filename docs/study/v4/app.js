/* Interactive helpers for docs/study/v4 */

(function () {
    function copyTextFallback(text) {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.left = "-9999px";
        document.body.append(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        return ok;
    }

    function initCodeCopy() {
        document.querySelectorAll(".code-wrap").forEach((wrap) => {
            const head = wrap.querySelector(".code-head");
            const pre = wrap.querySelector("pre");
            if (!head || !pre || head.querySelector(".copy-btn")) return;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "copy-btn";
            btn.textContent = "Copy";
            btn.addEventListener("click", async () => {
                const text = pre.textContent || "";
                try {
                    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
                    else copyTextFallback(text);
                    btn.textContent = "Copied!";
                } catch {
                    btn.textContent = copyTextFallback(text) ? "Copied!" : "Failed";
                }
                setTimeout(() => { btn.textContent = "Copy"; }, 1400);
            });
            head.append(btn);
        });
    }

    // Build DOM elements from a JSON spec tree (matching json-to-tag v13 schema)
    function buildDomNode(node) {
        if (Array.isArray(node)) {
            const frag = document.createDocumentFragment();
            node.forEach((c) => frag.appendChild(buildDomNode(c)));
            return frag;
        }
        if (typeof node === "string" || typeof node === "number") {
            return document.createTextNode(String(node));
        }
        if (!node || typeof node !== "object" || !node.tagName) {
            return document.createTextNode("");
        }

        const el = document.createElement(String(node.tagName).toLowerCase());
        if (node.textContent !== undefined && node.textContent !== null) {
            el.textContent = String(node.textContent);
        }
        if (node.attributes && typeof node.attributes === "object") {
            for (const [k, v] of Object.entries(node.attributes)) {
                if (k === "class") el.className = String(v);
                else if (typeof v === "boolean") {
                    if (v) el.setAttribute(k, "");
                } else if (v !== undefined && v !== null) {
                    el.setAttribute(k, String(v));
                }
            }
        }
        if (Array.isArray(node.children)) {
            node.children.forEach((c) => el.appendChild(buildDomNode(c)));
        }
        return el;
    }

    function compileSpecToDom(spec) {
        const liveApi = window.ks?.jsonToTag?.buildSpecElement || window.ks?.["json-to-tag"]?.buildSpecElement;
        if (typeof liveApi === "function") {
            return { node: liveApi({ inSpec: spec }), engine: "Live @keshavsoft/json-to-tag" };
        }
        return { node: buildDomNode(spec), engine: "Built-in DOM compiler (json-to-tag compatible)" };
    }

    // 1. All 92 V2 Blueprints Explorer (used on json-types.html)
    function initJsonTypesExplorer() {
        const chipGrid = document.getElementById("jsonTypesChipGrid");
        if (!chipGrid) return;

        const searchInput = document.getElementById("jsonTypesSearch");
        const countEl = document.getElementById("jsonTypesCount");
        const previewKey = document.getElementById("jsonTypesPreviewKey");
        const previewCode = document.getElementById("jsonTypesPreviewCode");
        const filterBtns = Array.from(document.querySelectorAll("[data-type-filter]"));

        const FAMILIES = {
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

        const entries = Object.entries(FAMILIES).flatMap(([family, keys]) =>
            keys.map((key) => ({ key, family }))
        );

        let activeFamily = "all";
        let selectedKey = "tableSimple";
        let loadedSpecs = null;
        let fetchTried = false;

        async function loadSpecs() {
            if (loadedSpecs || fetchTried) return loadedSpecs;
            fetchTried = true;
            try {
                const res = await fetch("../../../json/v2/spec.json");
                if (res.ok) loadedSpecs = await res.json();
            } catch {
                loadedSpecs = null;
            }
            return loadedSpecs;
        }

        async function selectKey(key) {
            selectedKey = key;
            if (previewKey) previewKey.textContent = key;
            const specs = await loadSpecs();
            if (previewCode) {
                previewCode.textContent = specs?.[key]
                    ? JSON.stringify({ [key]: specs[key] }, null, 2)
                    : `// Serve docs over HTTP to load live JSON from ../../../json/v2/spec.json\n// Selected key: "${key}"`;
            }
            renderChips();
        }

        function renderChips() {
            const q = (searchInput?.value || "").trim().toLowerCase();
            const visible = entries.filter(({ key, family }) =>
                (activeFamily === "all" || family === activeFamily) &&
                (!q || key.toLowerCase().includes(q))
            );
            if (countEl) countEl.textContent = `Showing ${visible.length} of ${entries.length} JSON types in src/v2/spec.json`;
            chipGrid.replaceChildren();
            if (!visible.length) {
                chipGrid.textContent = "No matching keys found.";
                return;
            }
            const frag = document.createDocumentFragment();
            visible.forEach(({ key }) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = key === selectedKey ? "key-chip selected" : "key-chip";
                btn.textContent = key;
                btn.addEventListener("click", () => selectKey(key));
                frag.appendChild(btn);
            });
            chipGrid.appendChild(frag);
        }

        filterBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                activeFamily = btn.dataset.typeFilter || "all";
                filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
                renderChips();
            });
        });
        searchInput?.addEventListener("input", renderChips);

        renderChips();
        selectKey(selectedKey);
    }

    // 2. Interactive UI Usage & Example Playground (used on ui-usages.html & examples.html)
    function initPlaygrounds() {
        const PRESETS = {
            table: {
                base: {
                    shell: "tableSimple (div > table > thead > tr + tbody)",
                    cell: "buildHeader (th) & buildBodyCell (td)"
                },
                data: {
                    columns: ["Order ID", "Customer", "Total"],
                    rows: [
                        ["#1041", "Ananya", "$240"],
                        ["#1042", "Rohan", "$180"]
                    ]
                },
                build(data, useTokens) {
                    const headers = (data.columns || []).map((c) => ({
                        tagName: "th",
                        textContent: useTokens ? `\${columnName} -> ${c}` : c,
                        attributes: { class: "py-2 px-3 fw-semibold small" }
                    }));
                    if (useTokens) {
                        headers.forEach((h, i) => { h.textContent = data.columns[i]; });
                    }
                    const rows = (data.rows || []).map((r) => ({
                        tagName: "tr",
                        attributes: { class: "align-middle" },
                        children: r.map((val) => ({
                            tagName: "td",
                            textContent: String(val),
                            attributes: { class: "py-2 px-3" }
                        }))
                    }));
                    return {
                        tagName: "div",
                        attributes: { "data-role": "table-parent" },
                        children: [{
                            tagName: "table",
                            attributes: { class: "table table-hover align-middle border mb-0" },
                            children: [
                                { tagName: "thead", children: [{ tagName: "tr", attributes: { "data-role": "table-header-row" }, children: headers }] },
                                { tagName: "tbody", attributes: { "data-role": "table-body" }, children: rows }
                            ]
                        }]
                    };
                }
            },
            form: {
                base: {
                    shell: "formBase (card > form[data-role='form-body'])",
                    fields: "buildFormFieldNative_text + buildFormFieldNative_email"
                },
                data: {
                    title: "Customer Registration",
                    fields: [
                        { label: "Full Name", type: "text", placeholder: "Enter full name" },
                        { label: "Email Address", type: "email", placeholder: "name@example.com" }
                    ],
                    submitLabel: "Save Record"
                },
                build(data) {
                    const fieldNodes = (data.fields || []).map((f, idx) => ({
                        tagName: "div",
                        attributes: { style: "margin-bottom:10px;" },
                        children: [
                            { tagName: "label", textContent: f.label || "Field", attributes: { for: `field_${idx}`, style: "font-weight:600;font-size:0.84rem;" } },
                            { tagName: "input", attributes: { id: `field_${idx}`, type: f.type || "text", placeholder: f.placeholder || "", class: "form-control" } }
                        ]
                    }));
                    return {
                        tagName: "div",
                        attributes: { class: "card", style: "padding:14px;border:1px solid #cbd5e1;border-radius:10px;" },
                        children: [
                            { tagName: "h4", textContent: data.title || "Form", attributes: { style: "margin:0 0 10px;" } },
                            {
                                tagName: "form",
                                attributes: { "data-role": "form-body", onsubmit: "return false;" },
                                children: [
                                    ...fieldNodes,
                                    { tagName: "button", textContent: data.submitLabel || "Submit", attributes: { type: "button", class: "btn btn-primary" } }
                                ]
                            }
                        ]
                    };
                }
            },
            card: {
                base: {
                    shell: "cardWithHeader (card > card-header + card-body)",
                    content: "buildCardHeaderTemplate + buildCardBodyTemplate"
                },
                data: {
                    header: "JSON Blueprint Summary",
                    title: "92 Token-Free Base Specs",
                    text: "Separate fixed UI structure from dynamic records before rendering."
                },
                build(data) {
                    return {
                        tagName: "div",
                        attributes: { style: "border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;" },
                        children: [
                            { tagName: "div", textContent: data.header || "", attributes: { style: "padding:8px 12px;background:#f8fafc;border-bottom:1px solid #e2e8f0;font-weight:700;font-size:0.84rem;" } },
                            {
                                tagName: "div",
                                attributes: { style: "padding:12px;" },
                                children: [
                                    { tagName: "h4", textContent: data.title || "", attributes: { style: "margin:0 0 6px;" } },
                                    { tagName: "p", textContent: data.text || "", attributes: { style: "margin:0;color:#475569;font-size:0.86rem;" } }
                                ]
                            }
                        ]
                    };
                }
            },
            list: {
                base: {
                    shell: "listGroup (ul.list-group)",
                    item: "buildListGroupItemTemplate (li > span + span.badge)"
                },
                data: {
                    items: [
                        { label: "Tables & Search", count: "34 specs" },
                        { label: "Forms & Native Inputs", count: "37 specs" },
                        { label: "Cards & Accordions", count: "10 specs" },
                        { label: "Lists, Menus & Headers", count: "11 specs" }
                    ]
                },
                build(data) {
                    return {
                        tagName: "ul",
                        attributes: { style: "list-style:none;padding:0;margin:0;display:grid;gap:6px;" },
                        children: (data.items || []).map((item) => ({
                            tagName: "li",
                            attributes: { style: "display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.85rem;" },
                            children: [
                                { tagName: "span", textContent: item.label || "" },
                                { tagName: "span", textContent: item.count || "", attributes: { style: "background:#eff6ff;color:#1d4ed8;padding:2px 8px;border-radius:999px;font-weight:700;font-size:0.75rem;" } }
                            ]
                        }))
                    };
                }
            }
        };

        document.querySelectorAll("[data-v4-playground]").forEach((root) => {
            const presetSel = root.querySelector("[data-pg-preset]");
            const dataTa = root.querySelector("[data-pg-data]");
            const jsonPre = root.querySelector("[data-pg-json]");
            const domBox = root.querySelector("[data-pg-dom]");
            const infoEl = root.querySelector("[data-pg-info]");
            const runBtn = root.querySelector("[data-pg-run]");

            function loadPreset() {
                const p = PRESETS[presetSel?.value || "table"] || PRESETS.table;
                if (dataTa) dataTa.value = JSON.stringify(p.data, null, 2);
                render();
            }

            function render() {
                const p = PRESETS[presetSel?.value || "table"] || PRESETS.table;
                let parsed;
                try {
                    parsed = JSON.parse(dataTa?.value || "{}");
                } catch (err) {
                    if (infoEl) infoEl.textContent = `JSON error: ${err.message}`;
                    return;
                }
                const specOut = p.build(parsed);
                if (jsonPre) jsonPre.textContent = JSON.stringify(specOut, null, 2);
                const { node, engine } = compileSpecToDom(specOut);
                if (domBox) domBox.replaceChildren(node);
                if (infoEl) infoEl.textContent = `Base blueprints: ${p.base.shell} · Rendered via ${engine}`;
            }

            presetSel?.addEventListener("change", loadPreset);
            runBtn?.addEventListener("click", render);
            dataTa?.addEventListener("input", render);
            loadPreset();
        });
    }

    window.V4Docs = { compileSpecToDom };

    document.addEventListener("DOMContentLoaded", () => {
        initCodeCopy();
        initJsonTypesExplorer();
        initPlaygrounds();
    });
})();
