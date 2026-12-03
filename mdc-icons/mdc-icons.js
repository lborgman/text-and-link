// @ts-check

// ts-ignore
// const mkElt = window["mkElt"];

const isLocalHost = Boolean(
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]' // IPv6 loopback
);
if (!isLocalHost) {
    const msg = "This file should only be loaded in localhost";
    console.error(msg);
    debugger;
    throw Error(msg);
}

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

let mdcIconsClass = "";

const idBtnWoff2 = "button-woff2-symbols";
const btnWoff2 = mkElt("button", { id: idBtnWoff2 }, "Woff2: download file!");

showBtnMdcIcons();

/**
 * @param {number} msTimeOut
 * @returns {Promise<boolean>}
 */
async function onPublicInternet(msTimeOut = 3000) {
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
        console.log("on public internet");
        return true;
    } catch {
        console.log("not on public internet");
        return false;
    } finally {
        clearTimeout(tmr);
    }
}


const setMdcIconsUsed = new Set();
const setMdcIconsMustHave = new Set();
const setMdcIconsAlways = new Set();
let setMdcNeeded = new Set();
// setMdcIconsUsed.add("edit_off"); // FIX-ME: Do I still need this?
// addToUsed("edit_off"); // FIX-ME: Do I still need this?
/**
 * @param {string} iconName 
 * @throws {Error}
 */
async function addToUsedIcons(iconName) {
    if (setMdcIconsUsed.has(iconName)) { return; }
    const knowsIt = await isKnownIconName(iconName);
    if (!knowsIt) { throw Error(`There is no icon named "${iconName}"`) }
    setMdcIconsUsed.add(iconName);
}

/**
 * @param {string} iconName
 * @return {HTMLSpanElement}
 * @throws {Error}
 */
export function mkMdcIcon(iconName) {
    addToUsedIcons(iconName);
    // if (mdcIconsClass.length == 0) { throw Error("mdcIconsClass is not set"); }
    // beer.css uses <i>
    const eltIcon = mkElt("i", undefined, iconName);
    return eltIcon;
}

const setIconsInMyWoff2File = new Set();


const mdcIconRegex = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/**
 * param {IconStyle} iconStyle
 * @param {string[]} [mustHaveIcons]
 * @throws {Error}
 */
// export async function initMdcIcons(iconStyle, mustHaveIcons = []) {
export async function initMdcIcons(mustHaveIcons = []) {
    const isIconNameArray = (/** @type {any} */ val) =>
        Array.isArray(val) && val.every((item) =>
            typeof item === 'string' && mdcIconRegex.test(item));
    if (!isIconNameArray(mustHaveIcons)) { throw Error(`mustHaveIcons must be array of icon names`) };
    // if (!isIconStyle(iconStyle)) throw Error(`Not iconStyle: "${iconStyle}"`);

    // debugger;
    mustHaveIcons.forEach(icon => {
        // addToUsedIcons(icon);
        setMdcIconsMustHave.add(icon);
    });

    let strNetworkErr = "";
    // mdcIconStyle = iconStyle;
    const onInternet = await onPublicInternet();
    if (!onInternet) {
        strNetworkErr = "off Internet";
    }
    if ("" == strNetworkErr)
        try {
            await getIconsInMyWoffFile();
        } catch (err) {
            console.log("err:", err);
            if (err instanceof Error) {
                strNetworkErr = err.message;
            } else {
                strNetworkErr = String(err);
            }
        }
    if ("" != strNetworkErr) {
        console.error("initMdcIcons:", strNetworkErr);
        btnWoff2.textContent = `Woff2: ${strNetworkErr}`;
        btnWoff2.style.outline = "2px dotted red";
        btnWoff2.style.pointerEvents = "none";
        return;
    }
}

const myDir = new URL('./', import.meta.url).href;
// FIX-ME: What format do I need here:
const urlMyWoff2File = `${myDir}woff2/my-symbols.woff2`;



function getOurMdcIconsList() {
    if (setMdcIconsUsed.has("")) debugger;
    return [...setMdcIconsUsed].sort().join(",");
}

/**
 * @param {string} action
 */
