/*
    Color themes can not be implemented as ES6 modules
    since JavsScript modules are not exectued like this:

        Even if your ES Modules are completely downloaded,
        parsed, and ready to go in memory, the JavaScript
        engine will refuse to execute the module code
        until all preceding page CSS has finished loading
        and parsing into the CSSOM (CSS Object Model)

    So this JavaScript file is not loaded as a module.
    Load it like this:

      <script src="PATH/basic-ui-color-theme-loader.js"
        blocking="rendering"></scipt>

    To avoid cluttering the global name space this file
    defines only a single global object:

        globalThis.BasicUI_ColorThemes

    Nothing else is added to globalThis!

    Usage:
        const { color, dark, variant } = getYourSavedTheme();
        const themePalette = BasicUI_ColorThemes.generateTheme(color, dark, variant);
        BasicUI_ColorThemes.applyTheme(themePalette);

    For more info see jsDoc below for those two functions.

*/


// Note: the @typdef:s here will be global!

/**
 * @typedef {Object} ColorTheme
 * @property {string} [color] - CSS color
 * @property {boolean} [dark]
 * @property {string} [variant]
 */

/* *
 * @typedef {Object} ColorThemeVariables
 * @property {string} "--primary"
 * @property {string} "--primary-container"
 * @property {string} "--secondary"
 * @property {string} "--secondary-container"
 * @property {string} "--tertiary"
 * @property {string} "--tertiary-container"
 * @property {string} "--surface"
 * @property {string} "--surface-variant"
 * @property {string} "--on-surface"
 * @property {string} "--on-surface-variant"
 * @property {string} "--outline"
 * @property {string} "--outline-variant"
 * @property {string} "--inverse-surface"
 * @property {string} "--inverse-primary"
 * @property {string} "--error"
 * @property {string} "--error-container"
 * @property {string} "--backdrop" - Light Mode Backdrop
 * @property {string} "--link-color"
 * @property {string} "--link-hover"
 */
/**
 * @typedef {{
 *   "--primary": string,
 *   "--primary-container": string,
 *   "--secondary": string,
 *   "--secondary-container": string,
 *   "--tertiary": string,
 *   "--tertiary-container": string,
 *   "--surface": string,
 *   "--surface-dim": string,
 *   "--surface-bright": string,
 *   "--surface-container": string,
 *   "--surface-container-low": string,
 *   "--surface-container-lowest": string,
 *   "--surface-container-high": string,
 *   "--surface-container-highest": string,
 *   "--surface-variant": string,
 *   "--inverse-on-surface": string,
 *   "--on-primary": string,
 *   "--on-primary-container": string,
 *   "--on-secondary": string,
 *   "--on-secondary-container": string,
 *   "--on-surface": string,
 *   "--on-surface-variant": string,
 *   "--on-tertiary": string,
 *   "--on-tertiary-container": string,
 *   "--outline": string,
 *   "--outline-variant": string,
 *   "--inverse-surface": string,
 *   "--inverse-primary": string,
 *   "--error": string,
 *   "--on-error": string,
 *   "--error-container": string,
 *   "--on-error-container": string,
 *   "--backdrop": string,
 *   "--link-color": string,
 *   "--link-hover": string
 * }} ColorThemeVariables
 */

/**
 * @typedef {(
 *     'neutral'|'tonalSpot'|'vibrant'|'expressive'|'fidelity'
 *     |'content'|'fruitSalad'|'rainbow'|'monochrome'
 * )} M3SchemeVariant
 */
/**
 * @typedef {{
 *   generateTheme: (baseInput: string, isDark?: boolean, variant?: M3SchemeVariant) => ColorThemeVariables,
 *   applyTheme: (colorTheme: ColorThemeVariables, targetElement?: HTMLElement) => void,
 *   applyThemeSeed: (colorThemeSeed: ColorThemeSeed, targetElement?: HTMLElement) => void,
 *   storeTheme: (colorTheme: ColorThemeSeed) => void,
 *   retrieveThemeSeed: () => ColorThemeSeed,
 *   resetTheme: () => void,
 *   applyInitialTheme: () => void
 * }} BasicUI_ColorThemesAPI
 */
