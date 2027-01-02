import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import tinycolor from "tinycolor2";
import { BACKGROUND, DARK_BACKGROUND, DARK_PRIMARY, DARK_TEXT, DARK_WARN, PRIMARY, TEXT, WARN, computeMap } from "./colors";

interface DesignTokens {
  accentColor?: string;
  successColor?: string;
  gradientPrimary?: string;
  gradientAccent?: string;
  cardBg?: string;
  cardRadius?: string;
  cardBlur?: string;
  buttonRadius?: string;
  inputRadius?: string;
  fontFamily?: string;
  backgroundImage?: string;
  headerFontFamily?: string;
  headerGradient?: string;
  headerTextTransform?: string;
  headerLetterSpacing?: string;
}

const WHITE = "#fff";
const DARK_GRAY = "#1f2937";
const MIN_TEXT_CONTRAST = 4.5; // WCAG AA
const HOVER_BRIGHTNESS = 1.15; // the submit button hover in globals.scss
const HOVER_DARKENING = 0.9;

const isReadable = (text: tinycolor.ColorInput, background: tinycolor.ColorInput) =>
  tinycolor.readability(text, background) >= MIN_TEXT_CONTRAST;

// Black and white always pass on each other, so both loops end
function darkenUntilReadable(color: tinycolor.Instance, other: tinycolor.ColorInput): string {
  return isReadable(color, other) ? color.toHexString() : darkenUntilReadable(color.clone().darken(2), other);
}

/** Same result as the CSS filter `brightness()` */
function brightness(color: tinycolor.Instance, factor: number): tinycolor.Instance {
  const { r, g, b } = color.toRgb();
  return tinycolor({ r: Math.min(255, r * factor), g: Math.min(255, g * factor), b: Math.min(255, b * factor) });
}

/** White text, unless the brand color is so light that dark text reads better on it */
function buttonColors(primary: tinycolor.Instance) {
  const useWhite = tinycolor.readability(primary, WHITE) >= tinycolor.readability(primary, DARK_GRAY);
  const text = useWhite ? WHITE : DARK_GRAY;
  const background = useWhite ? darkenUntilReadable(primary, WHITE) : primary.toHexString();
  const canBrighten = isReadable(text, brightness(tinycolor(background), HOVER_BRIGHTNESS));

  return { text, background, hoverBrightness: canBrighten ? HOVER_BRIGHTNESS : HOVER_DARKENING };
}

