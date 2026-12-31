interface Window {
    logConsoleHereIs: (msg: string) => void;
    BasicUI_ColorThemes: BasicUI_ColorThemesGlobal;
}

declare var logConsoleHereIs: (msg: string) => void;

interface BasicUI_ColorThemesGlobal {
    generateTheme: (
        baseInput: string,
        isDark?: boolean,
        variant?: 'neutral'|'tonalSpot'|'vibrant'|'expressive'|'fidelity'|'content'|'fruitSalad'|'rainbow'|'monochrome'
    ) => BasicUI_ColorThemeVariables;
    applyTheme: (colorTheme: BasicUI_ColorThemeVariables, targetElement?: HTMLElement) => void;
    applyInitialTheme: () => void;
}

interface BasicUI_ColorThemeVariables {
    "--primary": string;
    "--primary-container": string;
    "--secondary": string;
    "--secondary-container": string;
    "--tertiary": string;
    "--tertiary-container": string;
    "--surface": string;
    "--surface-dim": string;
    "--surface-bright": string;
    "--surface-container": string;
    "--surface-container-low": string;
    "--surface-container-lowest": string;
    "--surface-container-high": string;
    "--surface-container-highest": string;
    "--surface-variant": string;
    "--inverse-on-surface": string;
    "--on-primary": string;
    "--on-primary-container": string;
    "--on-secondary": string;
    "--on-secondary-container": string;
    "--on-surface": string;
    "--on-surface-variant": string;
    "--on-tertiary": string;
    "--on-tertiary-container": string;
    "--outline": string;
    "--outline-variant": string;
    "--inverse-surface": string;
    "--inverse-primary": string;
    "--error": string;
    "--on-error": string;
    "--error-container": string;
    "--on-error-container": string;
    "--backdrop": string;
    "--link-color": string;
    "--link-hover": string;
}

declare var BasicUI_ColorThemes: BasicUI_ColorThemesGlobal;