/**
 * @typedef {Object} ColorThemeSeed
 * @property {string} color
 * @property {boolean} dark
 * @property {M3SchemeVariant} variant
 */
{
    const s = location.href;
    const storagePrefix = s.slice(0, s.lastIndexOf("/") + 1);
    globalThis.keyColorTheme = `${storagePrefix}-theme`;
}

(function () {
    // console.log("basic-ui-color-themes-loader is here!!!");
    // Define your public methods
    /** @type {BasicUI_ColorThemesAPI} */
    const publicAPI = {
        /*
         * Generates a full Material Design 3 color palette with variant support.
         *  @param {string} baseInput - Seed color hex code or standard CSS color name.
         *  @param {boolean} [isDark=false] - Optional flag to generate dark mode tokens.
         *  @param {'tonalSpot'|'vibrant'|'expressive'|'fidelity'|'content'|'fruitSalad'|'rainbow'|'monochrome'} [variant='tonalSpot'] - M3 Scheme Variant.
         *  returns {Record<string, string>} Object containing CSS custom properties.
         *  @returns {ColorThemeVariables} Object containing CSS custom properties.
         *  @throws {TypeError}
         */
        generateTheme: function (baseInput, isDark, variant) {
            return generateMaterial3ThemePalette(baseInput, isDark, variant);
        },

        /**
         *  param {Record<string, string>} colorTheme - containing CSS custom properties.
         *  @param {ColorThemeVariables} colorTheme - containing CSS custom properties.
         *  @param {HTMLElement} [targetElement]
         */
        applyTheme: function (colorTheme, targetElement = document.documentElement) {
            checkIsColorTheme(colorTheme);
            Object.entries(colorTheme).forEach(([prop, value]) => {
                const oldV = targetElement.style.getPropertyValue(prop);
                targetElement.style.setProperty(prop, value);
                /*
                // if ("--primary-container" == prop) {
                if ("--primary" == prop) {
                    const newV = targetElement.style.getPropertyValue(prop);
                    console.warn("prop applyTheme", prop, `${oldV} => ${newV}`, colorTheme);
                }
                */
            });
        },

        /**
         *  param {Record<string, string>} colorTheme - containing CSS custom properties.
         *  @param {ColorThemeSeed} colorThemeSeed - containing CSS custom properties.
         *  @param {HTMLElement} [targetElement]
         */
        applyThemeSeed: function (colorThemeSeed, targetElement = document.documentElement) {
            checkIsColorThemeSeed(colorThemeSeed);
            const { color, dark, variant } = colorThemeSeed;
            const colorTheme = this.generateTheme(color, dark, variant);
            this.applyTheme(colorTheme, targetElement);
        },

        /**
         * Retrieved stored
         * @returns {ColorThemeSeed}
         */
        retrieveThemeSeed: function () {
            const strJson = localStorage.getItem(globalThis.keyColorTheme);
            if (strJson == null) {
                // Default theme:
                const color = "green";
                const dark = true;
                const variant = "vibrant";

                return { color, dark, variant }
            }
            const objJson = JSON.parse(strJson)
            return objJson;
        },
        /**
         * @param {ColorThemeSeed} colorSeed 
         */
        storeThemeSeed: function (colorSeed) {
            checkIsColorThemeSeed(colorSeed);
            const strJson = JSON.stringify(colorSeed);
            localStorage.setItem(globalThis.keyColorTheme, strJson);
        },
        resetTheme: function () {
            localStorage.removeItem(globalThis.keyColorTheme);
            this.applyInitialTheme();
        },
        applyInitialTheme: function () {
            const { color, dark, variant } = this.retrieveThemeSeed();
            this.applyTheme(this.generateTheme(color, dark, variant));
        }

    };

    // Freeze the object to prevent any modifications, additions, or deletions
    Object.freeze(publicAPI);

    // Attach it to the global scope
    /** @type {typeof publicAPI} */
    globalThis.BasicUI_ColorThemes = publicAPI;

    /**
     * Generates a minimal Material Design color palette.
     * @param {string} baseInput - Seed color hex code or standard CSS color name.
     * @param {boolean} [isDark=false] - Optional flag to generate dark mode tokens.
     * returns {Record<string, string>} Object containing CSS custom properties.
     * @returns {ColorThemeVariables} Object containing CSS custom properties.
     * @throws {TypeError}
     */
    function generateMaterial2ThemePalette(baseInput, isDark = false) {
        // Convert color name or raw hex string to normalized 6-digit hex
        let hex = baseInput.startsWith("#") ? baseInput : colorNameToHex(baseInput);
        if (!hex) {
            throw TypeError(`Invalid color format or name: "${baseInput}"`);
        }

        hex = hex.replace("#", "");
        if (hex.length === 3) {
            hex = hex.split("").map((c) => c + c).join("");
        }

        // Convert Hex to HSL
        const r = parseInt(hex.substring(0, 2), 16) / 255;
        const g = parseInt(hex.substring(2, 4), 16) / 255;
        const b = parseInt(hex.substring(4, 6), 16) / 255;

        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
                default:
                    throw Error(`${max}, did not match rgb`);
            }
            h /= 6;
        }

        const hDeg = Math.round(h * 360);
        const sPct = Math.round(s * 100);

        /**
         * Converts HSL color values to a 6-digit hexadecimal color string.
         * @param {number} h - Hue angle in degrees (0–360).
         * @param {number} s - Saturation percentage (0–100).
         * @param {number} l - Lightness percentage (0–100).
         * @returns {`#${string}`} Hex color string (e.g., "#3b82f6").
         */
        const hslToHex = (h, s, l) => {
            l = Math.min(100, Math.max(0, l)) / 100;
            s = Math.min(100, Math.max(0, s)) / 100;
            const a = s * Math.min(l, 1 - l);
            /**
             * Computes a single 2-digit hex channel component for the given color offset.
             * @param {number} n - Channel offset (0 for red, 8 for green, 4 for blue).
             * @returns {string} 2-character lowercase hexadecimal string (e.g., "0f").
             */
            const f = (n) => {
                const k = (n + h / 30) % 12;
                const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
                return Math.round(255 * color).toString(16).padStart(2, "0");
            };
            return `#${f(0)}${f(8)}${f(4)}`;
        };

        // Branch token calculations for Light vs Dark mode
        if (isDark) {
            return {
                "--primary": hslToHex(hDeg, Math.min(sPct + 10, 100), 75),
                "--primary-container": hslToHex(hDeg, sPct, 25),

                "--secondary": hslToHex((hDeg - 15 + 360) % 360, Math.max(sPct - 10, 10), 70),
                "--secondary-container": hslToHex((hDeg - 15 + 360) % 360, Math.max(sPct - 10, 10), 28),

                "--tertiary": hslToHex((hDeg + 170) % 360, Math.min(sPct + 10, 90), 68),
                "--tertiary-container": hslToHex((hDeg + 170) % 360, Math.min(sPct + 10, 90), 22),

                "--surface": hslToHex(hDeg, 10, 8),
                "--surface-variant": hslToHex(hDeg, 12, 19),

                "--on-surface": hslToHex(hDeg, 10, 90),
                "--on-surface-variant": hslToHex(hDeg, 12, 72),

                "--outline": hslToHex(hDeg, 8, 48),
                "--outline-variant": hslToHex(hDeg, 10, 24),

                "--inverse-surface": hslToHex(hDeg, 10, 92),
                // "--on-inverse-surface": hslToHex(hDeg, 10, 18),
                "--inverse-on-surface": hslToHex(hDeg, 10, 20),
                "--inverse-primary": hslToHex(hDeg, sPct, 45),

                "--error": "#f87171",
                "--error-container": "#7f1d1d",

                // Dark Mode Backdrop
                "--backdrop": `hsl(${hDeg}deg 20% 5% / 72%)`,

                "--link-color": "hsl(212deg 100% 75%)",
                "--link-hover": "hsl(212deg 100% 85%)",

                // Dark Mode additions:
                "--on-primary": hslToHex(hDeg, sPct, 20),
                "--on-primary-container": hslToHex(hDeg, Math.min(sPct + 10, 100), 90),
                "--on-secondary": hslToHex((hDeg - 15 + 360) % 360, Math.max(sPct - 10, 10), 20),
                "--on-secondary-container": hslToHex((hDeg - 15 + 360) % 360, Math.max(sPct - 10, 10), 90),
                "--on-tertiary": hslToHex((hDeg + 170) % 360, Math.min(sPct + 10, 90), 20),
                "--on-tertiary-container": hslToHex((hDeg + 170) % 360, Math.min(sPct + 10, 90), 90),
                "--on-error": "#450a0a",
                "--on-error-container": "#fecaca",

                // Dark Mode additions:
                // "--surface": hslToHex(hDeg, 10, 6),
                "--surface-dim": hslToHex(hDeg, 10, 6),
                "--surface-bright": hslToHex(hDeg, 10, 24),
                "--surface-container-lowest": hslToHex(hDeg, 10, 4),
                "--surface-container-low": hslToHex(hDeg, 10, 10),
                "--surface-container": hslToHex(hDeg, 10, 12),
                "--surface-container-high": hslToHex(hDeg, 10, 17),
                "--surface-container-highest": hslToHex(hDeg, 10, 22),

            };
        }

        // Light Mode (Default)
        return {
            "--primary": `#${hex}`,
            "--primary-container": hslToHex(hDeg, sPct, 92),

            "--secondary": hslToHex((hDeg - 15 + 360) % 360, Math.max(sPct - 10, 10), 44),
            "--secondary-container": hslToHex((hDeg - 15 + 360) % 360, Math.max(sPct - 10, 10), 94),

            "--tertiary": hslToHex((hDeg + 170) % 360, Math.min(sPct + 10, 90), 32),
            "--tertiary-container": hslToHex((hDeg + 170) % 360, Math.min(sPct + 10, 90), 90),

            "--surface": hslToHex(hDeg, 10, 98),
            "--surface-variant": hslToHex(hDeg, 12, 89),

            "--on-surface": hslToHex(hDeg, 10, 10),
            "--on-surface-variant": hslToHex(hDeg, 12, 32),

            "--outline": hslToHex(hDeg, 8, 64),
            "--outline-variant": hslToHex(hDeg, 12, 90),

            "--inverse-surface": hslToHex(hDeg, 10, 18),
            "--inverse-on-surface": hslToHex(hDeg, 10, 95),
            "--inverse-primary": hslToHex(hDeg, 90, 70),

            "--error": "#dc2626",
            "--error-container": "#fee2e2",

            // Light Mode Backdrop
            "--backdrop": `hsl(${hDeg}deg 20% 10% / 32%)`,

            "--link-color": "hsl(212deg 100% 36%)",
            "--link-hover": "hsl(212deg 100% 25%)",

            // Light Mode additions (uses `l > 0.6` so light seed colors get dark text):
            "--on-primary": l > 0.6 ? hslToHex(hDeg, sPct, 12) : "#ffffff",
            "--on-primary-container": hslToHex(hDeg, sPct, 12),
            "--on-secondary": "#ffffff",
            "--on-secondary-container": hslToHex((hDeg - 15 + 360) % 360, Math.max(sPct - 10, 10), 12),
            "--on-tertiary": "#ffffff",
            "--on-tertiary-container": hslToHex((hDeg + 170) % 360, Math.min(sPct + 10, 90), 12),
            "--on-error": "#ffffff",
            "--on-error-container": "#450a0a",

            // Light Mode additions:
            // "--surface": hslToHex(hDeg, 10, 98),
            "--surface-dim": hslToHex(hDeg, 10, 87),
            "--surface-bright": hslToHex(hDeg, 10, 98),
            "--surface-container-lowest": "#ffffff",
            "--surface-container-low": hslToHex(hDeg, 10, 96),
            "--surface-container": hslToHex(hDeg, 10, 94),
            "--surface-container-high": hslToHex(hDeg, 10, 92),
            "--surface-container-highest": hslToHex(hDeg, 10, 90),

        };
    }

    /**
     * Applies the generated palette directly to an element.
     * @param {string} baseColor - Color hex or name (e.g. "#4f46e5" or "indigo")
     * @param {boolean} [isDark=false] - Set to true for dark mode tokens
     * @param {HTMLElement} [targetElement=document.documentElement] - Optional target container element
     * @category Visual helpers
     */
    function _applyMaterialTheme(baseColor, isDark = false, targetElement = document.documentElement) {
        /** @type {ColorThemeVariables} */
        const palette = generateMaterial2ThemePalette(baseColor, isDark);
        Object.entries(palette).forEach(([prop, value]) => {
            targetElement.style.setProperty(prop, value);
        });
    }




    /**
     * Generates a full Material Design 3 color palette with variant support.
     *
     * @param {string} baseInput - Seed color hex code or standard CSS color name.
     * @param {boolean} [isDark=false] - Optional flag to generate dark mode tokens.
     * @param {'neutral'|'tonalSpot'|'vibrant'|'expressive'|'fidelity'|'content'|'fruitSalad'|'rainbow'|'monochrome'} [variant='tonalSpot'] - M3 Scheme Variant.
     * returns {Record<string, string>} Object containing CSS custom properties.
     * @returns {ColorThemeVariables} Object containing CSS custom properties.
     * @throws {TypeError}
     */
    function generateMaterial3ThemePalette(baseInput, isDark = false, variant = 'tonalSpot') {
        // Convert color name or raw hex string to normalized 6-digit hex
        let hex = baseInput.startsWith("#") ? baseInput : colorNameToHex(baseInput);
        // console.log("generateMaterial3ThemePalette", baseInput, hex);
        if (!hex) {
            throw TypeError(`Invalid color format or name: "${baseInput}"`);
        }

        hex = hex.replace("#", "");
        if (hex.length === 3) {
            hex = hex.split("").map((c) => c + c).join("");
        }

        // Convert Hex to HSL
        const r = parseInt(hex.substring(0, 2), 16) / 255;
        const g = parseInt(hex.substring(2, 4), 16) / 255;
        const b = parseInt(hex.substring(4, 6), 16) / 255;

        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0, l = (max + min) / 2;

        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        const hDeg = Math.round(h * 360);
        const sPct = Math.round(s * 100);

        /**
         * Converts HSL color values to a 6-digit hexadecimal color string.
         * @param {number} h - Hue angle in degrees (automatically wrapped to 0–360).
         * @param {number} s - Saturation percentage (0–100, clamped).
         * @param {number} l - Lightness percentage (0–100, clamped).
         * @returns {`#${string}`} 6-digit hex color string (e.g., "#3b82f6").
         */
        const hslToHex = (h, s, l) => {
            h = (h % 360 + 360) % 360; // Normalize hue loop
            l = Math.min(100, Math.max(0, l)) / 100;
            s = Math.min(100, Math.max(0, s)) / 100;
            const a = s * Math.min(l, 1 - l);
            /**
             * Computes a single 2-digit hex channel component for the given color offset..
             * @param {number} n - Channel offset (0 for red, 8 for green, 4 for blue).
             * @returns {string} 2-character lowercase hexadecimal string.
             */
            const f = (n) => {
                const k = (n + h / 30) % 12;
                const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
                return Math.round(255 * color).toString(16).padStart(2, "0");
            };
            return `#${f(0)}${f(8)}${f(4)}`;
        };

        // Calculate Scheme Variant Offsets & Saturation Modifiers
        let pSat = sPct;
        let sSat = Math.max(sPct - 15, 10);
        let tSat = Math.min(sPct + 10, 90);

        let secHueShift = -15;
        let tertHueShift = 170;

        switch (variant) {
            case 'vibrant':
                pSat = Math.min(sPct + 35, 100);
                sSat = Math.min(sPct + 20, 90);
                tSat = Math.min(sPct + 25, 95);
                secHueShift = 15;
                tertHueShift = 120;
                break;

            case 'expressive':
                pSat = Math.min(sPct + 20, 95);
                sSat = Math.min(sPct + 15, 85);
                secHueShift = 120; // Compliment hue shift
                tertHueShift = 240;
                break;

            case 'fidelity':
            case 'content':
                pSat = sPct;
                secHueShift = 0;
                tertHueShift = 45;
                break;

            case 'fruitSalad':
                secHueShift = -60;
                tertHueShift = 180;
                pSat = Math.min(sPct + 15, 90);
                break;

            case 'rainbow':
                secHueShift = 30;
                tertHueShift = 210;
                break;

            case 'neutral':
                pSat = Math.min(sPct, 15);
                sSat = 5;
                tSat = 10;
                secHueShift = 0;
                tertHueShift = 0;
                break;

            case 'monochrome':
                pSat = 0;
                sSat = 0;
                tSat = 0;
                secHueShift = 0;
                tertHueShift = 0;
                break;

            case 'tonalSpot':
            default:
                // Standard M3 defaults
                break;
        }

        const secHue = hDeg + secHueShift;
        const tertHue = hDeg + tertHueShift;

        // Dark Mode Palette
        if (isDark) {
            return {
                "--primary": hslToHex(hDeg, pSat, 80),
                "--on-primary": hslToHex(hDeg, pSat, 20),
                "--primary-container": hslToHex(hDeg, pSat, 30),
                "--on-primary-container": hslToHex(hDeg, pSat, 90),

                "--secondary": hslToHex(secHue, sSat, 75),
                "--on-secondary": hslToHex(secHue, sSat, 20),
                "--secondary-container": hslToHex(secHue, sSat, 30),
                "--on-secondary-container": hslToHex(secHue, sSat, 90),

                "--tertiary": hslToHex(tertHue, tSat, 75),
                "--on-tertiary": hslToHex(tertHue, tSat, 20),
                "--tertiary-container": hslToHex(tertHue, tSat, 30),
                "--on-tertiary-container": hslToHex(tertHue, tSat, 90),

                "--surface": hslToHex(hDeg, 10, 6),
                "--surface-dim": hslToHex(hDeg, 10, 6),
                "--surface-bright": hslToHex(hDeg, 10, 24),
                "--surface-container-lowest": hslToHex(hDeg, 10, 4),
                "--surface-container-low": hslToHex(hDeg, 10, 10),
                "--surface-container": hslToHex(hDeg, 10, 12),
                "--surface-container-high": hslToHex(hDeg, 10, 17),
                "--surface-container-highest": hslToHex(hDeg, 10, 22),
                "--surface-variant": hslToHex(hDeg, 12, 19),

                "--on-surface": hslToHex(hDeg, 10, 90),
                "--on-surface-variant": hslToHex(hDeg, 12, 72),

                "--outline": hslToHex(hDeg, 8, 55),
                "--outline-variant": hslToHex(hDeg, 10, 28),

                "--inverse-surface": hslToHex(hDeg, 10, 90),
                "--inverse-on-surface": hslToHex(hDeg, 10, 12),
                "--inverse-primary": hslToHex(hDeg, pSat, 40),

                "--error": "#ffb4ab",
                "--on-error": "#690005",
                "--error-container": "#93000a",
                "--on-error-container": "#ffdad6",

                "--backdrop": `hsl(${hDeg}deg 20% 5% / 72%)`,
                "--link-color": "hsl(212deg 100% 75%)",
                "--link-hover": "hsl(212deg 100% 85%)"
            };
        }

        // Light Mode Palette
        return {
            "--primary": hslToHex(hDeg, pSat, 40),
            "--on-primary": "#ffffff",
            "--primary-container": hslToHex(hDeg, pSat, 90),
            "--on-primary-container": hslToHex(hDeg, pSat, 10),

            "--secondary": hslToHex(secHue, sSat, 40),
            "--on-secondary": "#ffffff",
            "--secondary-container": hslToHex(secHue, sSat, 90),
            "--on-secondary-container": hslToHex(secHue, sSat, 10),

            "--tertiary": hslToHex(tertHue, tSat, 40),
            "--on-tertiary": "#ffffff",
            "--tertiary-container": hslToHex(tertHue, tSat, 90),
            "--on-tertiary-container": hslToHex(tertHue, tSat, 10),

            "--surface": hslToHex(hDeg, 10, 98),
            "--surface-dim": hslToHex(hDeg, 10, 87),
            "--surface-bright": hslToHex(hDeg, 10, 98),
            "--surface-container-lowest": "#ffffff",
            "--surface-container-low": hslToHex(hDeg, 10, 96),
            "--surface-container": hslToHex(hDeg, 10, 94),
            "--surface-container-high": hslToHex(hDeg, 10, 92),
            "--surface-container-highest": hslToHex(hDeg, 10, 90),
            "--surface-variant": hslToHex(hDeg, 12, 89),

            "--on-surface": hslToHex(hDeg, 10, 10),
            "--on-surface-variant": hslToHex(hDeg, 12, 32),

            "--outline": hslToHex(hDeg, 8, 50),
            "--outline-variant": hslToHex(hDeg, 12, 80),

            "--inverse-surface": hslToHex(hDeg, 10, 18),
            "--inverse-on-surface": hslToHex(hDeg, 10, 95),
            "--inverse-primary": hslToHex(hDeg, 90, 80),

            "--error": "#ba1a1a",
            "--on-error": "#ffffff",
            "--error-container": "#ffdad6",
            "--on-error-container": "#410002",

            "--backdrop": `hsl(${hDeg}deg 20% 10% / 32%)`,
            "--link-color": "hsl(212deg 100% 36%)",
            "--link-hover": "hsl(212deg 100% 25%)"
        };
    }

    /**
     * Converts any valid CSS color string (name, rgb, hsl) to a hex string.
     * @param {string} colorName - e.g., "orange", "deepskyblue", "papayawhip"
     * @returns {string|null} Hex color string (e.g., "#f97316") or null if invalid
     * @category Helpers
     */
    function colorNameToHex(colorName) {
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

    /** @param {any} obj */
    function checkIsColorThemeSeed(obj) {
        // Any source of obj. Check carefully.
        // console.log("%ccheckIsColorThemeSeed", "font-size:20px;", obj);
        if (!obj) {
            console.error("checkIsColorThemeSeed", obj);
            debugger;
        }
        const objKeys = Object.keys(obj);
        if (3 != objKeys.length) {
            const msg = "Color theme seed must have 3 keys";
            console.error(msg, obj);
            debugger;
            throw Error(msg)
        }
        Object.entries(obj).forEach(entry => {
            // console.log({ entry });
            const [k, v] = entry;
            const tofV = typeof v;
            switch (k) {
                case "color":
                    if ("string" != tofV) {
                        throw Error(`color must be string: ${tofV}`);
                    }
                    break;
                case "dark":
                    if ("boolean" != tofV) {
                        throw Error(`dark must be boolean: ${tofV}`);
                    }
                    break;
                case "variant":
                    if ("string" != tofV) {
                        throw Error(`variant must be string: ${tofV}`);
                    }
                    break;
                default:
                    {
                        const msg = `Bad key in color theme seed: "${k}"`;
                        console.error(msg, obj);
                        throw Error(msg);
                    }
            }

        });
    }
    /** @param {any} obj */
    function checkIsColorTheme(obj) {
        const objKeys = Object.keys(obj);
        if (35 != objKeys.length) {
            const msg = "Not color theme seed";
            console.error(msg, obj);
            debugger;
            throw Error(msg)
        }
    }

})();


// BasicUI_ColorThemesGlobal
document.documentElement.style.opacity = '0';
document.documentElement.style.transition = "opacity 0.7s ease";
document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.style.opacity = '1';
    globalThis.BasicUI_ColorThemes.applyInitialTheme();
});