// @ts-check

const BASIC_UI_VER = "0.0.01";
logConsoleHereIs(`here is basic-ui.js, module,${BASIC_UI_VER}`);
if (document.currentScript) throw Error("import .currentScript"); // is module



const backdropDuration = getRootCssVarMs("--backdrop-duration");
const rippleDuration = getRootCssVarMs("--basicUI_ripple-duration");
// const slideDuration = getRootCssVarMs("--dialog-slide-duration");


/**
 * @param {Record<string, any> & { [Symbol.toStringTag]: "Module" }} theModule - Any ESM module
 * @param {string} importName - Used to construct a typedef name for the module
 * @return {string}
 */
export function getJsDocForModule(theModule, importName) {
    const isESM = theModule[Symbol.toStringTag] === "Module";
    if (!isESM) throw Error("theModule is not an ESM module");

    const names = importName.split("-");
    /** @param {string} str @returns {string} */
    const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    const typedefName = names.map(n => capitalize(n)).join("") + "Module";
    const JSDocProperties = Object.keys(theModule)
        .map(key => {
            const type = typeof theModule[key] === 'function' ? 'Function' : 'any';
            return ` * @property {${type}} ${key}`;
        })
        .join('\n');

    const template = `/**
 * @typedef {Object} ${typedefName}
${JSDocProperties}
 */`;

    // console.log(template);
    return template;
}





// ts-ignore
// const mkElt = window["mkElt"];

/**
 * @param {function} [funClose]
 * @returns {HTMLButtonElement}
 * @category Visual elements
 * @throws {Error}
 */
export function mkXclose(funClose) {
    if (funClose) { throw Error("funClose not supported any more"); }
    const xClose = mkElt("button", { class: "x-close" }, "✖");
    xClose.addEventListener("click", /** @param {Event} evt */ evt => {
        evt.stopPropagation();
        const dlg = xClose.closest("dialog");
        if (dlg === null) {
            throw Error("dlg === null");
        }
        closeDialog(dlg);
    });
    return xClose;
}

/**
 * @param {HTMLDialogElement} dialog
 * @returns {HTMLButtonElement|undefined}
 * @category Visual elements
 */
export function addXclose(dialog) {
    const btnClose = dialog.querySelector("button[class=x-close]");
    if (btnClose) { return; }
    const elt = mkXclose();
    dialog.appendChild(elt);
    return elt;
}

document.documentElement.addEventListener("click",
    /** @param {PointerEvent} evt */
    evt => {
        // if (!evt.target) return;


        //// Click on ::backdrop does not work when delegated
        //// because ::backdrop is a pseudo-element!
        // const target = /** @type {Element} */ (evt.target);
        // const dialog = target;
        // const isOnDialog = target instanceof HTMLDialogElement;


        // const openDialog = /** @type {HTMLDialogElement|null} */ (document.querySelector("dialog[open]"));
        // const openDialog = document.querySelector("dialog[open]") instanceof HTMLDialogElement ?  document.querySelector("dialog[open]") : null;
        /**
         * @template {HTMLElement} T
         * @param {string} selector
         * @param {new (...args: any[]) => T} type
         * @returns {T | null}
         */
        // const queryAs = (selector, type) => {
        function queryAs(selector, type) {
            const el = document.querySelector(selector);
            return el instanceof type ? el : null;
        };

        // Usage:
        const openDialog = queryAs("dialog[open]", HTMLDialogElement);
        // debugger;
        if (openDialog?.id == "error-dialog") {
            // debugger;
            return;
        }



        const isOnDialogBackdrop = (() => {
            // Syntetic click:
            // if (0 == evt.clientX + evt.clientY) { return false; }
            // if (!evt.isDelayedClick) { return false; }
            if (!evt.isTrusted) { return false; }

            if (openDialog == null) { return false; }
            const rect = openDialog.getBoundingClientRect();
            const clickedOutside =
                evt.clientX < rect.left ||
                evt.clientX > rect.right ||
                evt.clientY < rect.top ||
                evt.clientY > rect.bottom;
            return clickedOutside;
        })();

        if (isOnDialogBackdrop) {
            if (!openDialog) { throw Error("isOpenDialogBackdrop but not openDialog"); }
            // FIX-ME: NOTE: first child element must covers the whole <dialog>
            const rect = openDialog.getBoundingClientRect();
            const scrollbarWidth = openDialog.offsetWidth - openDialog.clientWidth;
            const xFromRight = rect.right - evt.clientX;
            // Ignore if click is in scrollbar area
            if (xFromRight <= scrollbarWidth && xFromRight > 0) {
                return;
            }
            evt.stopPropagation();
            evt.preventDefault();
            closeDialog(openDialog);
            return;
        }

        const target = /** @type {Element} */ (evt.target);
        const button = target.closest("button")
        if (button) {
            if (evt.isTrusted) {
                evt.stopImmediatePropagation();
                evt.preventDefault();
                // console.log("----- button click, !evt.isDelayedClick");
                addRippleAndClickDelayed(evt, button);
                return;
            }
            return;
        }
    },
    { capture: true }
);

/**
 * @param {PointerEvent} event 
 * @param {HTMLButtonElement} button 
 */
