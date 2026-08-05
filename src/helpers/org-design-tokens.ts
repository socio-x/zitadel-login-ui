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
  backgroundImage?: string;
  headerFontFamily?: string;
  headerGradient?: string;
  headerTextTransform?: string;
  headerLetterSpacing?: string;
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
  "netjamgroup": {
    accentColor: "#ff00c1",
    successColor: "#10b981",
    gradientPrimary: "linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 30%, #ddd6fe 60%, #c4b5fd 100%)",
    gradientAccent: "linear-gradient(90deg, #531cb3 0%, #ff00c1 50%, #7c3aed 100%)",
    cardBg: "rgba(255, 255, 255, 0.97)",
    cardRadius: "14px",
    cardBlur: "24px",
    buttonRadius: "10px",
    inputRadius: "10px",
    fontFamily: "'Geologica', 'Inter', ui-sans-serif, system-ui, sans-serif",
    logoLight: "/images/brands/logo-netjamgroup-light.png",
    logoDark: "/images/brands/logo-netjamgroup-dark.png",
    backgroundImage: "/images/brands/bg-netjamgroup.png",
    headerFontFamily: "'Nulshock', 'Geologica', sans-serif",
    headerGradient: "radial-gradient(50% 50% at 50% 50%, #ff00c1 0%, #9b6dff 100%)",
    headerTextTransform: "uppercase",
    headerLetterSpacing: "3px",
  },
};

const PRIMARY_COLOR_MAP: Record<string, string> = {
  "#1e4d7b": "nomadia-brazil",
  "#531cb3": "netjamgroup",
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
