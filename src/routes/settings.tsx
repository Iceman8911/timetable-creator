import { createSignal, onMount } from "solid-js";
import SettingsIcon from "lucide-solid/icons/settings";
import PaletteIcon from "lucide-solid/icons/palette";
import DatabaseIcon from "lucide-solid/icons/database";
import DownloadIcon from "lucide-solid/icons/download";
import UploadIcon from "lucide-solid/icons/upload";
import TrashIcon from "lucide-solid/icons/trash-2";
import AlertCircleIcon from "lucide-solid/icons/alert-circle";
import { gActivityCollections, gTimespanCollections } from "~/shared/variables";

export default function Settings() {
	const [theme, setTheme] = createSignal<"customLight" | "customDark">("customLight");
	const [showClearConfirm, setShowClearConfirm] = createSignal(false);

	onMount(() => {
		const savedTheme = localStorage.getItem("theme") as "customLight" | "customDark" | null;
		if (savedTheme) {
			setTheme(savedTheme);
		}
	});

	const handleThemeChange = (newTheme: "customLight" | "customDark") => {
		setTheme(newTheme);
		document.documentElement.setAttribute("data-theme", newTheme);
		localStorage.setItem("theme", newTheme);
	};

	const exportData = () => {
		const data = {
			activities: Array.from(gActivityCollections.values),
			timespans: Array.from(gTimespanCollections.values).map((timespan) => ({
				id: timespan.id,
				freq: timespan.freq,
				refDate: timespan.refDate.toISOString(),
				start: timespan.start,
				end: timespan.end,
			})),
			version: "1.0",
			exportDate: new Date().toISOString(),
		};

		const blob = new Blob([JSON.stringify(data, null, 2)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `timetable-creator-export-${new Date().toISOString().split("T")[0]}.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	const importData = (event: Event) => {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = (e) => {
			try {
				const data = JSON.parse(e.target?.result as string);

				if (data.activities) {
					for (const activity of data.activities) {
						gActivityCollections.addActivities(activity);
					}
				}

				if (data.timespans) {
					for (const timespan of data.timespans) {
						gTimespanCollections.addTimespan({
							type: "number",
							start: timespan.start,
							end: timespan.end,
							refDate: new Date(timespan.refDate),
							freq: timespan.freq,
						});
					}
				}

				alert("Data imported successfully!");
			} catch (error) {
				alert("Failed to import data. Please check the file format.");
				console.error("Import error:", error);
			}
		};
		reader.readAsText(file);
	};

	const clearAllData = () => {
		const activityIds = Array.from(gActivityCollections.values).map((a) => a.id);
		const timespanIds = Array.from(gTimespanCollections.values).map((t) => t.id);

		gActivityCollections.removeActivities(...activityIds);
		gTimespanCollections.removeTimespans(...timespanIds);

		setShowClearConfirm(false);
		alert("All data cleared successfully!");
	};

	return (
		<div class="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
			<div class="space-y-6">
				{/* Header */}
				<div class="text-center">
					<h1 class="mb-4 text-4xl font-bold text-primary">Settings</h1>
					<p class="text-lg text-base-content/70">
						Customize your experience and manage your data
					</p>
				</div>

				{/* Appearance Settings */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<PaletteIcon class="size-6 text-primary" />
							Appearance
						</h2>

						<div class="space-y-4">
							<div>
								<label class="label">
									<span class="label-text font-medium">Theme</span>
								</label>
								<div class="flex gap-3">
									<button
										type="button"
										class={`btn flex-1 ${theme() === "customLight" ? "btn-primary" : "btn-outline"}`}
										onClick={() => handleThemeChange("customLight")}
									>
										<svg
											class="size-5 fill-current"
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 24 24"
										>
											<path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,4.93,6.34Zm12,.29a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64a1,1,0,0,0,0,1.41A1,1,0,0,0,17.66,7.34ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Zm0,9A3.5,3.5,0,1,1,15.5,12,3.5,3.5,0,0,1,12,15.5Z" />
										</svg>
										Light
									</button>
									<button
										type="button"
										class={`btn flex-1 ${theme() === "customDark" ? "btn-primary" : "btn-outline"}`}
										onClick={() => handleThemeChange("customDark")}
									>
										<svg
											class="size-5 fill-current"
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 24 24"
										>
											<path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z" />
										</svg>
										Dark
									</button>
								</div>
							</div>

							<div class="alert alert-info">
								<AlertCircleIcon class="size-5 shrink-0" />
								<span class="text-sm">
									Your theme preference is automatically saved and will be remembered on
									future visits.
								</span>
							</div>
						</div>
					</div>
				</div>

				{/* Data Management */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<DatabaseIcon class="size-6 text-secondary" />
							Data Management
						</h2>

						<div class="space-y-4">
							<div class="rounded-lg bg-base-300 p-4">
								<h3 class="mb-2 font-semibold">Export Data</h3>
								<p class="mb-3 text-sm text-base-content/70">
									Download all your activities and timespans as a JSON file. You can
									use this to back up your data or transfer it to another device.
								</p>
								<button
									type="button"
									class="btn btn-primary btn-sm"
									onClick={exportData}
								>
									<DownloadIcon class="size-4" />
									Export All Data
								</button>
							</div>

							<div class="rounded-lg bg-base-300 p-4">
								<h3 class="mb-2 font-semibold">Import Data</h3>
								<p class="mb-3 text-sm text-base-content/70">
									Restore your data from a previously exported JSON file. This will
									add to your existing data without removing anything.
								</p>
								<label class="btn btn-secondary btn-sm cursor-pointer">
									<UploadIcon class="size-4" />
									Import Data
									<input
										type="file"
										accept="application/json"
										class="hidden"
										onChange={importData}
									/>
								</label>
							</div>

							<div class="rounded-lg border-2 border-error/30 bg-error/5 p-4">
								<h3 class="mb-2 font-semibold text-error">Danger Zone</h3>
								<p class="mb-3 text-sm text-base-content/70">
									Clear all your activities and timespans. This action cannot be
									undone! Make sure to export your data first if you want to keep it.
								</p>
								{showClearConfirm() ? (
									<div class="space-y-2">
										<p class="text-sm font-semibold text-error">
											Are you absolutely sure? This cannot be undone!
										</p>
										<div class="flex gap-2">
											<button
												type="button"
												class="btn btn-error btn-sm"
												onClick={clearAllData}
											>
												<TrashIcon class="size-4" />
												Yes, Clear Everything
											</button>
											<button
												type="button"
												class="btn btn-ghost btn-sm"
												onClick={() => setShowClearConfirm(false)}
											>
												Cancel
											</button>
										</div>
									</div>
								) : (
									<button
										type="button"
										class="btn btn-error btn-outline btn-sm"
										onClick={() => setShowClearConfirm(true)}
									>
										<TrashIcon class="size-4" />
										Clear All Data
									</button>
								)}
							</div>
						</div>
					</div>
				</div>

				{/* Storage Info */}
				<div class="card bg-base-200 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4">
							<SettingsIcon class="size-6 text-info" />
							Storage Information
						</h2>

						<div class="space-y-3">
							<div class="flex justify-between">
								<span class="text-base-content/70">Activities</span>
								<span class="font-medium">
									{Array.from(gActivityCollections.values).length}
								</span>
							</div>

							<div class="flex justify-between">
								<span class="text-base-content/70">Timespans</span>
								<span class="font-medium">
									{Array.from(gTimespanCollections.values).length}
								</span>
							</div>

							<div class="divider" />

							<div class="alert alert-info">
								<AlertCircleIcon class="size-5 shrink-0" />
								<div class="text-sm">
									<strong>Local Storage:</strong> All your data is stored locally in
									your browser. It will persist across sessions but won't sync across
									devices.
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* About Settings */}
				<div class="card bg-linear-to-br from-primary/10 to-secondary/10 shadow-xl">
					<div class="card-body">
						<h2 class="card-title">Need Help?</h2>
						<p class="text-base-content/70">
							Visit our Help page for tutorials and frequently asked questions.
						</p>
						<div class="card-actions">
							<a href="/help" class="btn btn-primary btn-sm">
								Go to Help
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
