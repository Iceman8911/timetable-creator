import * as dateFns from "date-fns";
import ChevronLeftIcon from "lucide-solid/icons/chevron-left";
import ChevronRightIcon from "lucide-solid/icons/chevron-right";
import EllipsisIcon from "lucide-solid/icons/ellipsis";
import PlusIcon from "lucide-solid/icons/plus";
import {
	createContext,
	createEffect,
	createSignal,
	getOwner,
	Index,
	onCleanup,
	onMount,
	runWithOwner,
	type Setter,
	Show,
	useContext,
} from "solid-js";
import { createStore, produce } from "solid-js/store";
import * as v from "valibot";
import { CalenderMonthOnSelectDayPropsSchema } from "~/models/cally";
import { MonthOfYearSchema, TimeString24HourSchema } from "~/models/timespan";
import { DATE_FNS_FORMATTER } from "~/shared/constants";
import { gTimespanCollections } from "~/shared/variables";
import {
	convertCalendarMonthOnSelectDayDateDataToDate,
	convertDateToDayOfMonth,
	convertDateToMonthOfYear,
} from "~/utils/date-and-time";
import { waitTillEndOfTick } from "~/utils/delay";
import { getRandomUUID } from "~/utils/random";
import { BaseButton, ErrorButton } from "../button";
import { BaseModal, closeModal, showModal } from "../modal";

const CONTAINER_CLASS =
	"rounded-box border border-base-300 bg-base-200 shadow-lg";

const SharedStore = createStore({
	selectedDay: new Date(),
	timespans: gTimespanCollections,
});

const SharedContext = createContext(SharedStore);

export default function MonthTimespanAndCalendarDisplay(props: {
	class?: string;
}) {
	return (
		<SharedContext.Provider value={SharedStore}>
			{/* The scale here is a small workaround with the opacity messing up the Week headers */}
			<div class={`scale-[100.1%] overflow-auto ${props.class ?? ""}`}>
				<CalendarAndTimespans />
			</div>
		</SharedContext.Provider>
	);
}

function CalendarAndTimespans() {
	const [store] = useContext(SharedContext);
	const [displayedMonth, setDisplayedMonth] = createSignal<MonthOfYearSchema>(
		convertDateToMonthOfYear(store.selectedDay),
	);

	return (
		<div class="grid max-w-fit grid-rows-2 gap-4">
			<Calendar
				displayedMonth={displayedMonth()}
				setDisplayedMonth={setDisplayedMonth}
			/>

			<TimespansForSelectedPeriod displayedMonth={displayedMonth()} />
		</div>
	);
}

