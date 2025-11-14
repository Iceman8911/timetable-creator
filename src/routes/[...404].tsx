import { A } from "@solidjs/router";
import HomeIcon from "lucide-solid/icons/home";
import SearchIcon from "lucide-solid/icons/search";
import HelpCircleIcon from "lucide-solid/icons/help-circle";
import ArrowLeftIcon from "lucide-solid/icons/arrow-left";

export default function NotFound() {
	return (
		<div class="flex min-h-[60vh] items-center justify-center p-4">
			<div class="max-w-2xl text-center">
				{/* 404 Visual */}
				<div class="mb-6">
					<h1 class="mb-2 text-9xl font-bold text-primary/20">404</h1>
					<div class="flex justify-center">
						<SearchIcon class="size-24 text-base-content/30" />
					</div>
				</div>

				{/* Message */}
				<h2 class="mb-3 text-3xl font-bold text-primary">Page Not Found</h2>
				<p class="mb-8 text-lg text-base-content/70">
					Oops! The page you're looking for doesn't exist. It might have been moved
					or deleted.
				</p>

				{/* Action Buttons */}
				<div class="flex flex-wrap justify-center gap-3">
					<A href="/" class="btn btn-primary">
						<HomeIcon class="size-5" />
						Go to Home
					</A>
					<button
						type="button"
						class="btn btn-ghost"
						onClick={() => window.history.back()}
					>
						<ArrowLeftIcon class="size-5" />
						Go Back
					</button>
					<A href="/help" class="btn btn-outline">
						<HelpCircleIcon class="size-5" />
						Get Help
					</A>
				</div>

				{/* Quick Links */}
				<div class="mt-12">
					<p class="mb-4 text-sm font-medium text-base-content/60">
						Quick Links
					</p>
					<div class="flex flex-wrap justify-center gap-2">
						<A href="/" class="link link-hover text-sm">
							Timetable
						</A>
						<span class="text-base-content/30">•</span>
						<A href="/history" class="link link-hover text-sm">
							History
						</A>
						<span class="text-base-content/30">•</span>
						<A href="/about" class="link link-hover text-sm">
							About
						</A>
						<span class="text-base-content/30">•</span>
						<A href="/help" class="link link-hover text-sm">
							Help
						</A>
						<span class="text-base-content/30">•</span>
						<A href="/settings" class="link link-hover text-sm">
							Settings
						</A>
					</div>
				</div>
			</div>
		</div>
	);
}