function addRippleAndClickDelayed(event, button) {
    const currentRipple = button.getElementsByClassName("basicUI_ripple")[0];
    if (currentRipple) { return; }

    const circle = document.createElement("span");
    const bcrButton = button.getBoundingClientRect();
    const diameter = Math.max(bcrButton.width, bcrButton.height); // FIX-ME: ??
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - bcrButton.left - radius}px`;
    circle.style.top = `${event.clientY - bcrButton.top - radius}px`;
    circle.classList.add("basicUI_ripple");


    //// Much easier to use timeout.  And more flexible.
    setTimeout(whenRippleFinishes, rippleDuration * 0.5);



    function whenRippleFinishes() {
        circle.remove();
        const delayedClick = new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
            view: window
        });
        // delayedClick.isDelayedClick = true;
        button.dispatchEvent(delayedClick)
    }
    button.appendChild(circle);
}




/**
 * @param {any} icon 
 * @param {string} title 
 * @param {boolean} small 
 * @returns {HTMLButtonElement}
 * @category Visual elements
 */
export function OLDmkFabButton(icon, title, small) {
    // const btn =/** @type {HTMLButtonElement} */ (OLDmkElt("button", undefined, icon));
    const btn = mkElt("button", undefined, icon);
    btn.classList.add("fab-button");
    btn.title = title;
    if (small) {
        btn.classList.add("fab-button-small");
    }
    return btn;
}

/**
 * 
 * @param {any} icon 
 * @param {string} title 
 * @returns {HTMLButtonElement}
 * @category Visual elements
 */
export function OLDmkIconButton(icon, title) {
    // const btn =/** @type {HTMLButtonElement} */ (OLDmkElt("button", undefined, icon));
    // const btn =/** @type {HTMLButtonElement} */ mkElt("button", undefined, icon);
    const btn = mkElt("button", undefined, icon);
    btn.classList.add("icon-button");
    btn.title = title;
    return btn;
}



// Modify your dialog opening function to include this viewport verification check:
/**
 * @param {HTMLElement} bdy 
 * @throws {TypeError}
 */
function _openModalAndEnsureKeyboard(bdy) {
    const dlg = document.createElement("dialog");
    dlg.appendChild(bdy);
    document.documentElement.appendChild(dlg);

    // 1. Open the modal normally (browser will focus the Save button)
    // dlg.showModal();
    // requestAnimationFrame(() => dlg.classList.add("fade-backdrop"));
    openDialog(dlg);

    // 2. Wait a split second for the mobile browser to process the focus change
    /*
    setTimeout(() => {
        if (!window.visualViewport) return;

        const visualHeight = window.visualViewport.height;
        const totalHeight = window.innerHeight;

        // 3. The Visual Viewport Check: 
        // If the difference is negligible, the keyboard DID NOT open.
        const keyboardIsOpen = (totalHeight - visualHeight) > 15;

        if (!keyboardIsOpen) {
            console.log("Viewport unchanged. Forcing focus to bring up keyboard.");

            // Look exclusively inside this dialog for the text element
            const textInput = dlg.querySelector(
                'textarea, input:not([type="button"]):not([type="submit"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), [contenteditable="true"]'
            );
            if (!(textInput instanceof HTMLElement)) {
                debugger;
                throw TypeError("textInput is not HTMLElement");
            }

            if (textInput) {
                textInput.focus();
                // textInput.click();
            }
        }
    }, 150); // 150ms gives the mobile OS time to trigger the viewport resize if it was going to
    */
}



/**
 * Show a dialog.
 * To remove the upper right X close button
 * add CSS class "no-x-close-button" to bdy.
 *
 * @param {HTMLDivElement} bdy 
 * @param {function} [retValFun]
 * @param {HTMLButtonElement[]|HTMLButtonElement} [buttons]
 * @param {string} [dialogClass]
 * @returns {Promise<any>}
 * @category Visual helpers
 */
export async function showDialog(bdy, retValFun, buttons, dialogClass) {
    if (retValFun != undefined) {
        if (typeof retValFun !== 'function') {
            debugger;
            throw TypeError('Parameter "valFun" must be a function');
        }
        if (retValFun.constructor.name !== 'AsyncFunction') {
            debugger;
            throw TypeError('Function "valFun" must be async');
        }
        if (retValFun.length !== 0) {
            debugger;
            throw RangeError('Async function "valFun" must take 0 parameters');
        }
    }
    if (typeof bdy == "string") { bdy = mkElt("div", undefined, bdy); }
    if (!(bdy instanceof HTMLDivElement)) {
        debugger;
        throw TypeError("bdy is not <div>");
    }
    // bdy.classList.add("modal-scroll-body");
    const dlg = mkElt("dialog", undefined, bdy);
    if (dialogClass) dlg.classList.add(dialogClass);
    // dlg.addEventListener("close", evt => { console.log("%%%%% dlg close"); });
    // dlg.addEventListener("cancel", evt => { console.log("%%%%% dlg cancel"); });
    if (buttons) {
        let myButtons = buttons;
        if (!Array.isArray(myButtons)) {
            const button = /** @type {HTMLButtonElement} */ (buttons);
            myButtons = [button];
        }
        const eltButtons = mkElt("nav", { class: "dialog-buttons" });
        myButtons.forEach(b => {
            if (!(b instanceof HTMLButtonElement)) {
                debugger;
                throw TypeError("showDialog: buttons must only contain <button>");
            }
            eltButtons.appendChild(b);
        });
        dlg.appendChild(eltButtons);
    }
    addXclose(dlg);



    document.documentElement.appendChild(dlg);
    // dlg.showModal();
    // requestAnimationFrame(() => dlg.classList.add("fade-backdrop"));
    openDialog(dlg);

    syncViewport();
    // openModalAndEnsureKeyboard(bdy);

    if (!retValFun) return;
    const promClose = new Promise(resolve => {
        dlg.addEventListener("close", () => { resolve("close"); });
    });
    // debugger;
    // const ans = await valFun();
    const ans = await Promise.race([retValFun(), promClose]);
    const tofAns = typeof ans;
    if (tofAns != "boolean" && ans != "close") {
        debugger;
    }
    return ans;
}
/**
 * 
 * @param {HTMLDivElement} bdy 
 * @param {string} [ok]
 * @param {string} [cancel]
 * @param {function} [funOkButton]
 * @throws {TypeError}
 * @returns {Promise<boolean>}
 * @category Visual helpers
 */
export async function showDialogConfirm(bdy, ok, cancel, funOkButton) {
    bdy.classList.add("no-x-close-button"); // Remove the upper right X close button
    ok = ok || "OK";
    cancel = cancel || "Cancel";
    const btnTrue = mkElt("button", { class: "button-ok" }, ok);
    if (funOkButton) { funOkButton(btnTrue); }
    const btnFalse = mkElt("button", undefined, cancel);
    const funAns = async () => {
        return await new Promise(resolve => {
            btnTrue.addEventListener("click", () => {
                resolve(true);
                closeMyDialog(btnTrue);
            });
            btnFalse.addEventListener("click", () => {
                resolve(false);
                closeMyDialog(btnFalse);
            });
        });
    }
    const ans = await showDialog(bdy, funAns, [btnTrue, btnFalse]);
    if (ans == "close") {
        // Return false on close event
        return false;
    }
    const tofAns = typeof ans;
    if (tofAns != "boolean") {
        const msg = `showDialogConfirm: typeof ans == "${tofAns}`;
        console.error(msg);
        debugger;
        throw TypeError(msg);
    }
    return ans;
}
/**
 * @param {HTMLElement} elt 
 * @throws {ReferenceError}
 * @category Visual helpers
 */
