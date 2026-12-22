import { BrandedTheme as DynamicTheme } from "@/components/branded-theme";
import { Button, ButtonVariants } from "@/components/button";
import { Translated } from "@/components/translated";
import { UserAvatar } from "@/components/user-avatar";
import { getServiceUrlFromHeaders } from "@/lib/service-url";
import { loadMostRecentSession } from "@/lib/session";
import { getVerifySuccessContinueHref, normalizeLinkParam } from "@/lib/verify-success-link";
import { getBrandingSettings, getLoginSettings, getUserByID } from "@/lib/zitadel";
import { HumanUser, User } from "@zitadel/proto/zitadel/user/v2/user_pb";
import { headers } from "next/headers";
import Link from "next/link";

export default async function Page(props: { searchParams: Promise<any> }) {
  const searchParams = await props.searchParams;

  const _headers = await headers();
  const { serviceUrl } = getServiceUrlFromHeaders(_headers);

  const { loginName, organization, userId, requestId } = searchParams;

  const branding = await getBrandingSettings({
    serviceUrl,
    organization,
  });

  const sessionFactors = await loadMostRecentSession({
    serviceUrl,
    sessionParams: { loginName, organization },
  }).catch((error) => {
    console.warn("Error loading session:", error);
  });

  // Same normalization as the helper: a blank/oversized requestId counts as absent.
  const loginSettings = normalizeLinkParam(requestId)
    ? undefined
    : await getLoginSettings({ serviceUrl, organization }).catch((error) => {
        console.error("Error loading login settings for verify success:", {
          organization,
          code: error?.code,
          message: error?.message,
        });
      });

  const continueHref = getVerifySuccessContinueHref({
    loginName: loginName ?? sessionFactors?.factors?.user?.loginName,
    requestId,
    organization,
    defaultRedirectUri: loginSettings?.defaultRedirectUri,
  });

  const id = userId ?? sessionFactors?.factors?.user?.id;

  if (!id) {
    throw Error("Failed to get user id");
  }

  const userResponse = await getUserByID({
    serviceUrl,
    userId: id,
  });

  let user: User | undefined;
  let human: HumanUser | undefined;

  if (userResponse) {
    user = userResponse.user;
    if (user?.type.case === "human") {
      human = user.type.value as HumanUser;
    }
  }

  return (
    <DynamicTheme branding={branding}>
      <div className="flex flex-col space-y-4">
        <h1>
          <Translated i18nKey="successTitle" namespace="verify" />
        </h1>
        <p className="ztdl-p mb-6 block">
          <Translated i18nKey="successDescription" namespace="verify" />
        </p>

        {sessionFactors ? (
          <UserAvatar
            loginName={loginName ?? sessionFactors.factors?.user?.loginName}
            displayName={sessionFactors.factors?.user?.displayName}
            showDropdown
            searchParams={searchParams}
          ></UserAvatar>
        ) : (
          user && (
            <UserAvatar loginName={user.preferredLoginName} displayName={human?.profile?.displayName} showDropdown={false} />
          )
        )}
      </div>
      <div className="mt-8 flex w-full flex-row items-center">
        <span className="flex-grow"></span>
        <Link href={continueHref} data-testid="continue-link">
          <Button type="button" className="self-end" variant={ButtonVariants.Primary} data-testid="continue-button">
            <Translated i18nKey="successContinue" namespace="verify" />
          </Button>
        </Link>
      </div>
    </DynamicTheme>
  );
}