function Calendar(props: {
	displayedMonth: MonthOfYearSchema;
	setDisplayedMonth: Setter<MonthOfYearSchema>;
}) {
	const [_, setStore] = useContext(SharedContext);
	const [shouldLoadCalendar, setShouldLoadCalendar] = createSignal(false);

	onMount(async () => {
		// Since the import is incompatible with ssr
		await import("cally");
		setShouldLoadCalendar(true);
	});

	function CalendarHeader() {
		return (
			<div class="flex items-center justify-between px-4 pt-2">
				Your Free Days{" "}
				<BaseButton class="btn-ghost btn-circle btn-sm">
					<EllipsisIcon />
				</BaseButton>
			</div>
		);
	}

	const handleSetSelectedCalendarDay = (e: CustomEvent) => {
		const validatedPropData = v.parse(
			CalenderMonthOnSelectDayPropsSchema,
			e.detail,
		);

		setStore(
			produce((s) => {
				s.selectedDay =
					convertCalendarMonthOnSelectDayDateDataToDate(validatedPropData);
			}),
		);
	};

	const executeCallbackAfterShadowDomLoads = (callback: () => void) => {
		onMount(() => {
			// Get the owner so solid-js can cleanup the effect
			const owner = getOwner();

			// Wait a bit so the shadow root containing the calender buttons is initialized
			waitTillEndOfTick(() => {
				runWithOwner(owner, () => {
					callback();
				});
			});
		});
	};

	const autoToggleStatusIconsOnCalendarDays = (
		$calendarMonthRef: HTMLElement,
	) => {
		executeCallbackAfterShadowDomLoads(() => {
			let $calendarDayBtns = new Set<HTMLElement>();

			const statusIconClass = "calendarDayWithStatusIcon";

			// Add status icon CSS directly to the shadow root
			const style = document.createElement("style");
			style.textContent = `
		.${statusIconClass}::after {
			content: '';
			position: absolute;
			width: 0.5rem;
			height: 0.5rem;
			top: 0;
			right: 0;
			background-color: lightblue;
			border-radius: 50%;
		}
	`;
			$calendarMonthRef.shadowRoot?.appendChild(style);

			createEffect(() => {
				// Undo the status icon changes to previous buttons
				for (const btn of $calendarDayBtns) {
					btn.classList.remove(statusIconClass);
				}

				const daysInCurrentMonthWithTimespans = new Set<string>(
					gTimespanCollections.values
						// Filter out only the days in the displayed month
						.filter((timespan) => timespan.monthOfYear === props.displayedMonth)
						// Return the days e.g 12, 22
						.map((timespan) => timespan.dayOfMonth),
				);

				// Get the new set of calender buttons to append the status icon to
				$calendarDayBtns = new Set(
					Iterator.from(
						$calendarMonthRef.shadowRoot?.querySelectorAll("button") ?? [],
					).filter((btn) =>
						daysInCurrentMonthWithTimespans.has(btn.textContent ?? ""),
					),
				);

				for (const btn of $calendarDayBtns) {
					btn.style.position = "relative";
					btn.classList.add(statusIconClass);
				}
			});
		});
	};

	const syncCalendarMonthWithSignal = ($calendarMonthRef: HTMLElement) => {
		executeCallbackAfterShadowDomLoads(() => {
			const $monthHeadingDisplayText =
				$calendarMonthRef.shadowRoot?.querySelector("[part=heading]");

			const $calendarDateRef = $calendarMonthRef.parentElement;

			const $nextMonthBtnToggle =
				$calendarDateRef?.querySelector("[slot=next]");
			const $previousMonthBtnToggle =
				$calendarDateRef?.querySelector("[slot=previous]");

			const signalSyncListener = () => {
				waitTillEndOfTick(() => {
					const headingText = v.parse(
						MonthOfYearSchema,
						$monthHeadingDisplayText?.textContent,
					);

					props.setDisplayedMonth(headingText);
				});
			};

			$nextMonthBtnToggle?.addEventListener("click", signalSyncListener);
			$previousMonthBtnToggle?.addEventListener("click", signalSyncListener);

			onCleanup(() => {
				$nextMonthBtnToggle?.removeEventListener("click", signalSyncListener);
				$previousMonthBtnToggle?.removeEventListener(
					"click",
					signalSyncListener,
				);
			});
		});
	};

	return (
		<div class={CONTAINER_CLASS}>
			<CalendarHeader />

			{/* Wrapper to prevent layout shift while cally.js is loading */}
			<div class="size-[90vw] sm:size-80">
				<Show when={shouldLoadCalendar()}>
					<calendar-date class="cally size-full min-h-fit">
						<BaseButton
							class="btn-circle btn-primary btn-ghost"
							slot="previous"
						>
							<ChevronLeftIcon
								aria-label="Previous"
								class="size-4 fill-current"
							/>
						</BaseButton>

						<BaseButton class="btn-circle btn-primary btn-ghost" slot="next">
							<ChevronRightIcon
								aria-label="Next"
								class="size-4 fill-current"
								slot="next"
							/>
						</BaseButton>

						<hr class="opacity-25" />

						<calendar-month
							onselectday={handleSetSelectedCalendarDay}
							ref={(ref) => {
								autoToggleStatusIconsOnCalendarDays(ref);
								syncCalendarMonthWithSignal(ref);
							}}
						></calendar-month>
					</calendar-date>
				</Show>
			</div>
		</div>
	);
}

