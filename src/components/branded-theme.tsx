import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { generateThemeCSS } from "@/helpers/theme-css";
import { getDesignTokensByPrimaryColor } from "@/helpers/org-design-tokens";
import { DynamicTheme } from "./dynamic-theme";
import { ReactNode } from "react";

export function BrandedTheme({
  branding,
  children,
}: {
  branding?: BrandingSettings;
  children: ReactNode | ((isSideBySide: boolean) => ReactNode);
}) {
  const designTokens = getDesignTokensByPrimaryColor(branding?.lightTheme?.primaryColor);
  const css = generateThemeCSS(branding, designTokens);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <DynamicTheme branding={branding} designTokens={designTokens}>{children}</DynamicTheme>
    </>
  );
}
