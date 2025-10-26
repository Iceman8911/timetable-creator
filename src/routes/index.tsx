import ClockIcon from "lucide-solid/icons/clock";
import PlusIcon from "lucide-solid/icons/plus";
import { createMemo, Index } from "solid-js";
import { createStore, produce } from "solid-js/store";
import * as v from "valibot";
import { BaseButton } from "~/components/button";
import { BaseModal, showModal } from "~/components/modal";
import { getRandomUUID } from "~/utils/random";

const DayOfWeekSchema = v.union([
	v.literal("Monday"),
	v.literal("Tuesday"),
	v.literal("Wednesday"),
	v.literal("Thursday"),
	v.literal("Friday"),
	v.literal("Saturday"),
	v.literal("Sunday"),
]);

type Timespan = Readonly<{ start: Date; end: Date }>;
type DayOfWeekSchema = v.InferOutput<typeof DayOfWeekSchema>;
type TimespansPerDay = Array<
	[DayOfWeekSchema | "???", ReadonlyArray<Timespan>]
>;

const DaysOfWeek = [
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday",
	"Sunday",
] as const satisfies ReadonlyArray<DayOfWeekSchema>;

export default function Home() {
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
		<div class="flex justify-center p-4">
			<div class="container">
				<h2>Available Timespans</h2>

				<div
					class={`max-h-[75vh] w-fit space-y-2 overflow-auto rounded-field border border-primary p-2 ${timespans.length ? "" : "hidden"}`}
				>
					<Index each={timespans}>
						{(data, index) => {
							const [dayInputId, startInputId, endInputId, dialogId] = [
								getRandomUUID(),
								getRandomUUID(),
								getRandomUUID(),
								getRandomUUID(),
							];

							const dayOfWeek = createMemo(() => data()[0]);
							const timespanList = createMemo(() => data()[1]);

							function NameSelect() {
								return (
									<>
										<label class="label" for={dayInputId}>
											Day
										</label>
										<select
											class="select select-primary"
											id={dayInputId}
											onInput={({ target: { value } }) => {
												const validatedDay = v.safeParse(
													DayOfWeekSchema,
													value,
												);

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

							return (
								<>
									<fieldset class="fieldset w-xs rounded-box border border-base-300 bg-base-200 p-4">
										<legend class="fieldset-legend">{dayOfWeek()}</legend>

										<NameSelect />

										<BaseButton
											class="btn-primary mt-6"
											onClick={() => showModal(dialogId)}
										>
											<ClockIcon /> Add Timespans
										</BaseButton>
									</fieldset>

									<BaseModal
										modalId={dialogId}
										title={
											dayOfWeek() !== "???"
												? `${dayOfWeek()} Timespans`
												: dayOfWeek()
										}
									>
										<label class="label" for={startInputId}>
											Start
										</label>
										<input
											class="input"
											id={startInputId}
											placeholder="My awesome page"
											type="time"
										/>

										<label class="label" for={endInputId}>
											End
										</label>
										<input
											class="input"
											id={endInputId}
											placeholder="My awesome page"
											type="time"
										/>
									</BaseModal>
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
		</div>
	);
}
