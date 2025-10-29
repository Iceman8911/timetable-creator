// import * as v from "valibot";

// /** e.g `2023-10-05T14:30:00` gets converted to `14:30` */
// export function displayTimeFromDate(date: Date): TimeString24HourSchema {
// 	return v.parse(
// 		TimeString24HourSchema,
// 		date.toLocaleTimeString("en-GB", {
// 			hour: "2-digit",
// 			hour12: false,
// 			minute: "2-digit",
// 		}),
// 	);
// }

// /** e.g `12:00` gets converted to 720 */
// export function convertTimeStringToMinutes(
// 	time: TimeString24HourSchema,
// ): number {
// 	const [hours = 0, minutes = 0] = time.split(":").map(Number);

// 	return hours * 60 + minutes;
// }

// export function convertMinutesToTimeString(
// 	minutes: number,
// ): TimeString24HourSchema {
// 	const hrs = Math.floor(minutes / 60);
// 	const mins = minutes % 60;

// 	const paddedHrs = String(hrs).padStart(2, "0");
// 	const paddedMins = String(mins).padStart(2, "0");

// 	return v.parse(TimeString24HourSchema, `${paddedHrs}:${paddedMins}`);
// }
