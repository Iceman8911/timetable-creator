import PlusIcon from "lucide-solid/icons/plus";
import { BaseButton, OtherOptionsButton } from "../button";

export default function ActivitySummary(props: { class?: string }) {
	return (
		<div
			class={`grid h-[30dvh] grid-rows-[2.25rem_1fr_2.75rem] rounded-box bg-base-200 p-4 sm:h-auto ${props.class ?? ""}`}
		>
			<ActivitySummaryHeader />

			<ActivitySummaryList />

			<ActivitySummaryFooter />
		</div>
	);
}

function ActivitySummaryHeader() {
	return (
		<h2 class="flex justify-between">
			Activities
			<OtherOptionsButton class="btn-ghost btn-sm" onClick={() => {}} />
		</h2>
	);
}

function ActivitySummaryList() {
	return <ul></ul>;
}

function ActivitySummaryFooter() {
	return (
		<BaseButton class="btn-primary btn-sm" onClick={() => {}}>
			<PlusIcon /> Add Activity
		</BaseButton>
	);
}