export function closeMyDialog(elt) {
    const dlg = elt.closest("dialog");
    if (!dlg) {
        throw ReferenceError("No closest dialog");
    }
    dlg.close();
    dlg.remove();
}

/**
 * Resolves after the browser completes its next layout and paint cycle.
 *
 * @param {function} fun - The callback function
 * @returns {Promise<void>}
 * @throws {TypeError}
 * @throws {RangeError}
 * @category Helpers
 */
export function nextPaint(fun) {
    const tofFun = typeof fun;
    if (tofFun != "function") throw TypeError(`nextPaint, typeof fun == "${tofFun}"`);
    const lenFun = fun.length;
    if (lenFun != 0) throw RangeError(`nextPaint, fun.length == "${lenFun}"`);

    return new Promise((resolve) => {
        requestAnimationFrame(() => {
            queueMicrotask(
                () => {
                    fun();
                    requestAnimationFrame(() => resolve());
                }
            );
        });
    });
}







/**
 * 
 * @param {string} variableName 
 * @param {string} className 
 * @returns {boolean}
 * @category Helpers
 */
export function isCssVariableDefined(variableName, className) {
    // Ensure the variable name starts with '--'
    const formattedVar = variableName.startsWith('--') ? variableName : `--${variableName}`;

    const testElem = document.createElement('div');
    if (className) {
        testElem.className = className;
    }

    // Isolate the element completely out of the document flow
    testElem.style.position = 'fixed';
    testElem.style.top = '-9999px';
    testElem.style.visibility = 'hidden';

    document.body.appendChild(testElem);

    // Read the computed value of the variable
    const value = window.getComputedStyle(testElem).getPropertyValue(formattedVar).trim();

    document.body.removeChild(testElem);

    // If the variable doesn't exist, the browser returns an empty string
    return value !== '';
}

// Example 1: Check if a global variable exists on a class
// console.log(isCssVariableDefined('--theme-color', 'my-custom-class'));

// Example 2: Check if a global variable exists on the root/body level
// console.log(isCssVariableDefined('--main-bg-color')); 

// Instant, zero-overhead check for global theme variables
/*
const isDefined = window.getComputedStyle(document.documentElement)
                        .getPropertyValue('--my-variable')
                        .trim() !== '';
*/




//////////////////////////////
//// Menus

/**
 * @returns {HTMLDialogElement}
 * @category Visual elements
 */
export function mkDialogMenu() {
    const eltDialogMenuContainer = mkElt("dialog", { class: "menu-container" });
    // The bubbling:
    eltDialogMenuContainer.addEventListener("click", /** @param {Event} evt */ evt => {
        evt.stopPropagation();
        eltDialogMenuContainer.close();
        eltDialogMenuContainer.remove();
    });
    return eltDialogMenuContainer;
}

/**
 * @param {HTMLDialogElement} dialogMenu
 * @category Visual elements
 */
export function addMenuDivider(dialogMenu) {
    const divider = mkElt("div");
    divider.style = `
    height: 4px;
    background-color: lightgray;
    margin: 0;
    padding: 0;
  `;
    dialogMenu.appendChild(divider);
}
/**
 *
 * @param {HTMLDialogElement} dialogMenu 
 * @param {string|HTMLSpanElement} txt 
 * @param {() => void} fun 
 * @throws {TypeError}
 * @throws {RangeError}
 * @category Visual elements
 */
export function addMenuAlt(dialogMenu, txt, fun) {
    if (!(dialogMenu instanceof HTMLDialogElement)) {
        throw TypeError("dialogMenu is not <dialog>");
    }
    if (!(dialogMenu.classList.contains("menu-container"))) {
        throw TypeError("!dialogMenu.menu-container");
    }
    const tofTxt = typeof txt;
    if (tofTxt != "string") {
        if (!(txt instanceof HTMLSpanElement)) {
            // throw Error(`typeof txt: "${tofTxt} != "string`);
            throw TypeError(`Must be string or <span>`);
        }
    }
    if (fun) {
        const tofFun = typeof fun;
        if (tofFun != "function") {
            debugger;
            throw TypeError(`typeof fun: "${tofFun} != "function`);
        }
        if (fun.length > 0) {
            throw RangeError(`function fun should take 0 parameter: ${fun.length}`);
        }
    }

    const alt = mkMenuAlt(txt, fun);
    dialogMenu.appendChild(alt);

    /**
     * @param {string|HTMLSpanElement} txt
     * @param {()=> void} [fun]
     * @returns {HTMLButtonElement}
     */
    function mkMenuAlt(txt, fun) {
        const btn = mkElt("button", { class: "menu-alt" }, txt);
        if (fun) {
            btn.addEventListener("click", () => {
                // evt.stopPropagation();
                fun();
            });
        } else {
            /*
            btn.addEventListener("click", evt => {
              evt.stopPropagation();
            });
            */
            btn.disabled = true;
            btn.style.color = "currentColor";
        }
        return btn;
    }
}

/**
 * @param {HTMLDialogElement} dialogMenu
 * @param {object} objDialogPosition
 * @param {HTMLElement} objDialogPosition.parent
 * @param {string} [objDialogPosition.relativeX]
 * @throws {TypeError}
 * @throws {RangeError}
 * @category Visual helpers
 */
