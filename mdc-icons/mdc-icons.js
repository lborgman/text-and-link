// @ts-check

// const myWoff2FileIconFontFamily = "mdc-icons.js MDC Symbols"; // FIX-ME:
const myWoff2FileIconFontFamily = "Material Symbols Subset"; // FIX-ME:

const mdcIconStyles = /** @type {const} */ (["Outlined", "Rounded", "Sharp"]);
/** @typedef {(typeof mdcIconStyles)[number]} IconStyle */
/** @type {IconStyle} */ let mdcIconStyle = "Outlined";

/**
 * @param {unknown} iconStyle
 * @returns {iconStyle is IconStyle}
 */
function isIconStyle(iconStyle) {
    return typeof iconStyle == "string"
        && mdcIconStyles.includes(/** @type {IconStyle} */(iconStyle));
}

// let mdcIconsClass = "";

/** @type {Set<string>} */
let setKnownIconNames;


/*
const idBtnWoff2 = "button-woff2-symbols";
const btnWoff2 = mkElt("button", { id: idBtnWoff2 }, "Woff2: download file!");
btnWoff2.setAttribute("popover", "manual");
btnWoff2.style.inset = "auto";
btnWoff2.style.margin = "0";
btnWoff2.style.bottom = "15px";
btnWoff2.style.right = "15px";

let isCheckingWoff2 = false;
*/

/*
// Clean up DOM node whenever the popover closes (via Escape, outside click, or hidePopover)
btnWoff2.addEventListener("toggle", (evt) => {
    if (evt.newState === "closed") {
        btnWoff2.remove();
    }
});

// Handle button click once at module level so repeated calls don't stack listeners
btnWoff2.addEventListener("click",
    /** @param {MouseEvent} evt * /
    (evt) => {
        evt.stopPropagation();
        btnWoff2.hidePopover();
        checkWoff2icons("dialog");
    });
*/

/*
btnWoff2.addEventListener("toggle", (evt) => {
    if (evt.newState === "closed") {
        btnWoff2.remove();
    }
});

btnWoff2.addEventListener("click",
    /** @param {MouseEvent} evt * /
    (evt) => {
        evt.stopPropagation();
        if (btnWoff2.matches(":popover-open")) {
            btnWoff2.hidePopover();
        }
        btnWoff2.remove();
        checkWoff2icons("dialog");
    });

function OLDshowBtnMdcIcons() {
    if (!btnWoff2.isConnected) {
        document.body.appendChild(btnWoff2);
    }
    if (!btnWoff2.matches(":popover-open")) {
        btnWoff2.showPopover();
    }
}
*/

/**
 * Safely runs an async check before showing the WOFF2 download button.
 * Prevents overlapping async runs and skips showing if already open.
 * param {() => Promise<boolean>} checkFn Returns true when the button should appear
 * /
async function triggerBtnMdcIcons(checkFn) {
    if (isCheckingWoff2 || btnWoff2.matches(":popover-open")) {
        return;
    }

    isCheckingWoff2 = true;
    try {
        const shouldShow = await checkFn();
        if (shouldShow) {
            OLDshowBtnMdcIcons();
        }
    } finally {
        isCheckingWoff2 = false;
    }
}
*/
// OLDshowBtnMdcIcons();

/////////////////////////////////
// This version is from Claude AI:
const idBtnWoff2 = "button-woff2-symbols";
const btnWoff2 = mkElt("button", { id: idBtnWoff2 }, "Woff2: download file!");
btnWoff2.popover = "auto";
Object.assign(btnWoff2.style, {
    inset: "auto 15px 15px auto",
    margin: "0",
    height: "auto",
    padding: "8px"
});

// Light dismiss, Escape, Android back: keep the DOM in sync
btnWoff2.addEventListener("toggle", () => {
    if (!btnWoff2.matches(":popover-open")) btnWoff2.remove();
});

btnWoff2.addEventListener("click", (evt) => {
    evt.stopPropagation();
    btnWoff2.remove(); // removal also closes the popover
    void checkWoff2icons("dialog");
});


/**
 * Updates the popover content and displays it after a debounce delay.
 * @type {(content: string | HTMLDivElement, delay?: number) => void}
 */
const showBtnMdcIcons = (() => {
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timeoutId;

    return (content, delay = 1000) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            btnWoff2.textContent = "";
            btnWoff2.append(content);
            if (!btnWoff2.isConnected) document.body.appendChild(btnWoff2);
            if (!btnWoff2.matches(":popover-open")) btnWoff2.showPopover();
        }, delay);
    };
})();

async function showBtnMdcIconsStatus() {
    // did not find
    const fontIconCssVar = getFontIconCSSvar();
    // const fontIconCssVar = "Material Symbols Subset";
    const recUsed = await getFontIconRec(fontIconCssVar);
    console.warn(recUsed); // FIX-ME:
    const recWoffFile = await getFontIconRec("Material Symbols Subset");
    // const recWoffFile = await getFontIconRec("Material Symbols App Subset");
    console.log(recWoffFile); // FIX-ME:
    // debugger;
    const displayingIcons = recUsed.isSubset ? "in .woff2" : "all";

    const needed = (getSetNeededIcons()).size;
    const always = setMdcIconsAlways.size;
    const used = setMdcIconsUsed.size;
    const must = setMdcIconsMustHave.size;;
    const elt = mkElt("div", undefined, [
        mkElt("div", { style: "font-size:0.8rem;" }, [
            mkElt("div", undefined, `Collecting icons - showing ${displayingIcons}`),
            `${needed} icons (used:${used}, must:${must}, always:${always})`,
        ]),
        mkElt("div", {
            style: "margin-top:5px; font-weight:bold; font-size:1.15rem;"
        }, "Click to get Woff2 file"),
    ]);
    showBtnMdcIcons(elt);
}


const setMdcIconsUsed = new Set();
const setMdcIconsMustHave = new Set();

