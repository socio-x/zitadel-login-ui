"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

type Props = {
  activeTab: "login" | "register";
  organization?: string;
  requestId?: string;
};

export function LoginRegisterTabs({ activeTab, organization, requestId }: Props) {
  const router = useRouter();
  const t = useTranslations("tabs");

  const buildUrl = (path: string) => {
    const params = new URLSearchParams();
    if (organization) params.set("organization", organization);
    if (requestId) params.set("requestId", requestId);
    const qs = params.toString();
    return `${path}${qs ? `?${qs}` : ""}`;
  };

  const baseClass = "flex-1 py-3 text-center text-sm transition-colors cursor-pointer";
  const activeClass = "border-b-2 border-primary-light-500 dark:border-primary-dark-500 text-primary-light-500 dark:text-primary-dark-500 font-semibold";
  const inactiveClass = "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200";

  return (
    <div className="flex w-full border-b border-gray-200 dark:border-gray-700 mb-6">
      <button
        type="button"
        className={`${baseClass} ${activeTab === "login" ? activeClass : inactiveClass}`}
        onClick={() => activeTab !== "login" && router.push(buildUrl("/loginname"))}
      >
        {t("login")}
      </button>
      <button
        type="button"
        className={`${baseClass} ${activeTab === "register" ? activeClass : inactiveClass}`}
        onClick={() => activeTab !== "register" && router.push(buildUrl("/register"))}
      >
        {t("register")}
      </button>
    </div>
  );
}
