// @ts-check
// debugger;
const WOFF_CODEPOINTS_VER = "0.0.1";
window["logConsoleHereIs"](`here is woff-codepoints.js ${WOFF_CODEPOINTS_VER}`);
if (document.currentScript) throw Error("import .currentScript"); // is module


/* @type {undefined|Promise<any[]>} */
/* @type {undefined|Promise<Woff2Info>} */
/** @type {{ [url: string]: Promise<Woff2Info> | undefined }} */
const promCodePoints = {};

/*
class NotFoundError extends Error {
    /** @param {string} message * /
    constructor(message) {
        super(message);
        this.name = "NotFoundError";
    }
}
*/

/**
 * @param {string} woffUrl 
 * @returns {Promise<Woff2Info>}
 */
export function getWoff2Info(woffUrl) {
    const prom = promCodePoints[woffUrl] || fontkitGetWoff2Info(woffUrl);
    promCodePoints[woffUrl] = prom;
    return prom;
}
/**
 * @typedef {object} Woff2Info
 * @property {number[]} codepoints
 * @property {string} familyName
 * @property {Object[]} variationAxes
 * @property {string} [error]
 */


/**
 * @param {string} possibleWoffUrl
 * @returns {Promise<Woff2Info>}
 * @throws {NotFoundError}
 */
async function fontkitGetWoff2Info(possibleWoffUrl) {
    console.warn("%cfontkitGetWoff2Info", "font-size:18px;", possibleWoffUrl);
    const woffUrl = await getActualFontUrl(possibleWoffUrl);
    let response;
    try {
        response = await fetch(woffUrl);
    } catch (err) {
        console.log(response);
        debugger;
        console.error(woffUrl, err);
        throw err;
        // xeturn { error: String(err) }
    }
    if (!response.ok) {
        if (response.status == 404) {
            const error = `Could not find "${woffUrl}"`;
            // throw new NotFoundError(error);
            return {
                error,
                codepoints: [],
                familyName: "",
                variationAxes: []
            }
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

/**
 * @param {string} url 
 * @returns {Promise<string>}
 * @throws {Error}
 */
async function getActualFontUrl(url) {
    const response = await fetch(url);

    const contentType = response.headers.get("content-type") || "";

    // Already a font
    if (
        contentType.includes("font") ||
        url.endsWith(".woff2")
    ) {
        return url;
    }

    // Google Fonts CSS
    if (contentType.includes("css") || contentType.includes("text/plain")) {
        const css = await response.text();

        const match = css.match(
            /url\((https:\/\/[^)]+\.woff2)\)/i
        );

        if (!match) {
            throw Error("No WOFF2 URL found in CSS");
        }

        return match[1];
    }

    throw Error(`Unexpected content type: ${contentType}`);
}