/* @param {string} iconName @throws {Error} * /
const addToAlways = (iconName) => {
    // if (!isKnownIconName(iconName)) { throw Error(`Unknown iconName in always: "${iconName}"`); }
    setMdcIconsAlways.add(iconName);
}
*/

const setMdcIconsAlways = new Set(
    [
        "add", // beer.css
        "cancel", // beer.css
        "check", // beer.css
        "clear", // beer.css
        "content_copy", // beer.css
        "close", // beer.css
        "delete", // beer.css
        "download", // beer.css
        "upload", // beer.css
        "edit", // Nice
        "edit_off", // Nice
        "error", // Nice
        "expand_more", // Used in CSS for <details>/<summary>
        "favorite", // Nice
        "help", // Nice
        "info", // beer.css
        "menu", // beer.css
        "remove", // beer.css
        "search", // beer.css
        "settings", // beer.css
        "share", // beer.css
        "sort", // beer.css
        "sync", // beer.css
        "warning", // beer.css

        "check_box", // beer.css
        "check_box_outline_blank", // beer.css
        "indeterminate_check_box", // beer.css
        "radio_button_checked", // beer.css
        "radio_button_unchecked", // beer.css
    ]);

// await _checkIconsAlways(); // FIX-ME: when to check this?
async function _checkIconsAlways() {
    setKnownIconNames = await getMaterialSymbolNames();
    setMdcIconsAlways.forEach(iconName => {
        if (!isKnownIconName(iconName)) {
            throw Error(`Unknown iconName in always: "${iconName}"`);
        }
    });
}


export function getAlwaysIcons() {
    return [...setMdcIconsAlways];
}

/**
 * @param {string} iconName 
 * @throws {Error}
 */
export async function addToUsedIcons(iconName) {
    // if (setMdcIconsUsed.has(iconName)) { return; }
    const setNeeded = getSetNeededIcons();
    if (setNeeded.has(iconName)) { return; }
    const knowsIt = isKnownIconName(iconName);
    if ("boolean" != typeof knowsIt) { throw Error("not boolean"); }
    if (!knowsIt) { throw Error(`There is no icon named "${iconName}"`) }
    setMdcIconsUsed.add(iconName);
    saveStoredIconsUsed();
}

/**
 * @param {string} iconName
 * @return {HTMLSpanElement}
 * @throws {Error}
 */
export function mkMdcIcon(iconName) {
    void addToUsedIcons(iconName);
    // beer.css uses <i>
    const eltIcon = mkElt("i", undefined, iconName);
    return eltIcon;
}

const setIconsInMyWoff2File = new Set();


// const mdcIconRegex = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/**
 * Collect icon names for your downloadable .woff2 file.
 * This will only be called on your developer PC.
 *
 * @param {string[]} [mustHaveIcons]
 * @throws {Error}
 */
export async function initCollectIcons(mustHaveIcons = []) {
    // debugger;
    setKnownIconNames = await getMaterialSymbolNames();
    console.log({ setKnownIconNames });
    const hasBookmarkHeart = setKnownIconNames.has("bookmark_heart");
    console.log("setKnownIconNames.size:", setKnownIconNames.size, { hasBookmarkHear: hasBookmarkHeart });
    // const knowsHome = await isKnownIconName("home");
    // console.log("knowsHome:", knowsHome);

    if (!Array.isArray(mustHaveIcons)) {
        throw Error("mustHaveIcons must be an array");
    }
    mustHaveIcons.every(item => {
        if (typeof item != 'string') {
            const msg = "All items must be strings"
            console.error(msg, item);
            throw Error(msg);
        }
        if (!isKnownIconName(item)) {
            throw Error(`"${item}" is not a known icon name`);
        }
    });

    mustHaveIcons.forEach(icon => {
        setMdcIconsMustHave.add(icon);
    });



    // const fontIcon = getFontIconCSSvar();
    // const rec = await getFontIconRec(fontIcon);
    // console.log(rec); // FIX-ME:

    // showBtnMdcIcons("Collecting icon names");
    void showBtnMdcIconsStatus();

    /*
    setTimeout(() => {
        showBtnMdcIcons("two");
        showBtnMdcIcons("three");
    }, 3000);
    */
    return;

}

const myDir = new URL('./', import.meta.url).href;
// FIX-ME: What format do I need here:
const urlMyWoff2File = `${myDir}woff2/my-symbols.woff2`;



function getMdcIconsListForWoff2File() {
    // if (setMdcIconsUsed.has("")) debugger;
    // if (setMdcNeeded.has("")) debugger;
    // return [...setMdcIconsUsed].sort().join(",");
    const set = getSetNeededIcons();
    // debugger;
    return [...set].sort().join(",");
}

/**
 * @param {string} action
 */
