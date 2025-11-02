/** When you need to delay a callback till other synchronus operations complete.
 *
 * Only really useful for interacting with 3rd party dom libraries
 */
export function waitTillEndOfTick(callback: () => void) {
	setTimeout(callback, 1);
}