async function checkWoff2icons(action) {
    // debugger;
    if (!["justCheck", "dialog"].includes(action)) throw Error(`Unknown action parameter: "${action}"`);
    const myMdcWoffSymbolsList = await getMdcSymbolsInWoff2File(urlMyWoff2File);
    const hasWoffIcons = myMdcWoffSymbolsList != undefined;

    // FIX-ME: Why did I need two variables for this? Do I still need that???
    const setIconsInWoff2File = setIconsInMyWoff2File;
    const foundWoff2File = setIconsInMyWoff2File.size > 0;
    setIconsInWoff2File.add("edit"); // FIX-ME: mapping codepoints problem
    setIconsInWoff2File.add("favorite"); // FIX-ME: mapping codepoints problem

    const setIconsMissing = new Set();
    setMdcIconsUsed.forEach(sym => {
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

    const always = [...setMdcIconsAlways].sort().join(", ");
    const mustHave = [...setMdcIconsMustHave].sort().join(", ");
    const used = [...setMdcIconsUsed].sort().join(", ");
    setMdcNeeded = new Set()
        // @ts-ignore - linter does not support ES2025 yet
        .union(setMdcIconsAlways)
        .union(setMdcIconsUsed)
        .union(setMdcIconsMustHave);
    // debugger;
    const needed = [...setMdcNeeded].sort().join(", ");

    const missing = [...setIconsMissing].sort().join(", ");
    const woff2 = [...setIconsInWoff2File].sort().join(", ");
    window.console.log(`Missing in woff file: "${missing}",\nsee console for .woff download link`);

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

            const uRef = "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=adb,clear";
            const urlRef = new URL(uRef);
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
            mkElt("div", undefined, [makeGroupLabel(`Missing (${setIconsMissing.size}): `), `${missing}`]),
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
async function getMdcSymbolsInWoff2File(woffUrl) {
    const modWoffCodepoints = await import("./woff-codepoints.js");
    // debugger;
    const objWoff2Info = await modWoffCodepoints.getWoff2Info(woffUrl);
    const codepoints = objWoff2Info.codepoints;
    if (codepoints.length == 0) return;

    const modWoff2MdcSymbols = await import("./woff2-mdc-symbols.js");
    /** @type {Record<string,string>} */
    const codepointToName = await modWoff2MdcSymbols.fetchGoogleSymbolNameMap(mdcIconStyle);
    if (!codepointToName) return;

    // Now you can look up names:
    /** @type {string[]} */
    const names = codepoints.map(cp => codepointToName[cp]);
    const cleanedNames = names.filter(name => { if (typeof name == "string") return name; });
    const strNames = cleanedNames.sort().join(",");
    return strNames;

}

function showBtnMdcIcons() {



    /////// Make it easy to dismiss the "Get new Woff2"-button:

    // 1. Set to manual to prevent native browser engine flashes
    btnWoff2.setAttribute("popover", "manual");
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
        /** @param {MouseEvent} event */
        (event) => {
            if (!btnWoff2.contains(/** @type {Node} */(event.target))) {
                cleanupSymbolsPopover();
            }
        };

    // 3. The Escape key handler
    const escapeKeyListener =
        /** @param {KeyboardEvent} event */
        (event) => {
            if (event.key === 'Escape') {
                cleanupSymbolsPopover();
            }
        };

    // 4. Attach both handlers using the capture phase (true)
    document.addEventListener('click', outsideClickListener, true);
    document.addEventListener('keydown', escapeKeyListener, true);



    btnWoff2.style.inset = "auto";
    btnWoff2.style.margin = "0";
    btnWoff2.style.bottom = "15px";
    btnWoff2.style.right = "15px";
    btnWoff2.addEventListener("click",
        /** @param {MouseEvent} evt */
        evt => {
            evt.stopPropagation();
            btnWoff2.remove();
            checkWoff2icons("dialog");
        });
}


let iconsForApp = "";

/**
 * param {string} whichApp 
 * /
export function setMdcIconsFor(whichApp) {
    iconsForApp = whichApp;
    saveStoredIconsUsed();
}
*/


const keyUsedIcons = () => { return `mdc-symbols-used-${urlMyWoff2File}`; }
const keyMustHaveIcons = () => { return `mdc-symbols-must-have-${urlMyWoff2File}`; }

function getStoredIconsUsed() {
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
    if (location.hostname != "localhost") return;
    if (!iconsForApp) return;
    getStoredIconsUsed();
    if (setMdcIconsUsed.size == 0) return;
    localStorage.setItem(keyUsedIcons(), [...setMdcIconsUsed].sort().join(","));
}


async function mkWOFF2downloadLink() {
    const ourIcons = getOurMdcIconsList();
    if (0 == mdcIconStyle.length) {
        const msg = "Icon style has not been set (call initMdcIcons)";
        console.error(msg);
        debugger;
        throw Error(msg);
    }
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
async function getIconsInMyWoffFile() {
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



/** @typedef {Record<string, string>} CodePoints */

/** @returns {Promise<CodePoints>} */
async function getCodepointsRecords() {
    const response = await fetch('https://cdn.jsdelivr.net/npm/material-icons@latest/iconfont/codepoints.json');
    // console.log("after fetch");
    const codepoints = await response.json();
    // console.log("after response");
    // debugger;
    return codepoints;
}

/** @type {CodePoints} */
const codepoints = await getCodepointsRecords();
const knowsHome = await isKnownIconName("home");
console.log("knowsHome:", knowsHome);

/**
 * @param {string} iconName
 * @returns {Promise<boolean>}
 */
async function isKnownIconName(iconName) {
    // const response = await fetch('https://cdn.jsdelivr.net/npm/material-icons@latest/iconfont/codepoints.json');
    // console.log("after fetch");
    // const codepoints = await response.json();
    // console.log("after response");
    // return Object.prototype.hasOwnProperty.call(codepoints, iconName);
    return codepoints[iconName] != undefined
}
// addToUsedIcons("edit_off"); // FIX-ME: Do I still need this?
// addToUsedIcons("expand_more"); // Used in CSS for <details>/<summary>
setMdcIconsAlways.add("edit_off"); // FIX-ME: Do I still need this?
setMdcIconsAlways.add("expand_more"); // Used in CSS for <details>/<summary>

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

/*
This is not how it is done...
function setIconStyleFromSheets() {
    const linkedSheets = document.querySelectorAll("link[rel=stylesheet]");
    let first, firstSymbolStyle, n = 0;
    for (const elt of linkedSheets) {
        if (!(elt instanceof HTMLLinkElement)) throw Error("Not HTMLLinkElement");
        const symbolStyle = isGoogleSymbolsLink(elt) || isWoff2Link(elt);
        if (symbolStyle) {
            console.log("LINKED SHEET", symbolStyle, elt);
            first = first || elt;
            firstSymbolStyle = firstSymbolStyle || symbolStyle;
            n++;
        }
    }
    console.log(n, "first", firstSymbolStyle, first);
    mdcIconsClass = "Outlined"; // FIX-ME;
}
setIconStyleFromSheets();
*/

// checkFontIcon();
function checkFontIcon() {
    const fontIcon = getComputedStyle(document.documentElement)
        .getPropertyValue('--font-icon')
        .trim()
        .replace(/^["']|["']$/g, '');
    const fontIconGood = "Material Symbols Subset";
    if (fontIcon == fontIconGood) {
        console.log("%c:root --font-icon is ok: ", "color: green; background:black; padding:2px;", fontIcon);
        return;
    }
    const msg = `:root --font-icon:"${fontIcon}", should be "${fontIconGood}"`;
    console.error(msg);
    debugger;
    throw Error(msg);
}



// const subsetUrl = "../mdc-icons/woff2/my-symbols.woff2";
const subsetUrl = urlMyWoff2File;
const font = new FontFace("My Custom Symbols", `url(${subsetUrl})`, {
  style: "normal",
  weight: "400",
  display: "block"
});

try {
  const loadedFont = await font.load();
  document.fonts.add(loadedFont);
  document.documentElement.style.setProperty(
    "--font-icon",
    '"My Custom Symbols", "Material Symbols Outlined"'
  );
} catch (err) {
  console.warn("Subset font failed to load, falling back to CDN:", err);
  document.documentElement.style.setProperty(
    "--font-icon",
    '"Material Symbols Outlined"'
  );
} finally {
  // Reveal icons whether the subset succeeded or fell back to CDN
  document.documentElement.classList.add("icons-ready");
}