export function displayMenu(dialogMenu, objDialogPosition) {
    const {
        parent,
        relativeX = "right-inner",
        ...rest
    } = objDialogPosition;
    if (Object.keys(rest).length > 0) {
        const unknownKeys = Object.keys(rest).join(", ");
        throw TypeError(
            `Invalid options passed to displayMenu: ${unknownKeys}. ` +
            `Only allowed: parent, relativeX`
        );
    }
    const bcrParent = parent.getBoundingClientRect();
    dialogMenu.style.top = `${bcrParent.bottom}px`;
    switch (relativeX) {
        case "right-inner":
            {
                const distanceFromRightEdge = window.innerWidth - bcrParent.right;
                dialogMenu.style.right = `${distanceFromRightEdge}px`;
            }
            break;
        case "left-inner":
            dialogMenu.style.left = `${bcrParent.left}px`;
            break;
        default:
            throw RangeError(`Bad relativeX == "${relativeX}"`);
    }

    document.body.appendChild(dialogMenu);
    const bcr = dialogMenu.getBoundingClientRect();
    console.log("displayMenu:", { bcr }, dialogMenu);
    if (bcr.x < 0) {
        // const right = dialogMenu.style.right;
        // debugger;
        const distanceFromRightEdge = window.innerWidth - bcrParent.right + bcr.x;
        dialogMenu.style.right = `${distanceFromRightEdge}px`;
    }
    // dialogMenu.showModal();
    // requestAnimationFrame(() => dlg.classList.add("fade-backdrop"));
    openDialog(dialogMenu);
}



/** @type {number} */
let resizeTimeout;
function syncViewport() {
    // Clear any pending debounced checks
    if (resizeTimeout) clearTimeout(resizeTimeout);

    if (!window.visualViewport) return;
    const visualHeight = window.visualViewport.height;
    const totalHeight = window.innerHeight;

    // We add a tiny buffer (like 15px) because zoom or subpixel rendering 
    // can make innerHeight and visualViewport.height differ slightly even without a keyboard.
    const keyboardHeight = (totalHeight - visualHeight > 15) ? (totalHeight - visualHeight) : 0;

    document.documentElement.style.setProperty('--visible-height', `${visualHeight}px`);
    document.documentElement.style.setProperty('--keyboard-height', `${keyboardHeight}px`);
};


// Suggested by Gemini:
function monitorVisualViewport() {
    if (!window.visualViewport) return;

    // 1. Listen to the native viewport events
    window.visualViewport.addEventListener('resize', () => {
        // syncViewport();
        // Safety Net: Keyboards on mobile (especially iOS & GBoard) often report 
        // intermediate sizes mid-animation. This ensures we catch the absolute final state.
        if (resizeTimeout) clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            syncViewport();
            const eltScroll = document.querySelector("dialog div.scroll-for-text-input");
            if (!eltScroll) return;
            const dlg = eltScroll.closest("dialog")
            if (!dlg) {
                debugger;
            }
            if (dlg) {
                scrollForTextInput(dlg, 999);
            }
        }, 100);
    });

    // window.visualViewport.addEventListener('scroll', syncViewport);

    // 2. Catch focus loss / keyboard dismissal
    // Tapping outside an input or pressing "done" needs to trigger a recalculation
    document.addEventListener('focusout', () => {
        // Small timeout gives the keyboard time to begin collapsing
        setTimeout(syncViewport, 100);
    });

    // Initial calculation
    // syncViewport();
    setTimeout(syncViewport, 500);
}



/**
 * @param {HTMLDialogElement} dlg
 * @param {number} msTimeout
 * @throws {ReferenceError}
 * @throws {TypeError}
 */
function scrollForTextInput(dlg, msTimeout = 300) {
    if (!(dlg instanceof HTMLDialogElement)) throw TypeError("not dialog elment");
    // if (!dlg.classList.contains("has-text-input")) return;
    setTimeout(() => {
        console.log("using textInput");
        const eltScroll = dlg.querySelector("div.scroll-for-text-input");
        if (!eltScroll) throw ReferenceError("!eltScroll");
        if (!(eltScroll instanceof HTMLDivElement)) throw Error("eltScroll is not div");
        syncViewport();
        eltScroll.scrollIntoView({ behavior: "smooth", block: "start" });
    }, msTimeout);
}


/* *
* Waits for a list of elements to settle their layouts.
* @param {HTMLElement|HTMLElement[]|NodeListOf<HTMLElement>} elements - Single element or list of elements.
* @returns {Promise<WeakMap<HTMLElement, ResizeObserverEntry>>} Resolves with a WeakMap mapping elements to their final entries.
 * @category Helpers
*/
/*
export function waitForLayoutSilence(elements) {
    return new Promise((resolve) => {
        // Normalize input to an array so we can safely loop over it
        const targets = elements instanceof NodeList || Array.isArray(elements)
            ? Array.from(elements)
            : [elements];

        /** @type {number|null} * /
        let rafId = null;

        // Create the WeakMap that will be passed back to the user
        const latestEntries = new WeakMap();

        const observer = new ResizeObserver((entries) => {
            // 1. Map the element directly to its latest resize data
            for (let entry of entries) {
                // latestEntries.set(entry.target, entry.contentRect);
                latestEntries.set(entry.target, entry.target.getBoundingClientRect());
            }

            // 2. Clear previous frame schedule if layout is still moving
            if (rafId) {
                cancelAnimationFrame(rafId);
            }

            // 3. Wait for one full frame of silence
            rafId = requestAnimationFrame(() => {
                observer.disconnect();

                // 4. Resolve the Promise directly with the WeakMap
                resolve(latestEntries);
            });
        });

        // Start observing all targeted elements
        targets.forEach(el => observer.observe(el));
    });
}
*/

monitorVisualViewport();



/**
 * @param {string} cssVar -- 500ms, 0.5s
 * @returns {number}
 * @throws {SyntaxError}
 * @category Helpers
 */
