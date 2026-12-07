import { specState } from "../state/store.js";

function fallbackCopy(text) {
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

export async function copySpecByKey(button, key) {
    const value = specState.specs[key];
    if (!button || value === undefined) return;

    const text = JSON.stringify({ [key]: value }, null, 2);
    const original = button.textContent;

    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
        } else if (!fallbackCopy(text)) {
            throw new Error("Copy failed");
        }
        button.textContent = "Copied";
    } catch {
        button.textContent = fallbackCopy(text) ? "Copied" : "Failed";
    }

    setTimeout(() => {
        button.textContent = original;
    }, 1400);
}
