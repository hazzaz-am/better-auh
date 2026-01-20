"use client";
import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function Home() {
	const { data: session, isPending: loading } = authClient.useSession();

	const handleSingOut = () => {
		return authClient.signOut();
	};

	if (loading) {
		return <p>Loading...</p>;
	}

	return (
		<div className="my-6 px-4 max-w-md mx-auto">
			<div className="text-center space-y-6">
				{session === null ? (
					<>
						<h1 className="text-3xl font-bold">Welcome to Our App</h1>
						<Button asChild size={"lg"}>
							<Link href={"/auth/login"}>Sign In / SIgn Up</Link>
						</Button>
					</>
				) : (
					<>
						<h1 className="text-3xl font-bold">Welcome {session.user.name}</h1>
						<BetterAuthActionButton action={handleSingOut} size={"lg"} variant={"destructive"}>
							Sign Out
						</BetterAuthActionButton>
					</>
				)}
			</div>
		</div>
	);
}