export function getRootCssVarMs(cssVar) {
    if (!cssVar.startsWith("--")) {
        debugger;
        throw SyntaxError(`${cssVar} is not a css variable name`);
    }
    let strCssVar =
        window.getComputedStyle(document.documentElement)
            .getPropertyValue(cssVar)
            .trim();
    if (strCssVar.length == 0) {
        debugger;
        throw SyntaxError(`${cssVar} not set on :root`);
    }
    const isSec = strCssVar.endsWith("s");
    const isMs = strCssVar.endsWith("ms");
    if (!isSec) {
        debugger;
        throw SyntaxError(`${cssVar} does not end with ms or s`);
    }
    strCssVar = strCssVar.slice(0, -1);
    if (isMs) { strCssVar = strCssVar.slice(0, -1); }
    if (strCssVar.endsWith(" ")) {
        debugger;
        throw SyntaxError(`${cssVar} space before ms`);
    }
    if (Number.isNaN(Number(strCssVar))) {
        debugger;
        throw SyntaxError(`${cssVar} does not have a number`);
    }
    let ms = parseFloat(strCssVar);
    if (!isMs) { ms = 1000 * ms; }
    return ms
}




/////////////////
//// Color themes


/**
 * Converts any valid CSS color string (name, rgb, hsl) to a hex string.
 * @param {string} colorName - e.g., "orange", "deepskyblue", "papayawhip"
 * @returns {string|null} Hex color string (e.g., "#f97316") or null if invalid
 * @category Helpers
 */
// FIX-ME: This is also in basic-ui-color-themes
export function colorNameToHex(colorName) {
    // Create an in-memory 1x1 canvas context
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return null;

    // ctx.fillStyle = colorName;
    // const computed = ctx.fillStyle;



    // 1. Set to a baseline color
    ctx.fillStyle = "#000000";
    ctx.fillStyle = colorName;

    // If assigning colorName failed and it didn't compute to black, it's invalid
    const computedFirst = ctx.fillStyle;

    // 2. Double-check against a second baseline to verify actual black input vs fallback
    ctx.fillStyle = "#ffffff";
    ctx.fillStyle = colorName;
    const computedSecond = ctx.fillStyle;

    // If the fillStyle didn't change with colorName, the input string is invalid
    if (computedFirst !== computedSecond) {
        return null;
    }

    const computed = computedFirst;




    // Browser resolves valid colors to hex "#rrggbb" or "rgba(...)"
    if (computed.startsWith("#")) {
        return computed;
    }

    // Handle rgb(r, g, b) return values from canvas
    const rgbMatch = computed.match(/\d+/g);
    if (rgbMatch && rgbMatch.length >= 3) {
        const [r, g, b] = rgbMatch.map(Number);
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }

    return null;
}




// Example usage:
// console.log(colorNameToHex("orange"));       // "#ffa500"
// console.log(colorNameToHex("coral"));        // "#ff7f50"
// console.log(colorNameToHex("teal"));         // "#008080"
// console.log(colorNameToHex("invalidname"));  // null

// Example Usage:
// applyMaterialTheme("#f97316"); // Generates and applies the Orange theme
// applyMaterialTheme("#00ff00");
// applyMaterialTheme("yellow", true);



/////////////
// Snackbars
/////////////

/**
 * @returns {HTMLDivElement}
 * @throws {ReferenceError}
 */
function getEltSnackbar() {
    let elt = document.getElementById("snackbar");
    if (!elt) {
        // Native popover element configured manually so it doesn't light-dismiss
        elt = mkElt("div", {
            id: "snackbar",
            popover: "manual",
            // class: "inverse-primary"
            class: "surface"
        });
        if (elt == null) { throw ReferenceError("elt == null"); }
        elt.addEventListener("click", evt => {
            evt.stopPropagation();
            // toast.clearQueue();
        });
        elt.dataset.state = "closed";
        document.body.appendChild(elt);
    }
    return /** @type {HTMLDivElement} */ (elt);
}


/**
 * Show txt popup-style at a certain point.
 * Popup is guaranteed to be entirely inside viewport.
 *
 * Uses CSS class "show-here".
 *
 * @param {string|HTMLDivElement} txtOrDiv
 * @param {number} [clientX]
 * @param {number} [clientY]
 * @param {number} [secTimeout]
 * @returns {HTMLDivElement}
 */
export function showHere(txtOrDiv, clientX, clientY, secTimeout) {
    // Both must be number or undefined
    const hasPos = clientX != undefined && clientY != undefined;
    if (hasPos) {
        if (Number.isNaN(clientX) || Number.isNaN(clientY)) {
            throw Error(`Bad pos: (${clientX}, ${clientY})`);
        }
    }
    const div = mkElt("div", { class: "surface show-over" }, txtOrDiv);
    div.setAttribute("popover", "");
    document.documentElement.appendChild(div);
    if (hasPos) {
        const bcr = div.getBoundingClientRect();
        const wW = window.innerWidth;
        const wH = window.innerHeight;
        if (bcr.right > wW) {
            clientX = wW - bcr.width;
            div.style.left = `${clientX}px`;
        }
        if (bcr.bottom > wH) {
            clientY = wH - bcr.height;
            div.style.top = `${clientY}px`;
        }
    }
    div.showPopover();
    if (hasPos) {
        div.style.margin = `0`;
        div.style.position = `fixed`;
        div.style.left = `${clientX}px`;
        div.style.top = `${clientY}px`;
    }
    if (secTimeout == undefined) return div;
    setTimeout(() => {
        div.remove();
    }, secTimeout * 1000);
    return div;
}

/**
 * @param {string|HTMLDivElement} msg
 * @param {number} [secDur]
 */
export function snackbar(msg, secDur = 4) {
    snackbarQueue = snackbarQueue
        .then(() => showSnackbar(msg, secDur))
        .catch(error => console.error("showSnackbar:", error));
}

