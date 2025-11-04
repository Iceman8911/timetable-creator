/** Capitalizes the first word in a string */
export function capitalizeString<TString extends string>(
	string: TString,
): Capitalize<TString> {
	//@ts-expect-error This works
	return (string[0] ?? "")?.toLocaleUpperCase() + string.slice(1);
}