async function checkWoff2icons(action) {
    // debugger;
    if (!["justCheck", "dialog"].includes(action)) throw Error(`Unknown action parameter: "${action}"`);
    // const myMdcWoffSymbolsList = await getMdcSymbolsInWoff2File(urlMyWoff2File);
    // const hasWoffIcons = myMdcWoffSymbolsList != undefined;

    // FIX-ME: Why did I need two variables for this? Do I still need that???
    const setIconsInWoff2File = setIconsInMyWoff2File;
    const foundWoff2File = setIconsInMyWoff2File.size > 0;
    setIconsInWoff2File.add("edit"); // FIX-ME: mapping codepoints problem
    setIconsInWoff2File.add("favorite"); // FIX-ME: mapping codepoints problem

    const setIconsMissing = new Set();
    const setNeeded = getSetNeededIcons();
    // debugger;
    setNeeded.forEach(sym => {
        if (!setIconsInWoff2File.has(sym)) { setIconsMissing.add(sym); }
    });

    // FIX-ME: codepoint problems:
    // setIconsMissing.delete("add");
    setIconsMissing.delete("bookmark");
    // setIconsMissing.delete("delete_forever");
    setIconsMissing.delete("help");
    setIconsMissing.delete("history");
    // setIconsMissing.delete("smart_toy");

    if (action == "justCheck") return setIconsMissing.size;

    const linkWOFF2 = await mkWOFF2downloadLink();

    /* oxlint-disable typescript/require-array-sort-compare */
    const missing = [...setIconsMissing].sort().join(", ");
    const woff2 = [...setIconsInWoff2File].sort().join(", ");
    // window.console.log(`Missing in woff file: "${missing}",\nsee console for .woff download link`);

    // alert(`Missing in woff file: "${missing}",\nsee console for .woff download link`);
    /**
     * @param {string} txt 
     * @returns {HTMLSpanElement}
     */
    const makeGroupLabel = (txt) => {
        const elt = mkElt("span", undefined, txt);
        elt.style.fontWeight = "bold";
        elt.style.fontSize = "1.1rem";
        return elt;
    }
    const aDownload = mkElt("a", { href: linkWOFF2 }, "Download a new WOFF2 file");
    aDownload.style = `
        text-decoration: underline;
    `;
    aDownload.title = "- Download WOFF2 file";
    const eltDownload = mkElt("div", undefined, [
        aDownload,
        mkElt("p", undefined, [
            "Then ",
            foundWoff2File ? "replace" : "add",
            // "replace or add",
            " the file at ",
            mkElt("div", { style: "font-weight:bold;margin-top:0.3rem;" }, urlMyWoff2File)
        ])
    ]);
    console.log({ urlWoff2File: urlMyWoff2File });
    eltDownload.style = `
        padding: 10px;
        margin-top: 20px;
        border-radius: 10px;
        background-color: yellowgreen;
        color: black;
    `;
    // const divWoff2 = mkElt("div", undefined, [makeGroupLabel(`WOFF2 file (${setIconsInWoff2File.size}): `), `${woff2}`]);
    const divWoff2 = mkElt("div");
    if (foundWoff2File) {
        // divWoff2.appendChild(mkElt("div", { style: "font-style:italic; padding-left:2rem;" }, "(WOFF2 file exists)"));
        divWoff2.appendChild(mkElt("div", undefined, [makeGroupLabel(`WOFF2 file (${setIconsInWoff2File.size}): `), `${woff2}`]));
    } else {
        divWoff2.appendChild(mkElt("div", { style: "font-style:italic;" },
            "Did not find any WOFF2 file."));
    }
    const objSheets = getMdcIconSheetLinks();
    // debugger;

    // debugger;
    const divStylesheetStatus = mkElt("div");
    divStylesheetStatus.style.paddingBottom = "16px";
    switch (objSheets.arrGoogleSymbolsLinks.length) {
        case 0:
            divStylesheetStatus.appendChild(mkElt("div", { style: "font-weight:bold;" }, "No google font link"));
            break;
        case 1:
        default:
            divStylesheetStatus.appendChild(mkElt("div", { style: "font-weight:bold;" }, "Google font links:"));
            const ul = mkElt("ul");
            ul.style.paddingLeft = "1.3rem";
            ul.style.marginTop = "0px";
            ul.style.fontStyle = "italic";

            // const uRef = "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=adb,clear";
            // const urlRef = new URL(uRef);
            // debugger;

            objSheets.arrGoogleSymbolsLinks.forEach(link => {
                if (!(link instanceof HTMLLinkElement)) throw Error("Not HTMLLinkElement");
                console.log("%cGoogle font link", "color:red; font-size:18px;", link);
                const u = new URL(link.href);
                const sp = u.searchParams;
                const names = sp.get("icon_names");
                const arr = names?.split(",");
                const hasNames = arr?.length && arr.length > 0;
                // debugger;
                const li = mkElt("li", undefined, [
                    link.outerHTML,
                ]);
                if (!hasNames) {
                    const divNames = mkElt("div", { style: "font-weight:bold;" }, "(Has all needed icons)");
                    divNames.style.color = "darkgreen";
                    li.appendChild(divNames);
                } else {
                    const divNames = mkElt("div", undefined, [
                        mkElt("span", { style: "font-style:italic; font-weight:bold;" }, "Has: "),
                        arr.join(" ")
                    ]);
                    divNames.style.fontStyle = "normal";
                    divNames.style.fontSize = "0.8rem";
                    li.appendChild(divNames);
                    // const setNames = new Set(arr);
                    // if ((setMdcNeeded instanceof Set)) {
                    const setMdcNeeded = getSetNeededIcons();
                    if ((setMdcNeeded instanceof Set)) {
                        const a = [...setMdcNeeded].every(n => arr.includes(n));
                        if (a) {
                            divNames.style.color = "darkgreen";
                            divNames.prepend(mkElt("div", { style: "font-weight:bold; font-size:1rem;" }, "(Includes all icons needed)"));
                        } else {
                            divNames.style.color = "red";
                            divNames.prepend(mkElt("div", { style: "font-weight:bold; font-size:1rem;" }, "(Some icons missing)"));
                        }
                    }
                    // debugger;
                }
                ul.appendChild(li);
            })
            divStylesheetStatus.appendChild(ul);

    }
    switch (objSheets.arrMyWoff2Links.length) {
        case 0:
            divStylesheetStatus.appendChild(mkElt("div", { style: "font-weight:bold;" }, "No woff2 link"));
            break;
        case 1:
        default:
            divStylesheetStatus.appendChild(mkElt("div", { style: "font-weight:bold;" }, "Woff2 links:"));
            const ul = mkElt("ul");
            ul.style.paddingLeft = "1.3rem";
            ul.style.marginTop = "0px";
            ul.style.fontStyle = "italic";
            objSheets.arrMyWoff2Links.forEach(link => {
                console.log("%cmy woff2 link", "color:red; font-size:18px;", link);
                const li = mkElt("li", undefined, link.outerHTML);
                ul.appendChild(li);
            })
            divStylesheetStatus.appendChild(ul);
    }

    const detWoff2Instructions = mkElt("details", { class: "summary-marker-after" }, [
        mkElt("summary", undefined, "Help"),
        mkElt("p", undefined, `
            Google font symbols can be downloaded directly from Google
            or via a local, small .woff2 file.
            The latter is especially useful for a PWA that should work offline.
            `),
        mkElt("p", undefined, `
            When you download directly from Google there are two ways.
            You can use a general link which is valid for all symbols/icons.
            This is about 4MB.
            `),
        mkElt("p", undefined, `
            Or you can specify in the link which symbols/icons you want.
            This will be just a few kB.
            It will be identical to the .woff2 file you can download here.
            `),
        mkElt("dl", { class: "basic-ui_dl" }, [
            mkElt("dt", undefined, "Used:"),
            mkElt("dd", undefined, "Collected when displaying your web page under localhost"),
            mkElt("dt", undefined, "Must have:"),
            mkElt("dd", undefined, "You decided this when you called .init??"),
            mkElt("dt", undefined, "Always needed:"),
            mkElt("dd", undefined, "Used in CSS files"),
        ]),
        mkElt("p", undefined,
            `
            In your web page there should either be
            a link to google symbol font (around 1MB)
            or a link to the woff2 file (a few kB).
            `),
        mkElt("h6", undefined, [
            "In your web page:",
            mkElt("div", { style: "font-size:0.8rem; opacity:0.6;" }, `(${location.href})`)
        ]),
        divStylesheetStatus,
    ]);
    detWoff2Instructions.style.backgroundColor = "color-mix(in oklab, white 85%, transparent)";
    detWoff2Instructions.style.color = "black";
    detWoff2Instructions.style.borderRadius = "4px";
    detWoff2Instructions.style.padding = "4px 16px";
    detWoff2Instructions.style.margin = "16px 0";

    const setMdcNeeded = getSetNeededIcons();
    const always = [...setMdcIconsAlways].sort().join(", ");
    const mustHave = [...setMdcIconsMustHave].sort().join(", ");
    const used = [...setMdcIconsUsed].sort().join(", ");
    const needed = [...setMdcNeeded].sort().join(", ");

    const bdy = mkElt("div", undefined, [
        mkElt("h2", { style: "font-weight:bold; font-size:1.25rem;" }, "Using a Woff2 file"),
        detWoff2Instructions,

        mkElt("div", undefined, [makeGroupLabel(`Always needed (${setMdcIconsAlways.size}): `), `${always}`]),
        mkElt("div", undefined, [makeGroupLabel(`Must have (${setMdcIconsMustHave.size}): `), `${mustHave}`]),
        mkElt("div", undefined, [makeGroupLabel(`Used (${setMdcIconsUsed.size}): `), `${used}`]),
        mkElt("br"),
        mkElt("div", undefined, [makeGroupLabel(`Needed (${setMdcNeeded.size}): `), `${needed}`]),
        mkElt("br"),
        divWoff2,
        (!foundWoff2File) ?
            "" :
            mkElt("div", undefined, [makeGroupLabel(`Missing in current Woff2 file (${setIconsMissing.size}): `), `${missing}`]),
        eltDownload,
    ]);
    // showDialog(bdy);
    const dlg = mkElt("dialog", undefined, bdy);
    dlg.style.backgroundColor = "blue";
    dlg.style.color = "white";
    dlg.style.opacity = "1";
    dlg.style.outline = "1px solid white";
    document.documentElement.appendChild(dlg);
    dlg.showModal();
    // syncViewPort();
}

