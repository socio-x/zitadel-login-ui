import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import tinycolor from "tinycolor2";
import { describe, expect, it } from "vitest";
import { generateThemeCSS } from "./theme-css";

const LIGHT = ":root:not(.dark)";
const NETJAM = "#531cb3";
const BRANDS = [
  ["SocioX", "#6366f1"],
  ["Latinviaje", "#1c3358"],
  ["Nomadia", "#1e4d7b"],
  ["Carlucchese", "#0ea5e9"],
  ["Netjamgroup", NETJAM],
];

const css = (primaryColor?: string) =>
  generateThemeCSS((primaryColor ? { lightTheme: { primaryColor } } : undefined) as BrandingSettings | undefined);

/** Value of a property in the light theme rule of a selector */
function lightRule(styles: string, selector: string, property: string): string {
  const start = styles.indexOf(`${LIGHT} ${selector}{`);
  const body = styles.slice(styles.indexOf("{", start) + 1, styles.indexOf("}", start));
  const declaration = body.split(";").find((item) => item.startsWith(`${property}:`));
  return start < 0 || !declaration ? "" : declaration.slice(property.length + 1).replace("!important", "");
}

const SUBMIT = ".branded-card button[type=submit]";
const SECONDARY = ".branded-bg button[class*=primary]";

describe("generateThemeCSS in the light theme", () => {
  it.each(BRANDS)("uses the primary color of %s", (_brand, primary) => {
    const styles = css(primary);

    expect(lightRule(styles, ".branded-card [class*=border-primary]", "border-color")).toBe(primary);
    const tint = tinycolor(lightRule(styles, ".branded-bg [role=option]:hover", "background"));
    expect(tint.toHexString()).toBe(primary);
    expect(tint.getAlpha()).toBe(0.08);
  });

  it.each(BRANDS.slice(0, 4))("does not show Netjamgroup's purple in %s", (_brand, primary) => {
    expect(css(primary)).not.toMatch(/#531cb3|rgba?\(83, ?28, ?179/i);
  });

  it.each(BRANDS)("keeps the buttons of %s readable", (_brand, primary) => {
    const styles = css(primary);
    const background = tinycolor(lightRule(styles, SUBMIT, "background"));
    const text = lightRule(styles, SUBMIT, "color");
    const hoverFilter = lightRule(styles, `${SUBMIT}:hover`, "filter") || "brightness(1.15)"; // globals.scss
    const factor = Number(/brightness\((.+)\)/.exec(hoverFilter)?.[1]);
    const { r, g, b } = background.toRgb();
    const hover = { r: Math.min(255, r * factor), g: Math.min(255, g * factor), b: Math.min(255, b * factor) };

    expect(tinycolor.readability(background, text)).toBeGreaterThanOrEqual(4.5);
    expect(tinycolor.readability(hover, text)).toBeGreaterThanOrEqual(4.5);
    // Still the color of the brand: at most a few points darker
    expect(Math.abs(background.toHsl().h - tinycolor(primary).toHsl().h)).toBeLessThan(3);
    expect(tinycolor(primary).toHsl().l - background.toHsl().l).toBeLessThan(0.05);

    const secondaryBackground = tinycolor.mix("#fff", primary, 10);
    expect(tinycolor.readability(secondaryBackground, lightRule(styles, SECONDARY, "color"))).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps Netjamgroup as it was", () => {
    const styles = css(NETJAM);
    expect(lightRule(styles, SUBMIT, "background")).toBe(NETJAM);
    expect(lightRule(styles, SUBMIT, "color")).toBe("#fff");
    expect(lightRule(styles, `${SUBMIT}:hover`, "filter")).toBe("");
    expect(lightRule(styles, SECONDARY, "color")).toBe(NETJAM);
  });

  it("uses the default primary color without branding", () => {
    expect(lightRule(css(), SUBMIT, "background")).toBe("#5469d4");
  });
});