/** @typedef {Promise<number>} PromHideSnackbar*/
/** @type {PromHideSnackbar|undefined} */
let promHideSnackbar;
/** @type {Promise<void>} */
let snackbarQueue = Promise.resolve();
/**
 * @param {number} secDur
 * @return {PromHideSnackbar}
 */
function mkPromHideSnackbar(secDur) {
    // console.log("mkPromHideSnackbar:", secDur);
    promHideSnackbar = new Promise(resolve => {
        function ready() {
            // console.log("mkPromHideSnackbar: ready", secDur);
            void hideSnackbar().then(() => resolve(secDur));
        }
        setTimeout(ready, secDur * 1000);
    });
    return promHideSnackbar;
}

/** * @param {number} sec * @returns */
export function waitSeconds(sec) {
    // console.log("start wait", sec)
    return new Promise(resolve => {
        function ready() {
            // console.log("ready wait", sec)
            resolve(sec);
        }
        setTimeout(ready, sec * 1000);
    })
}

/**
 * @param {string|HTMLDivElement} msg
 * @param {number} secDur
 */
async function showSnackbar(msg, secDur) {
    // console.warn("%cshowSnackbar", "color:red;", secDur, msg);
    if (secDur > 30) {
        console.error(`showSnackbar, secDur==${secDur} > 30`);
        debugger;
    }
    const snackbar = getEltSnackbar();
    snackbar.textContent = "";
    const eltMsg = (typeof msg == "string") ? mkElt("div", undefined, msg) : msg;
    snackbar.appendChild(eltMsg);
    snackbar.showPopover();
    // void snackbar.offsetWidth;
    await new Promise(resolve => {
        /**
         * @param {AnimationEvent} event
         * @returns {void}
         */
        function onAnimationEnd(event) {
            if (event.animationName !== 'snackbar-opening') return;
            snackbar.removeEventListener('animationend', onAnimationEnd);
            resolve(undefined);
        }
        snackbar.addEventListener('animationend', onAnimationEnd);
        snackbar.dataset.state = 'opening';
    });
    snackbar.dataset.state = 'open';
    await mkPromHideSnackbar(secDur);
}

function hideSnackbar() {
    const snackbar = getEltSnackbar();
    // console.log("%chideSnackbar", "font-size:18px", snackbar);
    return new Promise(resolve => {
        /**
         * 
         * @param {AnimationEvent} event
         * @returns {void}
         */
        function onAnimationEnd(event) {
            if (event.animationName !== 'snackbar-closing') return;
            snackbar.removeEventListener('animationend', onAnimationEnd);
            snackbar.dataset.state = 'closed';
            snackbar.hidePopover();
            resolve(undefined);
        }
        snackbar.addEventListener('animationend', onAnimationEnd);
        snackbar.dataset.state = 'closing';
    });
}
setTimeout(() => { snackbar("Hi, welcome!", 2); }, 700);
// setTimeout(() => { snackbar("Sorry!", 2); }, 2000);
/*
setTimeout(() => {
    const elt = mkElt("span", undefined, "Hi again...");
    elt.style.color = "red";
    snackbar(elt);
}, 500);
*/




/** @param {HTMLDialogElement} dialog */
export function openDialog(dialog) {
    dialog.showModal();
    // Allow the backdrop to exist before transitioning
    requestAnimationFrame(() => { dialog.classList.add("fade-backdrop"); });
}

/** @param {HTMLDialogElement} dialog */
export function closeDialog(dialog) {
    dialog.classList.remove("fade-backdrop");

    console.log("closeDialog, duration", backdropDuration);

    setTimeout(() => {
        dialog.close();
        if (!dialog.classList.contains("html-dialog")) {
            // console.log("closeDialog remove");
            dialog.remove();
        }
    }, backdropDuration);
}



/***************/
/**** Icons ****/
/***************/

/** @typedef {typeof import("../mdc-icons/mdc-icons.js")} ModMdcIcons */

/** @return {Promise<ModMdcIcons>} */
export async function getModMdcIcon() {
    // return (location.hostname == "localhost") ? await import("../mdc-icons/mdc-icons.js") : undefined;
    return import("../mdc-icons/mdc-icons.js");
}

// const modMdcIcons = (location.hostname == "localhost") ? await import("../mdc-icons/mdc-icons.js") : undefined;
/** @type {ModMdcIcons} */
const modMdcIcons = await getModMdcIcon();


/** @typedef {"Outlined" | "Rounded" | "Sharp"} IconStyle */


// /** @type {IconStyle} */ let basicUImdcIconStyle;


let mdcIconsClass = "";
/** @type {boolean} */
let isDeveleoperComputer = false;

/**
 * On your developer PC this will
 * collect icon names for your downloadable .woff2 file.
 * Otherwise it will do nothing.
 *
 * @param {string[]} [mustHaveIcons] - Names of icons you are sure will be used
 * @param {string} [developerHost] - Set this if your developer PC is not local host.
 */
export async function initCollectMdcIcons(mustHaveIcons, developerHost) {
    isDeveleoperComputer =
        developerHost ? (location.host == developerHost) : isLocalhost();
    console.log({ isDeveleoperComputer, developerHost });
    // FIX-ME: test of button popover:
    if (!isDeveleoperComputer) { return; }

    /** @type {ModMdcIcons} */
    const modMdcIcons = await getModMdcIcon();
    /*
    const fontIconCssVar = OLDmodMdcIcons.getFontIconCSSvar();
    // const fontIconCssVar = "Material Symbols Subset";
    const rec = await OLDmodMdcIcons.getFontIconRec(fontIconCssVar);
    console.log(rec); // FIX-ME:
    // debugger;
    const displayingIcons = rec.isSubset ? "icons in your subset file" : "all icons";
    const snack = mkElt("div", undefined, [
        mkElt("div", undefined, `Collecting used icons`),
        mkElt("div", undefined, `- displaying ${displayingIcons}`),
    ]);
    setTimeout(() => {
        snackbar(snack, 10);
    }, 2000);
    */
    await modMdcIcons.initCollectIcons(mustHaveIcons);
}