/**
 * @param {string} woffUrl 
 * @returns {Promise<string|undefined>}
 */
export async function getMdcSymbolsInWoff2File(woffUrl) {
    // const modWoffCodepoints = await import("./woff-codepoints.js");
    const u = new URL("./woff-codepoints.js", import.meta.url);
    const modWoffCodepoints = await import(u.href);
    // debugger;
    const objWoff2Info = await modWoffCodepoints.getWoff2Info(woffUrl);
    const codepoints = objWoff2Info.codepoints;
    if (codepoints.length == 0) return;

    // const modWoff2MdcSymbols = await import("./woff2-mdc-symbols.js");
    const u2 = new URL("./woff2-mdc-symbols.js", import.meta.url);
    const modWoff2MdcSymbols = await import(u2.href);
    /** @type {Record<string,string>} */
    const codepointToName = await modWoff2MdcSymbols.fetchGoogleSymbolNameMap(mdcIconStyle);
    if (!codepointToName) return;

    // Now you can look up names.  // Several codepoints may map to the same symbol name.
    /** @type {string[]} */
    const names = codepoints.map(/** @param {number} cp */(cp) => codepointToName[cp]);
    const cleanedNames = names.filter(name => { if (typeof name == "string") return name; });
    const strNames = cleanedNames.sort().join(",");
    return strNames;

}

/*
function OLDshowBtnMdcIcons() {

    /////// Make it easy to dismiss the "Get new Woff2"-button:

    // 1. Set to manual to prevent native browser engine flashes
    document.body.appendChild(btnWoff2);
    btnWoff2.showPopover();

    // Define a unified cleanup function
    const cleanupSymbolsPopover = () => {
        btnWoff2.remove();
        document.removeEventListener('click', outsideClickListener, true);
        document.removeEventListener('keydown', escapeKeyListener, true);
    };

    // 2. The outside click handler
    const outsideClickListener =
        /** @param {MouseEvent} event * /
        (event) => {
            if (!btnWoff2.contains(/** @type {Node} * /(event.target))) {
                cleanupSymbolsPopover();
            }
        };

    // 3. The Escape key handler
    const escapeKeyListener =
        /** @param {KeyboardEvent} event * /
        (event) => {
            if (event.key === 'Escape') {
                cleanupSymbolsPopover();
            }
        };

    // 4. Attach both handlers using the capture phase (true)
    document.addEventListener('click', outsideClickListener, true);
    document.addEventListener('keydown', escapeKeyListener, true);


    // Thise must be here (not in the CSS file):
    btnWoff2.style.inset = "auto";
    btnWoff2.style.margin = "0";
    btnWoff2.style.bottom = "15px";
    btnWoff2.style.right = "15px";

    btnWoff2.addEventListener("click",
        /** @param {MouseEvent} evt * /
        evt => {
            evt.stopPropagation();
            btnWoff2.remove();
            void checkWoff2icons("dialog");
        });
}
*/


