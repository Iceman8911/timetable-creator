import * as dateFns from "date-fns";
import PlusIcon from "lucide-solid/icons/plus";
import { Index } from "solid-js";
import { createStore } from "solid-js/store";
import type { ActivityCollection } from "~/models/activity";
import type { TimeRange, TimespanCollection } from "~/models/timespan";
import { DATE_FNS_FORMATTER } from "~/shared/constants";
import { gActivityCollections, gTimespanCollections } from "~/shared/variables";
import { getRandomUUID } from "~/utils/random";
import {
	generateTimetable as generateTimetableFn,
	type TimetableResult,
} from "~/utils/timetable-generator";
import { BaseButton } from "../button";
import { BaseModal, showModal } from "../modal";

type TimetableGeneratorProps =
	| { type: "global" }
	| {
			type: "input";
			timespans: TimespanCollection;
			activities: ActivityCollection;
	  };

type TimetableGeneratorComponentProps = {
	class?: string;
} & TimetableGeneratorProps;

const DEFAULT_TIMETABLE_RESULT_DATA = {
	allocations: new Map(),
	unallocated: [],
	unusedMinutes: 0,
} as const satisfies TimetableResult;

function createTimetable(
	arg: TimetableGeneratorProps & { timeRange: TimeRange },
): TimetableResult {
	return arg.type === "global"
		? generateTimetableFn(
				gActivityCollections,
				gTimespanCollections,
				arg.timeRange,
			)
		: generateTimetableFn(arg.activities, arg.timespans, arg.timeRange);
}

// TODO
function TimetableResultDisplayModal(props: {
	modalId: string;
	timetable: TimetableResult;
}) {
	return (
		<BaseModal modalId={props.modalId} title="Timetable Results">
			<ul class="list">
				<Index each={props.timetable.allocations.values().toArray()}>
					{(val) => {
						return (
							<li class="list-row">
								<span class="text-primary">{val().activity.name}:</span>
								<span class="list-col-grow text-info">
									{val().timespanStrings.join(", ")}
								</span>
							</li>
						);
					}}
				</Index>

				<li class="list-row">
					<span class="text-primary">Unused Minutes:</span>{" "}
					<span class="list-col-grow text-info">
						{props.timetable.unusedMinutes}
					</span>
				</li>

				<li class="list-row">
					<span class="text-primary">Unallocated Activities:</span>{" "}
					<span class="list-col-grow text-info">
						{props.timetable.unallocated.reduce(
							(combinedString, activity) =>
								`${combinedString}, ${activity.name}`,
							"",
						) || "None :D"}
					</span>
				</li>
			</ul>
		</BaseModal>
	);
}

function TimetableGeneratorModal(props: {
	modalId: string;
	timetableGenProps: TimetableGeneratorProps;
}) {
	const timetableResultDisplayModalId = getRandomUUID();

	const [timeRange, setTimeRange] = createStore<TimeRange>({
		end: new Date(),
		start: new Date(),
	});

	const [timetableResult, setTimetableResult] = createStore<TimetableResult>(
		structuredClone(DEFAULT_TIMETABLE_RESULT_DATA),
	);

	const handleCreateTimetable = (
		e: SubmitEvent & {
			currentTarget: HTMLFormElement;
		},
	) => {
		e.preventDefault();

		const createdTimetable = createTimetable({
			...props.timetableGenProps,
			timeRange,
		});

		setTimetableResult(createdTimetable);

		showModal(timetableResultDisplayModalId);
	};

	return (
		<>
			<BaseModal modalId={props.modalId} title="Generate a Timetable">
				<form
					class="grid gap-4 rounded-box border border-base-300 bg-base-200 p-4"
					onSubmit={handleCreateTimetable}
				>
					<fieldset class="fieldset">
						<legend class="fieldset-legend">From:</legend>
						<input
							class="input w-full"
							onInput={(e) =>
								setTimeRange("start", e.target.valueAsDate ?? new Date())
							}
							required
							type="date"
							value={dateFns.format(
								timeRange.start,
								DATE_FNS_FORMATTER.YEAR_MONTH_DAY,
							)}
						/>
					</fieldset>

					<fieldset class="fieldset">
						<legend class="fieldset-legend">Till:</legend>
						<input
							class="input w-full"
							onInput={(e) =>
								setTimeRange("end", e.target.valueAsDate ?? new Date())
							}
							required
							type="date"
							value={dateFns.format(
								timeRange.end,
								DATE_FNS_FORMATTER.YEAR_MONTH_DAY,
							)}
						/>
					</fieldset>

					<BaseButton class="btn-primary" type="submit">
						<PlusIcon />
						Generate Timetable
					</BaseButton>
				</form>
			</BaseModal>

			<TimetableResultDisplayModal
				modalId={timetableResultDisplayModalId}
				timetable={timetableResult}
			/>
		</>
	);
}

export default function GenerateTimetableButton(
	props: TimetableGeneratorComponentProps,
) {
	const timetableGeneratorModalId = getRandomUUID();

	const handleShowModal = () => showModal(timetableGeneratorModalId);

	return (
		<>
			<BaseButton
				class={`btn-primary ${props.class}`}
				onClick={handleShowModal}
			>
				<PlusIcon />
				Generate Timetable
			</BaseButton>

			<TimetableGeneratorModal
				modalId={timetableGeneratorModalId}
				timetableGenProps={props}
			/>
		</>
	);
}