/**
 * @returns {string}
 */
export function getMdcIconClass() { return mdcIconsClass; }



/**
 * @param {string} iconName
 * @returns {HTMLSpanElement}
 * @throws {Error}
 * @category Visual elements
 */
export function mkMdcIcon(iconName) {
    const eltIconBasic = mkElt("i", undefined, iconName);
    // if (modMdcIcons) {
    if ("boolean" != typeof isDeveleoperComputer) { throw Error("!boolean"); }
    if (isDeveleoperComputer) {
        // console.log("mkMdcIcon:", iconName, mdcIconsClass);
        const eltIconMdc = modMdcIcons.mkMdcIcon(iconName);
        if (eltIconBasic.outerHTML != eltIconMdc.outerHTML) {
            debugger;
            throw Error("eltIconBasic is not correct");
        }
        void modMdcIcons.addToUsedIcons(iconName);
    }
    return eltIconBasic;
}






/**
 * @returns {HTMLInputElement} an <input type="color">
 */
export function mkColorPickerSquare() {
    const colorPicker = mkElt("input", { type: "color", class: "input-color-square" });
    // colorPicker.classList.add("input-color-square");
    return colorPicker
}

/**
 * 
 * @param {BearTextInputField} bearInpColor
 * @param {() => void} onAnyInput
 * @returns {{
 *   inpColor: HTMLInputElement,
 *   colorPicker: HTMLInputElement,
 *   wrapper: HTMLSpanElement,
 *   funInitColor: (arg0: string) => void
 * }} An object containing the input elements and wrapper.
 */
export function mkDoubleColorInputs(bearInpColor, onAnyInput) {
    // onAnyInput is checked in syncInpTextAndColorPicker!
    const inpColor = /** @type {HTMLInputElement} */ (bearInpColor.eltText);

    bearInpColor.container.style.width = "calc(9ch + 30px)"; // FIX-ME: Why is not 7ch enough??

    const colorPicker = mkColorPickerSquare();
    const spanColorInputs = mkElt("span", undefined, [
        bearInpColor.container,
        colorPicker
    ]);
    spanColorInputs.classList.add("basic-ui_color-inputs");

    /** @type {undefined|string} */
    let initColor;


    // inpColor.setCustomValidity("Developer should call funInitColor");
    inpColor.setCustomValidity("Not ready"); // funInitColor will clear this
    inpColor.reportValidity();

    /** @param {string} color */
    const funInitColor = (color) => {
        inpColor.setCustomValidity(""); // probably bug in Edge updating. Hm, no?
        inpColor.reportValidity();
        initColor = color;
        const hex = colorNameToHex(initColor);
        if (null == hex) {
            const msg = `Bad color: "${color}"`;
            console.error(msg);
            debugger;
            throw Error(msg);
        }
        inpColor.value = initColor;
        colorPicker.value = hex;
        syncInpTextAndColorPicker(inpColor, colorPicker, onAnyInput);
    }
    return { inpColor, colorPicker, wrapper: spanColorInputs, funInitColor }
}

/**
 * Sync user input for an <input type=text> and an <input type=color>
 *
 * @Example
 *  // Note the order here. This function must be called first.
 *  syncInpTextAndColorPicker(inpColor, colorPicker);
 *  inpColor.addEventListener("input", () => { checkCanSaveNewTheme(); });
 *  colorPicker.addEventListener("input", () => { applyNewTheme(); });
 *
 * @param {HTMLInputElement} inpTypeText
 * @param {HTMLInputElement} inpTypeColor
 * @param {() => void} onAnyInput
 */
function syncInpTextAndColorPicker(inpTypeText, inpTypeColor, onAnyInput) {
    // console.warn("syncInpTextAndColor called");
    const tofAny = typeof onAnyInput;
    if ("function" != tofAny) {
        debugger;
        throw Error("onAnyInput should be a function");
    } else if (0 < onAnyInput.length) {
        debugger;
        throw Error("onAnyInput should take no parameters");
    }
    if (inpTypeText.tagName != "INPUT") {
        debugger;
        throw Error("Not <input>");
    }
    if (inpTypeColor.tagName != "INPUT") {
        debugger;
        throw Error("Not <input>");
    }
    if (inpTypeText.type != "text") {
        debugger;
        throw Error("Not <input type=text>");
    }
    if (inpTypeColor.type != "color") {
        debugger;
        throw Error("Not <input type=color>");
    }
    inpTypeText.addEventListener("input", () => {
        const hex = colorNameToHex(inpTypeText.value.trim());
        if (hex) {
            inpTypeText.setCustomValidity("");
            if (document.activeElement == inpTypeText) {
                inpTypeColor.value = hex;
                inpTypeColor.dispatchEvent(new Event('input', { bubbles: true }));
            }
            // currentTheme.color = inpTypeText.value;
            // console.log("before onAnyInput in inpTypeText");
            onAnyInput();
        } else {
            inpTypeText.setCustomValidity("Invalid color");
        }
        inpTypeText.reportValidity();
        // // Set in a separate input event that runs after this event:
        // checkCanSaveNewTheme();
    });
    inpTypeColor.addEventListener("input", () => {
        if (document.activeElement == inpTypeColor) {
            inpTypeText.value = inpTypeColor.value;
            inpTypeText.dispatchEvent(new Event('input', { bubbles: true }));
        }
        // currentTheme.color = inpTypeText.value;
        // console.log("before onAnyInput in inpTypeColor");
        onAnyInput();
    });
}