// let iconsForApp = "";

/**
 * param {string} whichApp 
 * /
export function setMdcIconsFor(whichApp) {
    iconsForApp = whichApp;
    saveStoredIconsUsed();
}
*/


const keyUsedIcons = () => { return `mdc-symbols-used-${urlMyWoff2File}`; }

function getStoredIconsUsed() {
    // debugger;
    const keyIconsUsed = keyUsedIcons();
    const storedIconsUsed = localStorage.getItem(keyIconsUsed);
    if (storedIconsUsed != null) {
        const arrUsed = storedIconsUsed.split(",");
        arrUsed.forEach(sym => {
            if (sym.length == 0) throw Error("sym is empty string");
            setMdcIconsUsed.add(sym);
        });
    }
}
function saveStoredIconsUsed() {
    // debugger;
    // if (location.hostname != "localhost") return;
    // if (!iconsForApp) return;
    if (setMdcIconsUsed.size == 0) return;
    getStoredIconsUsed();
    localStorage.setItem(keyUsedIcons(), [...setMdcIconsUsed].sort().join(","));
    void showBtnMdcIconsStatus();
}


async function mkWOFF2downloadLink() {
    if (0 == mdcIconStyle.length) {
        const msg = "Icon style has not been set (call initMdcIcons)";
        console.error(msg);
        debugger;
        throw Error(msg);
    }
    const ourIcons = getMdcIconsListForWoff2File();
    // debugger;
    const linkWOFF2css = `https://fonts.googleapis.com/css2?family=Material+Symbols+${mdcIconStyle}:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=${ourIcons}`;
    console.log(linkWOFF2css.slice(8));
    let cssResponse;
    // https://web.dev/articles/fetch-api-error-handling
    try {
        cssResponse = await fetch(linkWOFF2css);
    } catch (err) {
        console.error(linkWOFF2css, err);
        debugger;
        throw (err);
    }
    const txtCss = await cssResponse.text();
    const m = txtCss.match(/url\((.*?)\)/m);
    if (m == null) {
        const msg = "Did not find url()";
        console.error(msg);
        debugger;
        throw Error(msg);
    }
    const linkWOFF2 = m[1];
    return linkWOFF2;
}

/**
 * returns {Promise<Set>}
 */
async function _getIconsInMyWoffFile() {
    const woffIconsList = await getMdcSymbolsInWoff2File(urlMyWoff2File);
    // debugger;
    const hasWoffIcons = woffIconsList != undefined;

    // return new Set(hasWoffIcons ? woffIconsList.split(",") : undefined);
    // let theSet = new Set(hasWoffIcons ? woffIconsList.split(",") : undefined);
    // setIconsInMyWoff2File = theSet;

    setIconsInMyWoff2File.clear();
    if (hasWoffIcons) {
        woffIconsList.split(",").forEach(iconName => {
            setIconsInMyWoff2File.add(iconName);
        })
    }
}



/* @typedef {Record<string, string>} CodePoints */

/* @returns {Promise<CodePoints>} */
/*
async function getCodepointsRecords() {
    const response = await fetch('https://cdn.jsdelivr.net/npm/material-icons@latest/iconfont/codepoints.json');
    // console.log("after fetch");
    const codepoints = await response.json();
    // console.log("after response");
    // debugger;
    return codepoints;
}
*/

/*
 * Fetches all valid Google Material Symbols icon names from the CDN.
 *
 * @returns {Promise<Set<string>>} A promise resolving to a Set of snake_case symbol names.
 */
/*
async function OLDgetMaterialSymbolNames() {
    const protocol = 'https:';
    const host = 'https://githubusercontent.com';
    const path = 'google/material-design-icons/master/variablefont/MaterialSymbolsOutlined%5BFILL%2CGRAD%2Copsz%2Cwght%5D.codepoints';

    const response = await fetch(protocol + '//' + host + '/' + path);
    if (!response.ok) {
        throw new Error(`Failed to fetch Material Symbols: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    const names = text
        .trim()
        .split('\n')
        .map(line => line.split(' ')[0]);

    return new Set(names);
}
*/


/**
 * Fetches all valid Google Material Symbols icon names from GitHub.
 *
 * @returns {Promise<Set<string>>} A promise resolving to a Set of snake_case symbol names.
 */
