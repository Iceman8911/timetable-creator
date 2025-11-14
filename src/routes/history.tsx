import { createSignal, For, Show, onMount } from "solid-js";
import { createStore } from "solid-js/store";
import CalendarIcon from "lucide-solid/icons/calendar";
import TrashIcon from "lucide-solid/icons/trash-2";
import EyeIcon from "lucide-solid/icons/eye";
import DownloadIcon from "lucide-solid/icons/download";
import * as dateFns from "date-fns";
import type { TimetableResult } from "~/utils/timetable-generator";
import { BaseButton, ErrorButton } from "~/components/button";
import { BaseModal, showModal, closeModal } from "~/components/modal";
import { getRandomUUID } from "~/utils/random";

type SavedTimetable = {
	id: string;
	name: string;
	createdAt: string;
	dateRange: {
		start: string;
		end: string;
	};
	result: TimetableResult;
};

export default function History() {
	const [savedTimetables, setSavedTimetables] = createStore<SavedTimetable[]>([]);

	onMount(() => {
		loadTimetables();
	});

	const loadTimetables = () => {
		const stored = localStorage.getItem("savedTimetables");
		if (stored) {
			try {
				const parsed = JSON.parse(stored);
				const reconstructed = parsed.map((t: any) => ({
					...t,
					result: {
						...t.result,
						allocations: new Map(t.result.allocations),
					},
				}));
				setSavedTimetables(reconstructed);
			} catch (error) {
				console.error("Failed to load timetables:", error);
			}
		}
	};

	const deleteTimetable = (id: string) => {
		const updated = savedTimetables.filter((t) => t.id !== id);
		setSavedTimetables(updated);
		localStorage.setItem("savedTimetables", JSON.stringify(updated));
	};

	const exportTimetable = (timetable: SavedTimetable) => {
		const blob = new Blob([JSON.stringify(timetable, null, 2)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${timetable.name.replace(/\s+/g, "-").toLowerCase()}-${new Date().toISOString().split("T")[0]}.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	return (
		<div class="container mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
			<div class="space-y-6">
				{/* Header */}
				<div class="text-center">
					<h1 class="mb-4 text-4xl font-bold text-primary">Timetable History</h1>
					<p class="text-lg text-base-content/70">
						View and manage your saved timetables
					</p>
				</div>

				{/* Timetables List */}
				<Show
					when={savedTimetables.length > 0}
					fallback={
						<div class="card bg-base-200 shadow-xl">
							<div class="card-body items-center text-center">
								<CalendarIcon class="size-16 text-base-content/30" />
								<h2 class="card-title">No Saved Timetables Yet</h2>
								<p class="text-base-content/70">
									Generate your first timetable from the main page to see it here!
								</p>
								<div class="card-actions">
									<a href="/" class="btn btn-primary">
										<CalendarIcon class="size-5" />
										Create Timetable
									</a>
								</div>
							</div>
						</div>
					}
				>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
						<For each={savedTimetables}>
							{(timetable) => (
								<TimetableCard
									timetable={timetable}
									onDelete={() => deleteTimetable(timetable.id)}
									onExport={() => exportTimetable(timetable)}
								/>
							)}
						</For>
					</div>
				</Show>
			</div>
		</div>
	);
}

function TimetableCard(props: {
	timetable: SavedTimetable;
	onDelete: () => void;
	onExport: () => void;
}) {
	const viewModalId = getRandomUUID();

	const formatDate = (dateString: string) => {
		return dateFns.format(new Date(dateString), "MMM d, yyyy");
	};

	const totalActivities = props.timetable.result.allocations.size;
	const unallocatedCount = props.timetable.result.unallocated.length;

	return (
		<>
			<div class="card bg-base-200 shadow-xl transition-all hover:shadow-2xl">
				<div class="card-body">
					<h3 class="card-title text-lg">{props.timetable.name}</h3>

					<div class="space-y-2 text-sm">
						<div class="flex items-center gap-2 text-base-content/70">
							<CalendarIcon class="size-4" />
							<span>
								{formatDate(props.timetable.dateRange.start)} -{" "}
								{formatDate(props.timetable.dateRange.end)}
							</span>
						</div>

						<div class="flex items-center gap-2 text-base-content/70">
							<span>Created: {formatDate(props.timetable.createdAt)}</span>
						</div>
					</div>

					<div class="divider my-2" />

					<div class="grid grid-cols-2 gap-2 text-sm">
						<div class="rounded-lg bg-base-300 p-2 text-center">
							<div class="font-bold text-primary">{totalActivities}</div>
							<div class="text-xs text-base-content/60">Activities</div>
						</div>
						<div class="rounded-lg bg-base-300 p-2 text-center">
							<div class="font-bold text-warning">{unallocatedCount}</div>
							<div class="text-xs text-base-content/60">Unallocated</div>
						</div>
					</div>

					<div class="card-actions mt-4 justify-end">
						<button
							type="button"
							class="btn btn-sm btn-ghost"
							onClick={props.onExport}
							title="Export"
						>
							<DownloadIcon class="size-4" />
						</button>
						<button
							type="button"
							class="btn btn-sm btn-primary"
							onClick={() => showModal(viewModalId)}
						>
							<EyeIcon class="size-4" />
							View
						</button>
						<button
							type="button"
							class="btn btn-sm btn-error btn-outline"
							onClick={props.onDelete}
							title="Delete"
						>
							<TrashIcon class="size-4" />
						</button>
					</div>
				</div>
			</div>

			<TimetableDetailModal
				modalId={viewModalId}
				timetable={props.timetable}
			/>
		</>
	);
}

function TimetableDetailModal(props: {
	modalId: string;
	timetable: SavedTimetable;
}) {
	return (
		<BaseModal modalId={props.modalId} title={props.timetable.name}>
			<div class="space-y-4">
				{/* Date Range */}
				<div class="rounded-lg bg-base-300 p-4">
					<h3 class="mb-2 font-semibold">Date Range</h3>
					<p class="text-sm text-base-content/70">
						{dateFns.format(new Date(props.timetable.dateRange.start), "MMMM d, yyyy")}{" "}
						- {dateFns.format(new Date(props.timetable.dateRange.end), "MMMM d, yyyy")}
					</p>
				</div>

				{/* Allocated Activities */}
				<div class="rounded-lg bg-base-300 p-4">
					<h3 class="mb-3 font-semibold">Allocated Activities</h3>
					<Show
						when={props.timetable.result.allocations.size > 0}
						fallback={<p class="text-sm text-base-content/60">No activities allocated</p>}
					>
						<div class="space-y-2">
							<For each={Array.from(props.timetable.result.allocations.values())}>
								{(allocation) => (
									<div class="rounded-lg bg-base-100 p-3">
										<div class="mb-1 flex items-center justify-between">
											<span class="font-medium text-primary">
												{allocation.activity.name}
											</span>
											<span class="badge badge-sm badge-info">
												{Math.floor(allocation.allocatedMinutes / 60)}h{" "}
												{allocation.allocatedMinutes % 60}m
											</span>
										</div>
										<div class="flex flex-wrap gap-1">
											<For each={allocation.timespanStrings}>
												{(timeString) => (
													<span class="badge badge-xs badge-ghost">
														{timeString}
													</span>
												)}
											</For>
										</div>
									</div>
								)}
							</For>
						</div>
					</Show>
				</div>

				{/* Summary Stats */}
				<div class="rounded-lg bg-base-300 p-4">
					<h3 class="mb-3 font-semibold">Summary</h3>
					<div class="space-y-2 text-sm">
						<div class="flex justify-between">
							<span class="text-base-content/70">Total Activities:</span>
							<span class="font-medium">
								{props.timetable.result.allocations.size}
							</span>
						</div>
						<div class="flex justify-between">
							<span class="text-base-content/70">Unallocated:</span>
							<span class="font-medium text-warning">
								{props.timetable.result.unallocated.length}
							</span>
						</div>
						<div class="flex justify-between">
							<span class="text-base-content/70">Unused Time:</span>
							<span class="font-medium">
								{Math.floor(props.timetable.result.unusedMinutes / 60)}h{" "}
								{props.timetable.result.unusedMinutes % 60}m
							</span>
						</div>
					</div>
				</div>

				{/* Unallocated Activities */}
				<Show when={props.timetable.result.unallocated.length > 0}>
					<div class="rounded-lg border-2 border-warning/30 bg-warning/10 p-4">
						<h3 class="mb-2 font-semibold text-warning">Unallocated Activities</h3>
						<div class="flex flex-wrap gap-2">
							<For each={props.timetable.result.unallocated}>
								{(activity) => (
									<span class="badge badge-warning">{activity.name}</span>
								)}
							</For>
						</div>
						<p class="mt-2 text-xs text-base-content/60">
							These activities couldn't be scheduled due to time constraints.
						</p>
					</div>
				</Show>

				{/* Close Button */}
				<div class="flex justify-end">
					<BaseButton
						class="btn-ghost"
						onClick={() => closeModal(props.modalId)}
					>
						Close
					</BaseButton>
				</div>
			</div>
		</BaseModal>
	);
}
