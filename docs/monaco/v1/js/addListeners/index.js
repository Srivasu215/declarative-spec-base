import bindings from "./bindings.json" with { type: "json" };
import actions from "./actions.js";

export function initAddListeners(container = document.body) {
    const bindEvents = window.ks?.domPrimitive?.bindings?.bindEvents || window.ks?.bindEvents;

    if (typeof bindEvents !== "function") {
        throw new Error("dom-primitive-bindings (bindEvents) is unavailable on window.ks.");
    }

    return bindEvents(container, bindings, actions);
}

export default initAddListeners;
