import { findIp } from "@arcjet/ip";
import arcjet, {
	BotOptions,
	detectBot,
	EmailOptions,
	protectSignup,
	shield,
	slidingWindow,
	SlidingWindowRateLimitOptions,
} from "@arcjet/next";

import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const aj = arcjet({
	key: process.env.ARCJET_KEY!,
	characteristics: ["userIdOrIp"],
	rules: [shield({ mode: "LIVE" })],
});

// bot protection
const botSettings = { mode: "LIVE", allow: [] } satisfies BotOptions;
// restrictive rate limitings
const restrictiveRateLimitingSettings = {
	mode: "LIVE",
	max: 2,
	interval: "10m",
} satisfies SlidingWindowRateLimitOptions<[]>;
// relaxed rate limitings
const relaxedRateLimitingSettings = { mode: "LIVE", max: 2, interval: "1m" } satisfies SlidingWindowRateLimitOptions<
	[]
>;
// email protection
const emailSettings = { mode: "LIVE", deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"] } satisfies EmailOptions;

const authHandlers = toNextJsHandler(auth);
export const { GET } = authHandlers;

// check request and bas modified POST request
export const POST = async (request: Request) => {
	const clonedRequest = request.clone();

	const decision = await checkArcjet(request);

	if (decision.isDenied()) {
		if (decision.reason.isRateLimit()) {
			return Response.json(
				{ message: "Too many requests. Please try again later" },
				{
					status: 429,
				},
			);
		} else if (decision.reason.isEmail()) {
			let message: string;
			if (decision.reason.emailTypes.includes("DISPOSABLE")) {
				message = "Disposal email address are not allowed";
			} else if (decision.reason.emailTypes.includes("INVALID")) {
				message = "Invalid email address";
			} else if (decision.reason.emailTypes.includes("NO_MX_RECORDS")) {
				message = "Email domain is not valid";
			} else {
				message = "Invalid Email";
			}

			return Response.json(
				{ message },
				{
					status: 400,
				},
			);
		} else {
			return Response.json(
				{ message: "Forbidden" },
				{
					status: 403,
				},
			);
		}
	}

	return authHandlers.POST(clonedRequest);
};

// check Arcjet implementation
async function checkArcjet(request: Request) {
	const body = (await request.json()) as unknown;
	const session = await auth.api.getSession({ headers: request.headers });
	const userIdOrIp = (session?.user.id ?? findIp(request)) || "127.0.0.1";
	const isSignUp = request.url.endsWith("/auth/sign-up/email");

	if (isSignUp) {
		if (body && typeof body === "object" && "email" in body && typeof body.email === "string") {
			return aj
				.withRule(
					protectSignup({
						email: emailSettings,
						bots: botSettings,
						rateLimit: restrictiveRateLimitingSettings,
					}),
				)
				.protect(request, { email: body.email, userIdOrIp });
		} else {
			return aj
				.withRule(detectBot(botSettings))
				.withRule(slidingWindow(restrictiveRateLimitingSettings))
				.protect(request, { userIdOrIp });
		}
	}

	return aj
		.withRule(detectBot(botSettings))
		.withRule(slidingWindow(relaxedRateLimitingSettings))
		.protect(request, { userIdOrIp });
}