export function generateThemeCSS(policy?: BrandingSettings, designTokens?: DesignTokens): string {
  const branding = {
    lightTheme: {
      backgroundColor: policy?.lightTheme?.backgroundColor || BACKGROUND,
      fontColor: policy?.lightTheme?.fontColor || TEXT,
      primaryColor: policy?.lightTheme?.primaryColor || PRIMARY,
      warnColor: policy?.lightTheme?.warnColor || WARN,
    },
    darkTheme: {
      backgroundColor: policy?.darkTheme?.backgroundColor || DARK_BACKGROUND,
      fontColor: policy?.darkTheme?.fontColor || DARK_TEXT,
      primaryColor: policy?.darkTheme?.primaryColor || DARK_PRIMARY,
      warnColor: policy?.darkTheme?.warnColor || DARK_WARN,
    },
  };

  const dark = computeMap(branding, true);
  const light = computeMap(branding, false);

  const lines: string[] = [];

  for (const [type, colors] of Object.entries(light)) {
    for (const color of colors) {
      lines.push(`--theme-light-${type}-${color.name}:${color.hex}`);
      lines.push(`--theme-light-${type}-contrast-${color.name}:${color.contrastColor}`);
      if (type === "text" || type === "link") {
        lines.push(`--theme-light-${type}-secondary-${color.name}:${color.hex}c7`);
      }
    }
  }

  for (const [type, colors] of Object.entries(dark)) {
    for (const color of colors) {
      lines.push(`--theme-dark-${type}-${color.name}:${color.hex}`);
      lines.push(`--theme-dark-${type}-contrast-${color.name}:${color.contrastColor}`);
      if (type === "text" || type === "link") {
        lines.push(`--theme-dark-${type}-secondary-${color.name}:${color.hex}c7`);
      }
    }
  }

  const p = tinycolor(branding.lightTheme.primaryColor);
  const pDark = tinycolor(branding.darkTheme.primaryColor);

  if (designTokens?.gradientPrimary) {
    lines.push(`--brand-gradient:${designTokens.gradientPrimary}`);
  } else {
    const pDarker = p.clone().darken(20).toHexString();
    const pDarkest = p.clone().darken(35).toHexString();
    lines.push(`--brand-gradient:linear-gradient(135deg, ${pDarkest} 0%, ${p.toHexString()} 40%, ${pDarker} 100%)`);
  }

  lines.push(`--brand-gradient-dark:linear-gradient(135deg, ${pDark.clone().darken(20).toHexString()} 0%, ${pDark.toHexString()} 40%, ${pDark.clone().darken(10).toHexString()} 100%)`);

  const cardBgRaw = designTokens?.cardBg || "rgba(255,255,255,0.97)";
  const cardBgColor = tinycolor(cardBgRaw);
  lines.push(`--brand-card-bg:${cardBgRaw}`);
  lines.push(`--brand-card-bg-dark:rgba(17,24,39,0.85)`);
  lines.push(`--brand-card-text:${cardBgColor.isDark() ? "rgba(255,255,255,0.9)" : "#1f2937"}`);
  lines.push(`--brand-card-input-bg:${cardBgColor.isDark() ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)"}`);
  lines.push(`--brand-card-input-text:${cardBgColor.isDark() ? "rgba(255,255,255,0.85)" : "#1f2937"}`);
  lines.push(`--brand-bg-text:${designTokens?.gradientPrimary ? "rgba(255,255,255,0.9)" : "inherit"}`);
  lines.push(`--brand-card-blur:${designTokens?.cardBlur || "20px"}`);
  lines.push(`--brand-card-radius:${designTokens?.cardRadius || "1.5rem"}`);
  lines.push(`--brand-button-radius:${designTokens?.buttonRadius || "0.75rem"}`);
  lines.push(`--brand-input-radius:${designTokens?.inputRadius || "0.75rem"}`);
  lines.push(`--brand-primary:${p.toHexString()}`);
  lines.push(`--brand-primary-dark:${pDark.toHexString()}`);

  const accent = designTokens?.accentColor ? tinycolor(designTokens.accentColor) : p;
  lines.push(`--brand-accent:${accent.toHexString()}`);
  lines.push(`--brand-accent-glow:${accent.clone().setAlpha(0.15).toRgbString()}`);

  if (designTokens?.successColor) {
    lines.push(`--brand-success:${designTokens.successColor}`);
  }

  if (designTokens?.gradientAccent) {
    lines.push(`--brand-gradient-accent:${designTokens.gradientAccent}`);
  }

  if (designTokens?.fontFamily) {
    lines.push(`--brand-font-family:${designTokens.fontFamily}`);
  }

  if (designTokens?.backgroundImage) {
    lines.push(`--brand-bg-image:url(${designTokens.backgroundImage})`);
  }

  if (designTokens?.headerFontFamily) {
    lines.push(`--brand-header-font:${designTokens.headerFontFamily}`);
  }

  if (designTokens?.headerGradient) {
    lines.push(`--brand-header-gradient:${designTokens.headerGradient}`);
  }

  if (designTokens?.headerTextTransform) {
    lines.push(`--brand-header-text-transform:${designTokens.headerTextTransform}`);
  }

  if (designTokens?.headerLetterSpacing) {
    lines.push(`--brand-header-letter-spacing:${designTokens.headerLetterSpacing}`);
  }

  const lightBgVarOverrides = `:root:not(.dark){--theme-light-background-50:#faf5ff;--theme-light-background-100:#f3e8ff;--theme-light-background-200:#e9d5ff;--theme-light-background-300:#d8b4fe;--theme-light-background-400:#c084fc;--theme-light-background-500:#f9fafb;--theme-light-background-600:#f3f4f6;--theme-light-background-700:#e5e7eb;--theme-light-background-800:#d1d5db;--theme-light-background-900:#9ca3af;--theme-light-background-contrast-50:#1f2937;--theme-light-background-contrast-100:#1f2937;--theme-light-background-contrast-200:#1f2937;--theme-light-background-contrast-300:#1f2937;--theme-light-background-contrast-400:#1f2937;--theme-light-background-contrast-500:#1f2937;--theme-light-background-contrast-600:#1f2937;--theme-light-background-contrast-700:#1f2937;--theme-light-background-contrast-800:#1f2937;--theme-light-background-contrast-900:#1f2937}`;

  const lightUtilityOverrides = [
    ":root:not(.dark) [class*=bg-background-light-500]{background:rgba(255,255,255,0.95)!important;color:#1f2937!important}",
    ":root:not(.dark) [class*=bg-background-light-400]{background:rgba(255,255,255,0.9)!important;color:#1f2937!important}",
    ":root:not(.dark) [class*=bg-background-light-600]{background:#f3f4f6!important;color:#1f2937!important}",
    ":root:not(.dark) [class*=bg-background-light-700]{background:#e5e7eb!important;color:#1f2937!important}",
    ":root:not(.dark) [class*=bg-background-light]{background:rgba(255,255,255,0.95)!important;color:#1f2937!important}",
    ":root:not(.dark) [class*=text-text-light]{color:#1f2937!important}",
  ].join("");

  const primary = p.toHexString();
  const button = buttonColors(p);
  const tint = (alpha: number) => p.clone().setAlpha(alpha).toRgbString();
  const primaryText = darkenUntilReadable(p, tinycolor.mix("#fff", primary, 10));

  const lightOverrides = [
    ":root:not(.dark) .branded-card img[alt*=logo i],:root:not(.dark) .branded-card img[src*=logo]{filter:none}",
    `:root:not(.dark) .branded-card [class*=bg-background-dark]{background:${tint(0.06)}!important;color:#1f2937!important;border:1px solid ${tint(0.15)}!important}`,
    `:root:not(.dark) .branded-card [class*=bg-background-dark]:hover{background:${tint(0.12)}!important}`,
    ":root:not(.dark) .branded-card [class*=bg-input-dark]{background:rgba(0,0,0,0.04)!important;color:#1f2937!important}",
    `:root:not(.dark) .branded-card [class*=bg-primary-dark]{background:${button.background}!important;color:${button.text}!important}`,
    `:root:not(.dark) .branded-card [class*=border-primary]{border-color:${primary}!important}`,
    ":root:not(.dark) .branded-card [class*=text-text-dark]{color:#1f2937!important}",
    ":root:not(.dark) .branded-card [class*=text-text-dark-secondary]{color:#4b5563!important}",
    `:root:not(.dark) .branded-bg select{background:rgba(255,255,255,0.85)!important;color:#1f2937!important;border:1px solid ${tint(0.2)}!important;backdrop-filter:blur(10px)}`,
    ":root:not(.dark) .branded-bg select option{background:#fff!important;color:#1f2937!important}",
    `:root:not(.dark) .branded-bg [class*=bg-background-dark]{background:rgba(255,255,255,0.85)!important;color:#1f2937!important;border:1px solid ${tint(0.15)}!important;backdrop-filter:blur(10px)}`,
    ":root:not(.dark) .branded-bg button[class*=dark]{background:transparent!important;color:#4b5563!important}",
    `:root:not(.dark) .branded-bg button[class*=primary]{background:${tint(0.1)}!important;color:${primaryText}!important}`,
    `:root:not(.dark) .branded-card button[type=submit]{background:${button.background}!important;color:${button.text}!important}`,
    button.hoverBrightness === HOVER_BRIGHTNESS
      ? ""
      : `:root:not(.dark) .branded-card button[type=submit]:hover{filter:brightness(${button.hoverBrightness})!important}`,
    ":root:not(.dark) select[class*=dark] option{background:#fff!important;color:#1f2937!important}",
    `:root:not(.dark) .branded-bg [role=listbox]{background:rgba(255,255,255,0.95)!important;color:#1f2937!important;border:1px solid ${tint(0.15)}!important}`,
    ":root:not(.dark) .branded-bg [role=option]{color:#1f2937!important}",
    `:root:not(.dark) .branded-bg [role=option]:hover{background:${tint(0.08)}!important}`,
    `:root:not(.dark) .branded-bg ul[class*=dark]{background:rgba(255,255,255,0.95)!important;border:1px solid ${tint(0.15)}!important}`,
    ":root:not(.dark) .branded-bg li[class*=dark]{color:#1f2937!important;background:transparent!important}",
    `:root:not(.dark) .branded-bg li[class*=dark]:hover{background:${tint(0.08)}!important}`,
  ].join("");

  const darkOverrides = [
    ".dark .branded-card{color:rgba(255,255,255,0.9)!important}",
    ".dark .branded-card label,.dark .branded-card .ztdl-p{color:rgba(255,255,255,0.9)!important}",
    ".dark .branded-card input,.dark .branded-card select,.dark .branded-card textarea{color:rgba(255,255,255,0.85)!important;background:rgba(255,255,255,0.08)!important}",
    ".dark .branded-card [data-testid*=\"-check\"] span{color:rgba(255,255,255,0.9)!important}",
  ].join("");

  return `:root{${lines.join(";")}}${lightBgVarOverrides}${lightUtilityOverrides}${lightOverrides}${darkOverrides}`;
}
