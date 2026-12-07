import MonacoEditor from "../monaco/MonacoEditor.js";
import { specState } from "../state/store.js";

function disposeAllEditors() {
    if (specState.observer) {
        specState.observer.disconnect();
        specState.observer = null;
    }

    for (const editor of specState.editors.values()) {
        editor.dispose();
    }
    specState.editors.clear();
}

const STYLE_COUNT = 12;
const DARK_STYLES = new Set([4, 8]);

function getStyleNumber(index) {
    if (specState.styleMode === "mixed") {
        return (index % STYLE_COUNT) + 1;
    }
    return Number(specState.styleMode) || 1;
}

function createSpecCard(key, index) {
    const styleNum = getStyleNumber(index);
    const prefix = `style${styleNum}`;
    const hostId = `specHost_${index}`;

    const col = document.createElement("div");
    col.className = "col";

    const card = document.createElement("div");
    card.className = `${prefix}-card`;

    const heading = document.createElement("div");
    heading.className = `${prefix}-heading`;

    if (styleNum === 7) {
        const dots = document.createElement("span");
        dots.className = "style7-dots";
        dots.innerHTML = "<i></i><i></i><i></i>";
        heading.append(dots);
    }

    const title = document.createElement("span");
    title.className = `${prefix}-title`;
    title.title = key;
    title.textContent = key;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = `${prefix}-btn`;
    copyBtn.dataset.copyKey = key;
    copyBtn.textContent = `s${styleNum} · copy`;

    heading.append(title, copyBtn);

    const body = document.createElement("div");
    body.className = `${prefix}-body`;

    const host = document.createElement("div");
    host.id = hostId;
    host.className = `${prefix}-host`;
    host.dataset.specKey = key;
    host.dataset.styleNum = String(styleNum);

    body.append(host);
    card.append(heading, body);

    if (styleNum === 5) {
        const footer = document.createElement("div");
        footer.className = "style5-footer";
        footer.innerHTML = `<span>#${index + 1} · JSON</span><span>read-only</span>`;
        card.append(footer);
    }

    col.append(card);
    return { col, host };
}

export function renderSpecGrid() {
    const grid = document.getElementById("specGrid");
    const countBadge = document.getElementById("specCountBadge");
    if (!grid) return;

    disposeAllEditors();
    grid.replaceChildren();

    const query = specState.filterText.trim().toLowerCase();
    const filtered = query
        ? specState.entries.filter(([key]) => key.toLowerCase().includes(query))
        : specState.entries;

    if (countBadge) {
        countBadge.textContent = `${filtered.length} / ${specState.entries.length} specs`;
    }

    if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "col-12 text-center text-secondary py-5";
        empty.textContent = "No matching spec keys found.";
        grid.append(empty);
        return;
    }

    const fragment = document.createDocumentFragment();
    const hostsToObserve = [];

    filtered.forEach(([key], index) => {
        const { col, host } = createSpecCard(key, index);
        fragment.append(col);
        hostsToObserve.push(host);
    });

    grid.append(fragment);

    specState.observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const host = entry.target;
            specState.observer?.unobserve(host);

            const key = host.dataset.specKey;
            const styleNum = Number(host.dataset.styleNum);
            if (!key || specState.editors.has(host.id)) continue;

            const editor = new MonacoEditor({
                elementId: host.id,
                language: "json",
                theme: DARK_STYLES.has(styleNum) ? "vs-dark" : "vs",
                value: JSON.stringify(specState.specs[key], null, 2)
            });

            specState.editors.set(host.id, editor);
            editor.initialize().catch((err) => console.error(err));
        }
    }, { rootMargin: "350px 0px" });

    for (const host of hostsToObserve) {
        specState.observer.observe(host);
    }
}