async function getMaterialSymbolNames() {
    const protocol = 'https:';
    const host = ['raw', 'githubusercontent', 'com'].join('.');
    const path = 'google/material-design-icons/master/variablefont/MaterialSymbolsOutlined%5BFILL%2CGRAD%2Copsz%2Cwght%5D.codepoints';

    const response = await fetch(`${protocol}//${host}/${path}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch Material Symbols: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    const names = text
        .trim()
        .split('\n')
        .map(line => line.split(' ')[0]);

    return new Set(names);
}


/* @type {CodePoints} */
// const codepointsRecs = await getCodepointsRecords();


// const knowsHome = await isKnownIconName("home");
// console.log("knowsHome:", knowsHome);

/**
 * @param {string} iconName
 * @returns {boolean}
 */
export function isKnownIconName(iconName) {
    // const response = await fetch('https://cdn.jsdelivr.net/npm/material-icons@latest/iconfont/codepoints.json');
    // console.log("after fetch");
    // const codepoints = await response.json();
    // console.log("after response");
    // return Object.prototype.hasOwnProperty.call(codepoints, iconName);

    // return codepointsRecs[iconName] != undefined
    return setKnownIconNames.has(iconName);
}

// debugger;
/*
setMdcIconsAlways.forEach(iconName => {
    if (!isKnownIconName(iconName)) {
        throw Error(`Unknown icon name: "${iconName}"`);
        debugger;
    } else {
        // console.log("Known icon name:", iconName);
    }
})
*/

function getMdcIconSheetLinks() {
    const linkedSheets = [...document.querySelectorAll("link[rel=stylesheet]")];
    console.log("linkedSheets:", linkedSheets);
    // debugger;
    const arrGoogleSymbolsLinks = linkedSheets.filter(elt => {
        if (!(elt instanceof HTMLLinkElement)) throw Error("elt is not HTMLLinkElement");
        return isGoogleSymbolsLink(elt);
    });
    console.log("arrGoogleSymbols:", arrGoogleSymbolsLinks);
    const arrMyWoff2Links = linkedSheets.filter(elt => {
        if (!(elt instanceof HTMLLinkElement)) throw Error("elt not HTMLLinkElement");
        return isWoff2Link(elt);
    });
    console.log("arrMyWoff2Links:", arrMyWoff2Links);
    const objSheets = {
        arrGoogleSymbolsLinks,
        arrMyWoff2Links
    };
    Object.freeze(objSheets);
    return objSheets;
}
/**
 * @param {HTMLLinkElement} eltLink
 * @returns {false|IconStyle}
 */
function isGoogleSymbolsLink(eltLink) {
    if (!(eltLink instanceof HTMLLinkElement)) throw Error("not link");
    const u = new URL(eltLink.href);
    const sp = u.searchParams;
    const family = sp.get("family");
    const familyName = family?.split(":")[0];

    const isSymbolFont =
        u.origin === "https://fonts.googleapis.com" &&
        u.pathname === "/css2" &&
        Boolean(familyName?.startsWith("Material Symbols "));

    if (!isSymbolFont || !familyName) return false;

    const symbolStyle = familyName?.slice(17)
    if (!isIconStyle(symbolStyle)) {
        const msg = `Not a Material Symbol style: "${symbolStyle}"`;
        console.error(msg);
        debugger;
        throw Error(msg);
    }
    return symbolStyle;
}

/**
 * @param {HTMLLinkElement} eltLink
 * @returns {boolean}
 */
function isWoff2Link(eltLink) {
    if (!(eltLink instanceof HTMLLinkElement)) throw Error("not HTMLLinkElement");
    const u = new URL(eltLink.href);
    const found = u.pathname.endsWith(".woff2");
    return found;
}




export function getMyWoff2FileFontFamily() {
    return myWoff2FileIconFontFamily;
}

/**
 * @param {string} subsetUrl
 */
async function _setFontIconFamily(subsetUrl) {

    const font = new FontFace(myWoff2FileIconFontFamily, `url(${subsetUrl})`, {
        style: "normal",
        weight: "400",
        display: "block"
    });

    try {
        const loadedFont = await font.load();
        document.fonts.add(loadedFont);
        setFontIconCSSvar(`"${myWoff2FileIconFontFamily}", "Material Symbols Outlined"`);
    } catch (err) {
        console.warn("Subset font failed to load, falling back to CDN:", err);
        setFontIconCSSvar(`"Material Symbols Outlined"`);
    } finally {
        // Reveal icons whether the subset succeeded or fell back to CDN
        document.documentElement.classList.add("icons-ready");
    }
}


const knownIconFamilies = [
    "Material Symbols Outlined",
    "Material Symbols Rounded",
    "Material Symbols Sharp",
    "Material Symbols Subset",
    "Material Symbols Basic-UI Subset",
    "Material Symbols App Subset",
];
Object.freeze(knownIconFamilies);
export function getKnownIconFamilies() { return [...knownIconFamilies]; }

/** @type {string[]} */
const foundIconFamilies = [];
/**
 * Look in sheets
 * @returns {string[]}
 * @throws {Error}
 */
export function getFoundIconFamilies() {
    if (0 == foundIconFamilies.length) {
        throw Error("Icon families has not been fetched yet.");
    }
    return [...foundIconFamilies];
}


/** @param {string} fontFamily */
export function setFontIconCSSvar(fontFamily) {
    // "${myIconFontFamily}"
    if (!knownIconFamilies.includes(fontFamily)) {
        const msg = `Unknown font icon family: "${fontFamily}"`;
        console.error(msg);
        debugger;
        throw Error(msg);
    }
    document.documentElement.style.setProperty("--font-icon", fontFamily);
}
/** @returns {string} */
export function getFontIconCSSvar() {
    return getComputedStyle(document.documentElement)
        .getPropertyValue('--font-icon')
        .trim()
        .replace(/^["']|["']$/g, '');
}

/**
 * @param {string} symbolName 
 * @param {string} fontFamily 
 * @returns {Promise<boolean>}
 */
export async function isIconAvailable(symbolName, fontFamily = "Material Symbols Outlined") {
    // 1. Wait for the browser to finish loading active fonts
    await document.fonts.ready;

    // 2. Quick check: is the font family itself registered and loaded?
    if (!document.fonts.check(`24px "${fontFamily}"`)) {
        // return false;
    }
    // Check if ANY registered face for this family is loaded (ignores duplicate 'unloaded' entries)
    const hasLoadedFace = [...document.fonts].some(
        (f) => f.family.replace(/['"]/g, "") === fontFamily && f.status === "loaded"
    );
    if (!hasLoadedFace) {
        return false;
    }

    // 3. Measure text width using an offscreen Canvas
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx == null) {
        throw Error("ctx == null");
    }

    // Measure the raw ligature name in a standard monospace font
    ctx.font = "24px monospace";
    const fallbackWidth = ctx.measureText(symbolName).width;

    // Measure the same string with the Material Symbols font + monospace fallback
    ctx.font = `24px "${fontFamily}", monospace`;
    const symbolWidth = ctx.measureText(symbolName).width;

    // When a ligature resolves to a 24px square icon, its width (~24px) 
    // is significantly narrower than multi-character text like "settings" (~105px).
    return symbolWidth < fallbackWidth;
}

// Example usage:
// true if icon renders, false if missing/unloaded
// isIconAvailable("settings").then((loaded) => { console.log("Is 'settings' loaded?", loaded); });

/**
 * @returns {Set<string>}
 */
function getSetNeededIcons() {
    const setMdcNeeded = new Set()
        // @ts-ignore - linter does not support ES2025 yet
        .union(setMdcIconsAlways)
        .union(setMdcIconsUsed)
        .union(setMdcIconsMustHave);
    return setMdcNeeded;
}


/**
 * @param {string} fontIconFaceName
 * @return {Promise<FontIconRec>}
 */
export async function getFontIconRec(fontIconFaceName) {
    if (!fontIconFaceName.startsWith("Material Symbols ")) {
        throw Error(`fontIconName should start with "Material Symbols "`);
    }
    const shortName = fontIconFaceName.slice(17);
    /** @type {FontIconSuccess} */
    const rec = { fontIcon: fontIconFaceName, isSubset: false };
    switch (shortName) {
        case "Subset":
        case "Basic-UI Subset":
        case "App Subset":
            rec.isSubset = true;
            const arrFF = await getLoadedFontUrls();
            console.log({ arrFF });
            if (arrFF.length > 1) { debugger; }
            if (arrFF.length < 1) {
                debugger;
                const urls = getIconFontUrls(fontIconFaceName);
                console.log(urls);
                if (urls.length == 0) {
                    debugger;
                }
                const u0 = urls[0];
                const u = new URL(u0);
                if (u.host == location.host) {
                    debugger;
                    // const msg = `Can't find "${u0}"`;
                    const spanError = mkElt("span", undefined, [
                        mkElt("div", {
                            style: `
                                font-style:italic;
                                padding: 8px 0;
                                line-height: 1.1;
                                `
                        }, [
                            "@font-face: ",
                            fontIconFaceName
                        ]),
                        "ERROR: Could not find ",
                        mkElt("a", {
                            href: u0,
                            style: "text-decoration:underline;"
                        }, u0),
                        " and no fallback",
                    ]);

                    return {
                        fontIcon: rec.fontIcon,
                        isSubset: true,
                        error: spanError
                    };
                }
                debugger;
            }
            const ff0 = arrFF[0];
            console.log({ ff0 });
            const woff2FileUrl = ff0.fontUrls[0];
            console.log({ woff2FileUrl });
            // @ts-ignore
            const modBasic = await import("../basic-ui/basic-ui.js");
            /** @type {FetchCheckResult} */
            const canFetch = await modBasic.canBeFetched(woff2FileUrl);
            if (canFetch.ok) {
                rec.url = woff2FileUrl;
                // const modWoffCodepoints = await import("./woff-codepoints.js");
                const u = new URL("./woff-codepoints.js", import.meta.url);
                const modWoffCodepoints = await import(u.href);
                const info = await modWoffCodepoints.getWoff2Info(rec.url);
                rec.woffInfo = info;
                return rec;
            }
            console.warn(`${fontIconFaceName}: Could not fetch "${woff2FileUrl}"`);
            const fallbackUrl = ff0.fontUrls[1];
            if (!fallbackUrl) {
                const spanError = mkElt("span", undefined, [
                    `${fontIconFaceName}: Could not fetch `,
                    mkElt("a", {
                        href: woff2FileUrl,
                        style: "text-decoration:underline;"
                    }, woff2FileUrl),
                    " and no fallback",
                ]);
                console.error(spanError.textContent);
                return {
                    fontIcon: rec.fontIcon,
                    isSubset: rec.isSubset,
                    error: spanError
                };
            }
            rec.isFallback = true;
            rec.url = fallbackUrl
            return rec;
        // break;
        default:
            // const defaultUrl = "https://fonts.googleapis.com/css2?family=Material+Symbols+"
            const defaultUrl = "https://fonts.googleapis.com/css2?family=" + fontIconFaceName
                // + ":opsz,wght,FILL,GRAD@24,400,0,0&icon_names=adb,clear,close,delete_forever,enhanced_encryption,info_i,menu,p2p,passkey,phone_android,qr_code_2,route,search,shield_with_heart,visibility"
                + ":opsz,wght,FILL,GRAD@24,400,0,0";
            rec.url = defaultUrl;
            return rec;
    }
}


