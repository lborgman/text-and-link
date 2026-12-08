// @ts-check
// debugger;
const WOFF_CODEPOINTS_VER = "0.0.1";
window["logConsoleHereIs"](`here is woff-codepoints.js ${WOFF_CODEPOINTS_VER}`);
if (document.currentScript) throw Error("import .currentScript"); // is module


/* @type {undefined|Promise<any[]>} */
/** @type {undefined|Promise<Woff2Info>} */
let promCodePoints;

/**
 * @param {string} woffUrl 
 * @returns {Promise<Woff2Info>}
 */
export function getWoff2Info(woffUrl) {
    promCodePoints = promCodePoints || fontkitGetWoff2Info(woffUrl);
    return promCodePoints;
}
/**
 * @typedef {object} Woff2Info
 * @property {number[]} codepoints
 * @property {string} familyName
 * @property {Object[]} variationAxes
 */
/**
 * @param {string} woffUrl 
 * @returns {Promise<Woff2Info>}
 * @throws {Error}
 */
async function fontkitGetWoff2Info(woffUrl) {
    console.warn("%cfontkitGetWoff2Info", "font-size:18px;", woffUrl);
    let response;
    try {
        response = await fetch(woffUrl);
    } catch (err) {
        console.error(woffUrl, err);
        // throw Error(err);
        throw err;
    }
    if (!response.ok) {
        if (response.status == 404) {
            throw Error(`Could not find "${woffUrl}"`);
        }
    }
    const arrayBuffer = await response.arrayBuffer();

    const fontkitUrl = "https://esm.sh/fontkit";
    const modFontkit = await (async () => {
        try {
            return await import(fontkitUrl);
        } catch (err) {
            console.error(err);
            throw Error(`Could not get fontkit: ${fontkitUrl}`);
        }
    })();

    const font = modFontkit.create(new Uint8Array(arrayBuffer));
    console.log('.familyName:', font.familyName); // "Material Symbols Outlined"
    console.log('.fullName:', font.fullName);        // "Material Symbols Outlined Regular"
    console.log('.variationAxes:', Object.keys(font.variationAxes)); // ['FILL', 'wght', 'GRAD', 'opsz']

    const codepoints = font.characterSet; // Array of codepoints (numbers)
    const familyName = font.familyName;
    const variationAxes = font.variationAxes
    return {
        codepoints,
        familyName,
        variationAxes,
    }
}
