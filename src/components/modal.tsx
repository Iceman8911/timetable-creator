import { createSignal, type JSX, Show } from "solid-js";
import { Portal } from "solid-js/web";

/** So we can have multiple dialogs */
const [signalMap, setSignalMap] = createSignal(new Map<string, boolean>(), {
	equals: false,
});

function performAfterDelay(callback: () => void, delay = 300) {
	setTimeout(() => callback(), delay);
}

/** Use to open the modal.
 * **<button class="btn" onclick="my_modal_2.showModal()">open modal</button>** */
function BaseModal(prop: {
	modalId: string;
	children: JSX.Element;
	class?: string;
	/** Normally, modal's have a z-index of 999 */
	"z-index"?: number | undefined;
	title?: string;
}) {
	const signal = () => signalMap().get(prop.modalId);

	return (
		<Show when={signal()}>
			<Portal>
				<dialog
					class="modal"
					closedby="closerequest"
					id={prop.modalId}
					onClose={(_) => {
						// Give a small delay so the animation completes
						performAfterDelay(() =>
							setSignalMap((s) => s.set(prop.modalId, false)),
						);
					}}
					style={{ "z-index": prop["z-index"] ?? 999 }}
				>
					<div class={`modal-box max-h-[90vh] sm:max-h-[85vh] ${prop.class}`}>
						<form method="dialog">
							<button
								aria-label="Close Modal"
								class="btn btn-sm btn-circle btn-ghost absolute top-2 right-2"
								type="submit"
							>
								✕
							</button>

							<Show when={prop.title}>
								{(title) => (
									<>
										<h2 class="text-center">{title()} </h2> <hr class="mb-4" />
									</>
								)}
							</Show>

							<div>{prop.children}</div>
						</form>
					</div>
					<form class="modal-backdrop" method="dialog">
						<button type="submit">close</button>
					</form>
				</dialog>
			</Portal>
		</Show>
	);
}

function getDialogElementFromId(id: string): HTMLDialogElement | null {
	const dialog = document.getElementById(id);

	return dialog instanceof HTMLDialogElement ? dialog : null;
}

function getModalState(modalId: string) {
	return (
		signalMap().get(modalId) ??
		// biome-ignore lint/style/noNonNullAssertion: <Can't be null>
		setSignalMap((s) => s.set(modalId, false)).get(modalId)!
	);
}

function showModal(modalId: string) {
	// Mount the dialog's contents first
	const state = getModalState(modalId);

	if (!state) {
		setSignalMap((s) => s.set(modalId, true));

		performAfterDelay(() => getDialogElementFromId(modalId)?.show(), 10);
	}
}

function closeModal(modalId: string) {
	getDialogElementFromId(modalId)?.close();

	// Unmount the dialog's contents
	performAfterDelay(() => setSignalMap((s) => s.set(modalId, false)));
}

export { BaseModal, closeModal, showModal };
