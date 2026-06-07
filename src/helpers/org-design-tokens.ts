export interface DesignTokens {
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
  logoLight?: string;
  logoDark?: string;
}

const ORG_DESIGN_TOKENS: Record<string, DesignTokens> = {
  "nomadia-brazil": {
    accentColor: "#e69500",
    successColor: "#2e8b57",
    gradientPrimary: "linear-gradient(135deg, #0a1e35 0%, #1e4d7b 40%, #183d63 100%)",
    gradientAccent: "linear-gradient(90deg, #1e4d7b 0%, #e69500 50%, #2e8b57 100%)",
    cardBg: "rgba(255, 255, 255, 0.97)",
    cardRadius: "24px",
    cardBlur: "20px",
    buttonRadius: "12px",
    inputRadius: "12px",
    fontFamily: "ui-sans-serif, system-ui, sans-serif",
    logoLight: "/images/brands/logo-venezolanos-brasil.png",
    logoDark: "/images/brands/logo-venezolanos-brasil.png",
  },
};

const PRIMARY_COLOR_MAP: Record<string, string> = {
  "#1e4d7b": "nomadia-brazil",
};

export function getDesignTokensForOrg(orgIdentifier: string): DesignTokens | undefined {
  const slug = PRIMARY_COLOR_MAP[orgIdentifier] || orgIdentifier;
  return ORG_DESIGN_TOKENS[slug];
}

export function getDesignTokensByPrimaryColor(primaryColor?: string): DesignTokens | undefined {
  if (!primaryColor) return undefined;
  const normalized = primaryColor.toLowerCase().trim();
  const slug = PRIMARY_COLOR_MAP[normalized];
  return slug ? ORG_DESIGN_TOKENS[slug] : undefined;
}
