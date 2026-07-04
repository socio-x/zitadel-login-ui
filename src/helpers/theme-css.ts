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
  lines.push(`--brand-card-text:${cardBgColor.isDark() ? "rgba(255,255,255,0.9)" : "inherit"}`);
  lines.push(`--brand-card-input-bg:${cardBgColor.isDark() ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)"}`);
  lines.push(`--brand-card-input-text:${cardBgColor.isDark() ? "rgba(255,255,255,0.95)" : "inherit"}`);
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

  return `:root{${lines.join(";")}}`;
}