async function getLoadedFontUrls() {
    // 1. Wait for active fonts to finish loading
    const fontFaceSet = await document.fonts.ready;
    console.warn("getLoadedFontUrls", fontFaceSet);
    debugger;


    // 2. Collect details of fonts that actually loaded
    // const loadedFonts = [...document.fonts].filter((f) => f.status === 'loaded');
    const loadedFonts = [...fontFaceSet].filter(
        (f) => {
            // debugger;
            console.log(f.family, f.status);
            f.status === 'loaded';
        });
    const results = [];

    // 3. Loop through all loaded .css files
    for (const sheet of document.styleSheets) {
        // Skip inline <style> tags if you only care about external .css files
        const cssFile = sheet.href;
        if (!cssFile) continue;

        let rules;
        try {
            rules = sheet.cssRules;
        } catch (err) {
            // Happens only if the .css file is on a different domain without CORS headers
            console.warn(`Skipped cross-origin stylesheet: ${cssFile}`, err);
            continue;
        }

        for (const rule of rules) {
            if (rule instanceof CSSFontFaceRule) {
                const family = rule.style.getPropertyValue('font-family').replace(/['"]/g, '').trim();
                const weight = rule.style.getPropertyValue('font-weight') || '400';
                const style = rule.style.getPropertyValue('font-style') || 'normal';
                const src = rule.style.getPropertyValue('src');

                // foundIconFamilies.push(family)

                // Check if this specific @font-face matches a font in document.fonts
                const isLoaded = loadedFonts.some(
                    (f) => f.family.replace(/['"]/g, '').trim() === family
                );

                if (isLoaded && src) {
                    // Extract URLs and resolve relative paths against the .css file's location
                    const urls = [...src.matchAll(/url\(['"]?([^'")]+)['"]?\)/gi)].map(
                        (match) => new URL(match[1], cssFile).href
                    );

                    results.push({
                        family,
                        weight,
                        style,
                        cssFile,
                        fontUrls: urls,
                    });
                }
            }
        }
    }

    return results;
}
// Usage
// getLoadedFontUrls().then(console.log);


/**
 * Finds all resolved font URLs declared for a given @font-face family name.
 *
 * @param {string} familyName
 * @returns {string[]}
 */
function OLDgetIconFontUrls(familyName) {
    const urls = [];

    for (const sheet of document.styleSheets) {
        let rules;
        try {
            rules = sheet.cssRules; // Skip cross-origin stylesheets
        } catch {
            continue;
        }

        for (const rule of rules) {
            if (rule instanceof CSSFontFaceRule) {
                const family = rule.style.getPropertyValue('font-family').replaceAll(/['"]/g, '').trim();
                if (family === familyName) {
                    const src = rule.style.getPropertyValue('src');
                    for (const match of src.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
                        urls.push(new URL(match[1], sheet.href || document.baseURI).href);
                    }
                }
            }
        }
    }

    return urls;
}



/**
 * Checks URLs referenced by matching CSS @font-face rules.
 *
 * @typedef {Object} FontUrlCheckResult
 * @property {string} family Font-family name declared by the rule.
 * @property {string} url Font URL, or a placeholder for an inline data URI.
 * @property {boolean} ok Whether the request completed successfully.
 * @property {number|string} status HTTP status, or an error message.
 */


/**
 * @typedef {Object} RecFontFaceRule
 * @property {string} sheet
 * @property {string} family
 * @property {string[]} srcUrls
*/

/** @type {Map<string, RecFontFaceRule>} */
const collectedFontFaceRules = new Map();
function collectFontFaceRules() {
    // debugger;
    for (const sheet of document.styleSheets) {
        /** @type {CSSRuleList} */
        let rules;
        try {
            // const ownerNode = sheet.ownerNode;
            // console.log("%cownerNode:", "font-size:18px", ownerNode);
            rules = sheet.cssRules;
        } catch {
            console.warn('%cSkipped cross-origin stylesheet (no CORS):', "color:red;font-size:18px;", sheet.href);
            continue;
        }

        const baseUrl = sheet.href || document.baseURI;

        for (const rule of rules) {
            if (!(rule instanceof CSSFontFaceRule)) continue;

            const family = rule.style.getPropertyValue('font-family').replace(/['"]/g, '').trim();
            // if (family != fontFaceFamily) continue;

            const src = rule.style.getPropertyValue('src');

            const uniqueUrls = new Set(
                [...src.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)]
                    .map(match => new URL(match[1], baseUrl).href)
            );

            /** @type {RecFontFaceRule} */
            const recFontFaceRule = {
                family, uniqueUrls
            }
            if (collectedFontFaceRules.has(family)) {
                throw Error(`Font face family redeclared: "${family}"`);
            };
            collectedFontFaceRules.set(family, recFontFaceRule);

            /*
            // FIX-ME:
            for (const url of uniqueUrls) {
                // Skip inline data: URIs
                if (url.startsWith('data:')) {
                    results.push({ family, url: 'data:... (inline)', ok: true, status: 200 });
                    continue;
                }
            }
            */
        }

    }
}


/**
 * @param {string} fontFaceFamily
 * @returns {Promise<FontUrlCheckResult[]>} The font URL check results.
 */
export async function checkFontUrls(fontFaceFamily) {
    debugger;
    /** @type {FontUrlCheckResult[]} */
    const results = [];

    for (const sheet of document.styleSheets) {
        /** @type {CSSRuleList} */
        let rules;
        try {
            // const ownerNode = sheet.ownerNode;
            // console.log("%cownerNode:", "font-size:18px", ownerNode);
            rules = sheet.cssRules;
        } catch {
            console.warn('%cSkipped cross-origin stylesheet (no CORS):', "color:red;font-size:18px;", sheet.href);
            continue;
        }

        const baseUrl = sheet.href || document.baseURI;

        for (const rule of rules) {
            if (!(rule instanceof CSSFontFaceRule)) continue;

            const family = rule.style.getPropertyValue('font-family').replace(/['"]/g, '').trim();
            if (family != fontFaceFamily) continue;

            const src = rule.style.getPropertyValue('src');

            const uniqueUrls = new Set(
                [...src.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)]
                    .map(match => new URL(match[1], baseUrl).href)
            );

            for (const url of uniqueUrls) {
                // Skip inline data: URIs
                if (url.startsWith('data:')) {
                    results.push({ family, url: 'data:... (inline)', ok: true, status: 200 });
                    continue;
                }

                try {
                    let res = await fetch(url, { method: 'HEAD' });
                    // Some CDNs reject HEAD with 405; retry with GET if needed
                    if (res.status === 405) {
                        res = await fetch(url, { method: 'GET' });
                    }
                    results.push({ family, url, ok: res.ok, status: res.status });
                } catch (err) {
                    // Network failure or missing Access-Control-Allow-Origin header on the font file
                    results.push({
                        family,
                        url,
                        ok: false,
                        status: err instanceof Error ? err.message : String(err)
                    });
                }
            }
        }

    }

    console.table(results);
    return results;
}


// void checkFontUrls("my family");
collectFontFaceRules();
console.log({ collectedFontFaceRules });
debugger;