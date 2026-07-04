"use client";

import { Logo } from "@/components/logo";
import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { DesignTokens } from "@/helpers/org-design-tokens";
import React, { ReactNode, Children } from "react";
import { ThemeWrapper } from "./theme-wrapper";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const DEFAULT_LOGO = {
  light: `${BASE_PATH}/images/brands/logo-sociox-light.svg`,
  dark: `${BASE_PATH}/images/brands/logo-sociox-dark.svg`,
};

function getLogos(branding?: BrandingSettings, designTokens?: DesignTokens): {
  light?: string;
  dark?: string;
  isApi: boolean;
} {
  const apiLight = branding?.lightTheme?.logoUrl;
  const apiDark = branding?.darkTheme?.logoUrl;

  if (apiLight || apiDark) {
    return { light: apiLight, dark: apiDark, isApi: true };
  }

  if (designTokens?.logoLight || designTokens?.logoDark) {
    return {
      light: designTokens.logoLight ? `${BASE_PATH}${designTokens.logoLight}` : undefined,
      dark: designTokens.logoDark ? `${BASE_PATH}${designTokens.logoDark}` : undefined,
      isApi: true,
    };
  }

  return { light: DEFAULT_LOGO.light, dark: DEFAULT_LOGO.dark, isApi: false };
}

export function DynamicTheme({
  branding,
  designTokens,
  children,
}: {
  children: ReactNode | ((isSideBySide: boolean) => ReactNode);
  branding?: BrandingSettings;
  designTokens?: DesignTokens;
}) {
  const actualChildren: ReactNode = React.useMemo(() => {
    if (typeof children === "function") {
      return (children as (isSideBySide: boolean) => ReactNode)(false);
    }
    return children;
  }, [children]);

  const childArray = Children.toArray(actualChildren);
  const titleContent = childArray[0] || null;
  const formContent = childArray[1] || null;
  const hasMultipleChildren = childArray.length > 1;

  const logos = getLogos(branding, designTokens);
  const hasHeaderGradient = !!designTokens?.headerGradient;
  const headerClassName = `branded-header-title${hasHeaderGradient ? " has-gradient" : ""}`;

  return (
    <ThemeWrapper branding={branding}>
      <div className="branded-outer relative mx-auto w-full max-w-[480px] py-4 px-4">
        <div className="branded-card px-8 py-10 sm:px-10 sm:py-12">
          <div className="mx-auto flex flex-col items-center space-y-6">
            <div className="relative flex items-center justify-center">
              <Logo
                lightSrc={logos.light}
                darkSrc={logos.dark}
                height={logos.isApi ? 120 : 64}
                width={logos.isApi ? 120 : 200}
              />
            </div>

            {hasMultipleChildren ? (
              <>
                <div className={`w-full text-center flex flex-col items-center ${headerClassName}`}>
                  {titleContent}
                </div>
                <div className="w-full">{formContent}</div>
              </>
            ) : (
              <div className="w-full">{actualChildren}</div>
            )}
          </div>
        </div>
      </div>
    </ThemeWrapper>
  );
}
