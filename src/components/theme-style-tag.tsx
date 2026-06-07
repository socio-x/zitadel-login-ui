import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { generateThemeCSS } from "@/helpers/theme-css";

export function ThemeStyleTag({ branding }: { branding?: BrandingSettings }) {
  const css = generateThemeCSS(branding);
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
