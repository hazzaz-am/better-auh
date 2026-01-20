"use client";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SignInForm } from "./_components/sign-in-form";
import { SignUpForm } from "./_components/sign-up-form";
import { SocialAuthButtons } from "./_components/social-auth-buttons";

export default function LoginPage() {
	const router = useRouter();
	useEffect(() => {
		authClient.getSession().then((session) => {
			if (session.data !== null) {
				router.push("/");
			}
		});
	}, [router]);

	return (
		<Tabs defaultValue="signin" className="mx-auto w-full my-6 px-4">
			<TabsList>
				<TabsTrigger value="signin">Sign In</TabsTrigger>
				<TabsTrigger value="signup">Sign Up</TabsTrigger>
			</TabsList>
			{/* Sign In */}
			<TabsContent value="signin">
				<Card>
					<CardHeader className="text-2xl font-bold">
						<CardTitle>Sign In</CardTitle>
					</CardHeader>
					<CardContent>
						<SignInForm />
					</CardContent>

					<Separator />

					<CardFooter className="grid grid-cols-2 gap-3">
						<SocialAuthButtons />
					</CardFooter>
				</Card>
			</TabsContent>
			{/* Sign Up */}
			<TabsContent value="signup">
				<Card>
					<CardHeader className="text-2xl font-bold">
						<CardTitle>Sign Up</CardTitle>
					</CardHeader>
					<CardContent>
						<SignUpForm />
					</CardContent>

					<Separator />

					<CardFooter className="grid grid-cols-2 gap-3">
						<SocialAuthButtons />
					</CardFooter>
				</Card>
			</TabsContent>
		</Tabs>
	);
}
