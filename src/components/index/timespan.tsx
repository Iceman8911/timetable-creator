import ClockIcon from "lucide-solid/icons/clock";
import PlusIcon from "lucide-solid/icons/plus";
import { createMemo, Index } from "solid-js";
import { createStore, produce, type SetStoreFunction } from "solid-js/store";
import * as v from "valibot";
import { DaysOfWeek } from "~/shared/constants";
import { DayOfWeekSchema, TimeString24HourSchema } from "~/shared/schema";
import type { Timespan, TimespansPerDay } from "~/types/timespan";
import {
	convertMinutesToTimeString,
	convertTimeStringToMinutes,
} from "~/utils/date-and-time";
import { getRandomUUID } from "~/utils/random";
import { BaseButton, ErrorButton } from "../button";
import { BaseModal, showModal } from "../modal";

export default function WeekTimespanDisplay() {
	const [timespans, setTimespans] = createStore<TimespansPerDay>([]);

	const canAddMoreDayFields = () => timespans.length < DaysOfWeek.length;

	const isDayAlreadyAdded = (day: DayOfWeekSchema) => {
		return timespans.some(([addedDay]) => addedDay === day);
	};

	const handleAddDayField = () => {
		setTimespans(
			produce((s) => {
				s.push(["???", []]);
			}),
		);
	};

	return (
		<div class="container">
			<h2>Available Timespans</h2>

			<div
				class={`grid max-h-[75vh] w-fit gap-4 overflow-auto rounded-field border border-primary p-2 md:grid-cols-2 ${timespans.length ? "" : "hidden"}`}
			>
				<Index each={timespans}>
					{(data, index) => {
						const [dayInputId, dialogId] = [getRandomUUID(), getRandomUUID()];

						const dayOfWeek = createMemo(() => data()[0]);
						const timespanList = createMemo(() => data()[1]);

						const getDayIndexInTimespans = (timeSpansPerDay: TimespansPerDay) =>
							timeSpansPerDay.findIndex(([day]) => day === dayOfWeek());

						function NameSelect() {
							return (
								<>
									<label class="label" for={dayInputId}>
										Day
									</label>
									<select
										class="select select-primary mb-2"
										id={dayInputId}
										onInput={({ target: { value } }) => {
											const validatedDay = v.safeParse(DayOfWeekSchema, value);

											if (validatedDay.success) {
												setTimespans(
													produce((s) => {
														const timespan = s[index];

														if (timespan) {
															timespan[0] = validatedDay.output;
														}
													}),
												);
											}
										}}
										value={dayOfWeek()}
									>
										<option disabled selected>
											???
										</option>
										<Index each={DaysOfWeek}>
											{(day) => (
												<option
													disabled={isDayAlreadyAdded(day())}
													value={day()}
												>
													{day()}
												</option>
											)}
										</Index>
									</select>
								</>
							);
						}

						function TimeSpanListDisplay() {
							const deleteTimespanAtIndex = (timespanIndex: number) => {
								setTimespans(
									produce((s) => {
										const dayIndex = getDayIndexInTimespans(s);
										if (!s[dayIndex]) return;

										s[dayIndex][1].splice(timespanIndex, 1);
									}),
								);
							};

							return (
								<ul class="list max-h-38 overflow-auto rounded-box bg-base-100 text-sm shadow-md">
									<Index each={timespanList()}>
										{(timespan, index) => (
											<li class="list-row">
												<div class="flex list-col-grow items-center text-info">
													{`${convertMinutesToTimeString(timespan().start)} - ${convertMinutesToTimeString(timespan().end)}`}
												</div>

												<ErrorButton
													class="btn-circle btn-sm btn-ghost"
													onClick={() => deleteTimespanAtIndex(index)}
												></ErrorButton>
											</li>
										)}
									</Index>
								</ul>
							);
						}

						return (
							<>
								<fieldset class="fieldset h-fit w-72 rounded-box border border-base-300 bg-base-200 p-4">
									<legend class="fieldset-legend w-full">
										{dayOfWeek()}
										<ErrorButton
											class="btn-circle btn-sm btn-ghost"
											onClick={() =>
												setTimespans(
													produce((s) => {
														s.splice(index, 1);
													}),
												)
											}
										></ErrorButton>
									</legend>

									<NameSelect />

									<TimeSpanListDisplay />

									<BaseButton
										class="btn-primary mt-6"
										onClick={() => showModal(dialogId)}
									>
										<ClockIcon /> View / Edit Timespans
									</BaseButton>
								</fieldset>

								<TimeSpanModal
									dayOfWeek={dayOfWeek()}
									dialogId={dialogId}
									getDayIndexInTimespans={getDayIndexInTimespans}
									setTimeSpans={setTimespans}
									timeSpans={timespanList()}
								/>
							</>
						);
					}}
				</Index>
			</div>

			<BaseButton
				class="btn-primary mt-6"
				disabled={!canAddMoreDayFields()}
				onClick={handleAddDayField}
			>
				<PlusIcon /> Add Day
			</BaseButton>
		</div>
	);
}

