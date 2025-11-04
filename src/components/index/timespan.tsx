import * as dateFns from "date-fns";
import ChevronLeftIcon from "lucide-solid/icons/chevron-left";
import ChevronRightIcon from "lucide-solid/icons/chevron-right";
import PlusIcon from "lucide-solid/icons/plus";
import {
	createContext,
	createEffect,
	createMemo,
	createSignal,
	getOwner,
	Index,
	onCleanup,
	onMount,
	runWithOwner,
	Show,
	useContext,
} from "solid-js";
import { createStore, produce } from "solid-js/store";
import * as v from "valibot";
import { CalenderMonthOnSelectDayPropsSchema } from "~/models/cally";
import {
	type MonthOfYearSchema,
	OccurenceFrequencySchema,
	TimeString24HourSchema,
} from "~/models/timespan";
import { DATE_FNS_FORMATTER } from "~/shared/constants";
import { gTimespanCollections } from "~/shared/variables";
import {
	convertCalendarMonthOnSelectDayDateDataToDate,
	convertDateToMonthOfYear,
} from "~/utils/date-and-time";
import { waitTillEndOfTick } from "~/utils/delay";
import { getRandomUUID } from "~/utils/random";
import { capitalizeString } from "~/utils/string";
import { BaseButton, ErrorButton, OtherOptionsButton } from "../button";
import { BaseModal, closeModal, showModal } from "../modal";

const CONTAINER_CLASS =
	"rounded-box border border-base-300 bg-base-200 shadow-lg";
/** Use this on the shadow root of the calendar month element */
const CALENDAR_MONTH_DAY_BTN_SELECTOR = "button[part~=day]";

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
	const displayedMonth = createMemo<MonthOfYearSchema>(() =>
		convertDateToMonthOfYear(store.selectedDay),
	);

	return (
		<div class="grid max-w-fit grid-rows-2 gap-4">
			<Calendar displayedMonth={displayedMonth()} />

			<TimespansForSelectedPeriod displayedMonth={displayedMonth()} />
		</div>
	);
}