function TimespansForSelectedPeriod(props: {
	displayedMonth: MonthOfYearSchema;
}) {
	const [store, setStore] = useContext(SharedContext);

	const modalId = getRandomUUID();

	function Header() {
		return (
			<h2 class="text-center text-sm">
				Liesure Periods for{" "}
				<strong class="text-info">
					{dateFns.format(store.selectedDay, DATE_FNS_FORMATTER.DAY_MONTH_YEAR)}
				</strong>
			</h2>
		);
	}

	function TimespanList() {
		const handleDeleteTimespan = (id: string) =>
			setStore(
				produce((s) => {
					s.timespans.removeTimespans(id);
				}),
			);

		return (
			<ul class={`list overflow-y-auto bg-base-300 ${CONTAINER_CLASS}`}>
				<Index
					each={[
						...store.timespans.getTimespans({
							day: convertDateToDayOfMonth(store.selectedDay),
							month: props.displayedMonth,
							type: "dayOfMonth",
						}),
					]}
				>
					{(val) => {
						return (
							<li class="list-row">
								<div class="list-col-grow content-center text-info">
									{val().timeSpanString}
								</div>

								<ErrorButton
									class="btn-circle btn-xs"
									onClick={() => handleDeleteTimespan(val().id)}
								></ErrorButton>
							</li>
						);
					}}
				</Index>
			</ul>
		);
	}

	function AddTimespanButton() {
		return (
			<BaseButton class="btn-primary btn-sm" onClick={() => showModal(modalId)}>
				<PlusIcon /> Add Timespan
			</BaseButton>
		);
	}

	return (
		<div
			class={`grid grid-rows-[2.25rem_1fr_1.75rem] gap-4 p-4 contain-strict ${CONTAINER_CLASS}`}
		>
			<Header />

			<TimespanList />

			<AddTimespanButton />

			<CreateTimespanDialog modalId={modalId} set={setStore} />
		</div>
	);
}

function CreateTimespanDialog(props: {
	modalId: string;
	set: (typeof SharedStore)[1];
}) {
	type StartAndEndData = {
		start: TimeString24HourSchema;
		end: TimeString24HourSchema;
	};

	const [startAndEndData, setStartAndEndData] = createStore<StartAndEndData>({
		end: "23:59",
		start: "00:00",
	});

	let $startTimeInput!: HTMLInputElement;
	let $endTimeInput!: HTMLInputElement;

	const handleSetStartAndEndDataFromInput = (
		{ target: { value } }: InputEvent & { target: HTMLInputElement },
		prop: keyof StartAndEndData,
	) => {
		/** Reset the custom validity */
		$startTimeInput.setCustomValidity("");
		$endTimeInput.setCustomValidity("");

		setStartAndEndData(
			produce((s) => {
				s[prop] = v.parse(TimeString24HourSchema, value);
			}),
		);

		// Ensure the ending time cannot be earlier than the starting time
		if (startAndEndData.end < startAndEndData.start) {
			const VALIDATION_ERROR_STRING =
				"The timespan cannot end earlier than it started.";

			$startTimeInput.setCustomValidity(VALIDATION_ERROR_STRING);
			$endTimeInput.setCustomValidity(VALIDATION_ERROR_STRING);
		}
	};

	const handleCreateTimespan = (
		e: SubmitEvent & {
			currentTarget: HTMLFormElement;
		},
	) => {
		e.preventDefault();

		e.currentTarget.reportValidity();

		props.set(
			produce((s) => {
				s.timespans.addTimespan({
					endTime: startAndEndData.end,
					refDate: s.selectedDay,
					startTime: startAndEndData.start,
					type: "24hrTime",
				});
			}),
		);

		closeModal(props.modalId);
	};

	function CreateTimespanButton() {
		return (
			<BaseButton class="btn-primary" type="submit">
				<PlusIcon />
				Add
			</BaseButton>
		);
	}

	return (
		<BaseModal modalId={props.modalId}>
			<form
				class="grid grid-rows-[1fr_1fr_3rem] gap-x-4 gap-y-2 rounded-box border border-base-300 bg-base-200 p-4 *:self-center"
				onSubmit={handleCreateTimespan}
			>
				<fieldset class="fieldset">
					<legend class="fieldset-legend">Starts today by:</legend>
					<input
						class="input w-full"
						onInput={(e) => handleSetStartAndEndDataFromInput(e, "start")}
						ref={$startTimeInput}
						required
						type="time"
						value={startAndEndData.start}
					/>
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Ends by:</legend>
					<input
						class="input w-full"
						onInput={(e) => handleSetStartAndEndDataFromInput(e, "end")}
						ref={$endTimeInput}
						required
						type="time"
						value={startAndEndData.end}
					/>
				</fieldset>

				<CreateTimespanButton />
			</form>
		</BaseModal>
	);
}