export async function dialogFontIcon() {
    const oldFontIcon = modMdcIcons?.getFontIconCSSvar();
    const divAlts = mkElt("div");
    /** @param {string} altName */
    const addAlt = (altName) => {
        const eltRad = mkElt("input", { type: "radio", name: "icon-font", value: altName });
        if (altName == oldFontIcon) eltRad.checked = true;
        const eltLabel = mkElt("label", undefined, [eltRad, altName]);
        divAlts.appendChild(eltLabel);
    }
    const fontFaces = [
        "Material Symbols Subset",
        "Material Symbols Outlined",
        "Material Symbols Rounded",
        "Material Symbols Sharp",
    ];
    fontFaces.forEach(ff => {
        addAlt(ff);
    });
    const bdy = mkElt("div", undefined, [
        mkElt("h2", undefined, "Choose icon font source"),
        divAlts,
    ]);
    const ans = await showDialogConfirm(bdy)
    console.log({ ans });
    // debugger;
    if (ans) {
        const checked = /** @type {HTMLInputElement} */ (divAlts.querySelector("input:checked"));
        if (!checked) {
            debugger;
            throw Error("No checked alternative");
        }
        if (!modMdcIcons) throw Error("!modMdcIcons");
        modMdcIcons.setFontIconCSSvar(checked.value);
        snackbar(`Setting "${checked.value}"`);
    }
}

// dialogFontIcon();


/**
 * Checks whether a given URL is reachable within a timeout and returns its status.
 * Attempts a `HEAD` request first, falling back to an aborted `GET` request
 * if the server responds with `405 Method Not Allowed`.
 *
 * @param {string | URL} url - The target URL to check.
 * @param {number} [msTimeout=5000] - Maximum time in milliseconds to wait before aborting.
 * @returns {Promise<FetchCheckResult>} Resolves to an object containing `ok` and `status`.
 */
export async function canBeFetched(url, msTimeout = 5000) {
    try {
        const timeoutSignal = AbortSignal.timeout(msTimeout);
        const headResp = await fetch(url, {
            method: "HEAD",
            signal: timeoutSignal
        });

        if (headResp.status === 405) {
            const abortController = new AbortController();
            const getResp = await fetch(url, {
                method: "GET",
                signal: AbortSignal.any([timeoutSignal, abortController.signal])
            });

            abortController.abort();
            return { ok: getResp.ok, status: getResp.status };
        }

        return { ok: headResp.ok, status: headResp.status };
    } catch {
        return { ok: false, status: 0 };
    }
}

/*
export async function OLDcanBeFetched(url) {
    try {
        const headResp = await fetch(url, { method: "HEAD" });

        // If HEAD is blocked (405), fall back to a GET request
        if (headResp.status === 405) {
            const controller = new AbortController();
            const getResp = await fetch(url, {
                method: "GET",
                signal: controller.signal
            });

            // Cancel the body download immediately after getting headers
            controller.abort();
            return getResp.ok;
        }

        return headResp.ok;
    } catch (err) {
        return false;
    }
}
*/


/**
 * Prevents an HTML element from shrinking below its tallest recorded height,
 * debouncing rapid resize events (such as window dragging).
 *
 * Note:
 * - Can be called before elment is attached to the DOM!
 * - Will be garbaged collected when removed. (ResizeObserver is a "weak" connection.)
 *
 * @param {HTMLElement} element - The DOM element to watch.
 * @param {number} [delay=100] - Debounce delay in milliseconds.
 */
export function preventHeightShrink(element, delay = 100) {
    // Add a dummy class for debugging:
    if (element.classList.contains("prevent-height-shrink")) return;
    element.classList.add("prevent-height-shrink");

    let maxHeight = element.offsetHeight;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timeoutId = undefined;

    element.style.minHeight = `${maxHeight}px`;

    const observer = new ResizeObserver((entries) => {
        const currentHeight = Math.round(entries[0].borderBoxSize[0].blockSize);

        // Exit immediately if it didn't grow
        if (currentHeight <= maxHeight) return;

        // Clear any pending lock and wait until resizing settles
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            // Re-verify the latest height once resizing pauses
            const settledHeight = element.offsetHeight;
            if (settledHeight > maxHeight) {
                maxHeight = settledHeight;
                element.style.minHeight = `${maxHeight}px`;
            }
        }, delay);
    });

    observer.observe(element);

    return {
        reset() {
            clearTimeout(timeoutId);
            element.style.minHeight = '';
            maxHeight = element.offsetHeight;
            element.style.minHeight = `${maxHeight}px`;
        },
        disconnect() {
            clearTimeout(timeoutId);
            observer.disconnect();
            element.style.minHeight = '';
        }
    };
}

export function isLocalhost() {
    return Boolean(
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '[::1]' // IPv6 loopback
    );
}
export function isMobileEmulation() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';

    // 1. Check if the User-Agent claims to be mobile
    const uaIsMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile/i.test(ua);

    // 2. Check if the system platform reports a desktop OS
    const platformIsDesktop = /Mac|Win|Linux/i.test(platform);

    // 3. Fallback check for User-Agent Client Hints (modern Chrome/Edge)
    let chIsDesktop = false;

    /**
     * @typedef {Object} NavigatorUAData
     * @property {boolean} mobile
     * @property {Array<{brand: string, version: string}>} brands
     */
    // Tell VS Code that navigator includes this custom definition
    /** @type {Navigator & { userAgentData?: NavigatorUAData }} */
    const nav = navigator;
    if (nav.userAgentData) {
        chIsDesktop = !nav.userAgentData.mobile;
    }

    // If UA says mobile but OS says desktop, it's emulated
    return uaIsMobile && (platformIsDesktop || chIsDesktop);
}



/**
 * @param {number} msTimeOut
 * @returns {Promise<boolean>}
 */
export async function onPublicInternet(msTimeOut = 3000) {
    // canBeFetched
    if (!navigator.onLine) { return false; }
    const controller = new AbortController();
    const tmr = setTimeout(() => controller.abort(), msTimeOut);
    try {
        await fetch(`https://google.com/nocache=${Date.now()}`, {
            method: "HEAD",
            mode: "no-cors",
            cache: "no-store",
            signal: controller.signal
        });
        // console.log("%cOn public internet", "color:green");
        return true;
    } catch {
        console.log("%cNot on public internet", "color:red;");
        return false;
    } finally {
        // This will actually run despite the "return" statements.
        clearTimeout(tmr);
    }
}