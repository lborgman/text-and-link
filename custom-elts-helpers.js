// @ts-check
/*
    To silence the linter you can use this JSDoc workaround:

/**
 * @type {{
 *   withSafeInit: (
 *     BaseClass: CustomElementConstructor,
 *     initMethodName?: string
 *   ) => CustomElementConstructor
 * }}
 * / <-- fix this, of course
const modCustElts = await import("custom-elts-helpers");
*/

/**
 * A mixin that defers initialization until the element is truly visible.
 * @param {CustomElementConstructor} BaseClass - The class to extend from (e.g., HTMLElement)
 * @param {string} initMethodName - The name of the method to call when visible
 */
export const withSafeInit = (BaseClass = HTMLElement, initMethodName = 'onVisibleInit') => {
    return class extends BaseClass {
        connectedCallback() {
            // Call the base class callback if it defines one.
            // Safari?
            const basePrototype = /** @type {HTMLElement & { connectedCallback?: () => void }} */ (BaseClass.prototype);
            if (typeof basePrototype.connectedCallback === 'function') {
                basePrototype.connectedCallback.call(this);
            }

            // 1. Yield to the browser to calculate layout and styles
            requestAnimationFrame(() => {
                const isReadyForInit = this.checkVisibility({
                    opacityProperty: true,
                    visibilityProperty: true,
                    contentVisibilityProperty: true
                });

                if (!isReadyForInit) {
                    this.#waitForVisibility();
                    return;
                }

                this.#triggerInit();
            });
        }

        #triggerInit() {
            // 2. Dynamically call the generalized initialization function
            if (typeof this[initMethodName] === 'function') {
                this[initMethodName]();
            } else {
                console.warn(`SafeInit: Expected method "${initMethodName}" to be defined on`, this);
            }
        }

        #waitForVisibility() {
            const observer = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    this.#triggerInit();
                    observer.disconnect();
                }
            });
            observer.observe(this);
        }
    };
};

/**
 * Is extending built-in elements supported.
 * The only current browser that does not support it is Safari!
 * @returns {boolean}
 */
function supportsCustomizedBuiltIns() {
    if (!window.customElements) return false;

    const tagName = 'feature-detect-div';
    if (!customElements.get(tagName)) {
        try {
            class FeatureDetectDiv extends HTMLDivElement { }
            customElements.define(tagName, FeatureDetectDiv, { extends: 'div' });
        } catch(err) {
            console.error(err);
            return false;
        }
    }

    const el = document.createElement('div', { is: tagName });
    const Constructor = customElements.get(tagName);
    if (!Constructor) return false;
    return el instanceof /** @type {Function} */ (Constructor);
}

if (!supportsCustomizedBuiltIns()) {
    console.error('Browser does not support customized built-in elements.');
    // Show fallback UI or abort initialization
    throw Error('Safari does not support customized built-in elements.');
} else {
    // console.log('Browser does support customized built-in elements.');
}