function Calendar(props: { displayedMonth: MonthOfYearSchema }) {
	const [store, setStore] = useContext(SharedContext);
	const [shouldLoadCalendar, setShouldLoadCalendar] = createSignal(false);

	onMount(async () => {
		// Since the import is incompatible with ssr
		await import("cally");
		setShouldLoadCalendar(true);
	});

	function CalendarHeader() {
		return (
			<h2 class="flex items-center justify-between px-4 pt-2">
				Your Free Days{" "}
				<OtherOptionsButton class="btn-ghost btn-sm" onClick={() => {}} />
			</h2>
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
			let $daysInDisplayedCalendarMonthWithTimespans: ReadonlyArray<HTMLButtonElement> =
				[];

			const statusIconClass = "calendarDayWithStatusIcon";
			const timespanCountDataAttribute = "data-timespan-count";

			// Add status icon CSS directly to the shadow root
			const style = document.createElement("style");
			style.textContent = `.${statusIconClass}::after {
    		content: attr(${timespanCountDataAttribute});
        position: absolute;
        width: 1rem;
        height: 1rem;
        top: -0.25rem;
        right: -0.25rem;
        color: var(--color-secondary-content);
        background-color: var(--color-secondary);
        opacity: 75%;
        border-radius: 50%;
        font-size: smaller;
        display: flex;
        justify-content: center;
        align-items: center;
  		}`;
			$calendarMonthRef.shadowRoot?.appendChild(style);

			createEffect(() => {
				// Undo the status icon changes to previous buttons
				for (const btn of $daysInDisplayedCalendarMonthWithTimespans) {
					btn.classList.remove(statusIconClass);

					// No need to remove the custom data attribute since it'll be hidden anyway
				}

				const $daysInDisplayedCalendarMonth: IteratorObject<HTMLButtonElement> =
					Iterator.from(
						$calendarMonthRef.shadowRoot?.querySelectorAll(
							CALENDAR_MONTH_DAY_BTN_SELECTOR,
						) ?? [],
					);

				// Get the new set of calender buttons to append the status icon to
				$daysInDisplayedCalendarMonthWithTimespans = Array.from(
					$daysInDisplayedCalendarMonth.filter((dayBtn) => {
						const dayValue = dayBtn.textContent;

						if (!dayValue) return false;

						const clonedDate = new Date(store.selectedDay);
						clonedDate.setDate(Number(dayValue));

						// Find all the timespans that can occur on the date we've created
						const eligibleTimespanCount = Array.from(
							store.timespans.getTimespans({
								date: clonedDate,
								type: "occursOn",
							}),
						).length;

						// Set the count data attribute here since we have direct access to the count
						dayBtn.setAttribute(
							timespanCountDataAttribute,
							`${eligibleTimespanCount}`,
						);

						return !!eligibleTimespanCount;
					}),
				);

				for (const btn of $daysInDisplayedCalendarMonthWithTimespans) {
					btn.style.position = "relative";
					btn.classList.add(statusIconClass);
				}
			});
		});
	};

	const syncCalendarMonthWithSignal = ($calendarMonthRef: HTMLElement) => {
		executeCallbackAfterShadowDomLoads(() => {
			const $calendarDateRef = $calendarMonthRef.parentElement;

			const $nextMonthBtnToggle =
				$calendarDateRef?.querySelector("[slot=next]");
			const $previousMonthBtnToggle =
				$calendarDateRef?.querySelector("[slot=previous]");

			const signalSyncListenerWhenNavigatingToANewMonth = () => {
				waitTillEndOfTick(() => {
					// Click the first calenday day button element so the `selectedDay` prop of the store will be synced
					(
						$calendarMonthRef.shadowRoot?.querySelector(
							CALENDAR_MONTH_DAY_BTN_SELECTOR,
						) as HTMLButtonElement | undefined
					)?.click();
				});
			};

			$nextMonthBtnToggle?.addEventListener(
				"click",
				signalSyncListenerWhenNavigatingToANewMonth,
			);
			$previousMonthBtnToggle?.addEventListener(
				"click",
				signalSyncListenerWhenNavigatingToANewMonth,
			);

			onCleanup(() => {
				$nextMonthBtnToggle?.removeEventListener(
					"click",
					signalSyncListenerWhenNavigatingToANewMonth,
				);
				$previousMonthBtnToggle?.removeEventListener(
					"click",
					signalSyncListenerWhenNavigatingToANewMonth,
				);
			});
		});
	};

	return (
		<div class={CONTAINER_CLASS}>
			<CalendarHeader />

			{/* Wrapper to prevent layout shift while cally.js is loading */}
			<div class="size-[90vw] min-h-fit sm:size-80">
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
				<strong class="text-primary">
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
							date: store.selectedDay,
							type: "occursOn",
						}),
					]}
				>
					{(val) => {
						return (
							<li class="list-row">
								<div class="list-col-grow content-center whitespace-nowrap text-primary">
									{val().timeSpanString}
								</div>

								<span class="scale-90 list-col-grow content-center whitespace-nowrap font-semibold text-info">
									{capitalizeString(val().freq)}
								</span>

								<ErrorButton
									class="btn-xs"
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
	type FormData = {
		start: TimeString24HourSchema;
		end: TimeString24HourSchema;
		freq: OccurenceFrequencySchema;
	};

	const availableFrequencies = [
		"once",
		"daily",
		"weekly",
		"monthly",
		"yearly",
	] as const satisfies OccurenceFrequencySchema[];

	const [formData, setFormData] = createStore<FormData>({
		end: "23:59",
		freq: "once",
		start: "00:00",
	});

	let $startTimeInput!: HTMLInputElement;
	let $endTimeInput!: HTMLInputElement;

	const handleSetFormDataFromInput = (
		{
			target: { value },
		}: InputEvent & { target: HTMLInputElement | HTMLSelectElement },
		prop: keyof FormData,
	) => {
		/** Reset the custom validity */
		$startTimeInput.setCustomValidity("");
		$endTimeInput.setCustomValidity("");

		setFormData(
			produce((s) => {
				//@ts-expect-error This is accurate
				s[prop] = v.parse(
					prop !== "freq" ? TimeString24HourSchema : OccurenceFrequencySchema,
					value,
				);
			}),
		);

		// Ensure the ending time cannot be earlier than the starting time
		if (formData.end < formData.start) {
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
					end: formData.end,
					freq: formData.freq,
					refDate: s.selectedDay,
					start: formData.start,
					type: "24hr",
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
				class="grid grid-rows-[1fr_1fr_1fr_3rem] gap-x-4 gap-y-2 rounded-box border border-base-300 bg-base-200 p-4 *:self-center"
				onSubmit={handleCreateTimespan}
			>
				<fieldset class="fieldset">
					<legend class="fieldset-legend">Starts today by:</legend>
					<input
						class="input w-full"
						onInput={(e) => handleSetFormDataFromInput(e, "start")}
						ref={$startTimeInput}
						required
						type="time"
						value={formData.start}
					/>
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Ends by:</legend>
					<input
						class="input w-full"
						onInput={(e) => handleSetFormDataFromInput(e, "end")}
						ref={$endTimeInput}
						required
						type="time"
						value={formData.end}
					/>
				</fieldset>

				<fieldset class="fieldset">
					<legend class="fieldset-legend">Frequency:</legend>
					<select
						class="select w-full"
						onInput={(e) => handleSetFormDataFromInput(e, "freq")}
						required
						value={formData.freq}
					>
						<option selected value={availableFrequencies[0]}>
							Once
						</option>
						<option selected value={availableFrequencies[1]}>
							Daily
						</option>
						<option selected value={availableFrequencies[2]}>
							Weekly
						</option>
						<option selected value={availableFrequencies[3]}>
							Monthly
						</option>
						<option selected value={availableFrequencies[4]}>
							Yearly
						</option>
					</select>
				</fieldset>

				<CreateTimespanButton />
			</form>
		</BaseModal>
	);
}
