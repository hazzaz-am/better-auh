"use client";

import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { authClient } from "@/lib/auth-client";
import { SUPPORTED_OAUTH_PROVIDER_DETAILS, SUPPORTED_OAUTH_PROVIDERS } from "@/lib/o-auth-providers";

export const SocialAuthButtons = () => {
	return SUPPORTED_OAUTH_PROVIDERS.map((provider) => {
		const Icon = SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].Icon;
		return (
			<BetterAuthActionButton
				variant={"outline"}
				key={provider}
				action={() => authClient.signIn.social({ provider, callbackURL: "/" })}
			>
				<Icon />
				{SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].name}
			</BetterAuthActionButton>
		);
	});
};