function TimeSpanModal(props: {
	dialogId: string;
	dayOfWeek: DayOfWeekSchema | "???";
	timeSpans: ReadonlyArray<Timespan>;
	setTimeSpans: SetStoreFunction<TimespansPerDay>;
	getDayIndexInTimespans: (timeSpansPerDay: TimespansPerDay) => number;
}) {
	const handleAddTimeSpan = (timeSpan: Timespan) => {
		props.setTimeSpans(
			produce((s) => {
				const dayIndex = props.getDayIndexInTimespans(s);
				if (!s[dayIndex]) return;

				s[dayIndex][1] = [...s[dayIndex][1], timeSpan];
			}),
		);
	};

	const handleDeleteTimespanAtIndex = (timespanIndex: number) => {
		props.setTimeSpans(
			produce((s) => {
				const dayIndex = props.getDayIndexInTimespans(s);
				if (!s[dayIndex]) return;

				s[dayIndex][1].splice(timespanIndex, 1);
			}),
		);
	};

	return (
		<BaseModal
			modalId={props.dialogId}
			title={
				props.dayOfWeek !== "???"
					? `${props.dayOfWeek} Timespans`
					: props.dayOfWeek
			}
		>
			<div class="grid md:grid-cols-2">
				<Index each={props.timeSpans}>
					{(timeSpan, index) => {
						const [startInputId, endInputId] = [
							getRandomUUID(),
							getRandomUUID(),
						];

						const handleSetStartOrEndTime = (
							type: "start" | "end",
							value: string,
						) => {
							const minutes = convertTimeStringToMinutes(
								v.parse(TimeString24HourSchema, value),
							);

							props.setTimeSpans(
								produce((s) => {
									const dayIndex = props.getDayIndexInTimespans(s);
									if (!s[dayIndex]) return;

									const timespan = s[dayIndex][1][index];
									if (!timespan) return;

									timespan[type] = minutes;
								}),
							);
						};

						return (
							<fieldset class="fieldset w-60 place-self-center rounded-box border border-base-300 bg-base-200 p-4 md:w-52">
								<legend class="fieldset-legend w-full">
									Timespan
									<ErrorButton
										class="btn-circle btn-sm btn-ghost"
										onClick={() => handleDeleteTimespanAtIndex(index)}
									></ErrorButton>
								</legend>

								<label class="label" for={startInputId}>
									Start Time
								</label>
								<input
									class="input"
									id={startInputId}
									onInput={({ target: { value } }) =>
										handleSetStartOrEndTime("start", value)
									}
									type="time"
									value={convertMinutesToTimeString(timeSpan().start)}
								/>

								<label class="label" for={endInputId}>
									End Time
								</label>
								<input
									class="input"
									id={endInputId}
									onInput={({ target: { value } }) =>
										handleSetStartOrEndTime("end", value)
									}
									type="time"
									value={convertMinutesToTimeString(timeSpan().end)}
								/>
							</fieldset>
						);
					}}
				</Index>
			</div>

			<BaseButton
				class="btn-primary mt-6"
				onClick={() => {
					handleAddTimeSpan({ end: 0, start: 0 });
				}}
			>
				<PlusIcon /> Add Timespan
			</BaseButton>
		</BaseModal>
	);
}
