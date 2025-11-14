import EllipsisIcon from "lucide-solid/icons/ellipsis";
import XIcon from "lucide-solid/icons/x";
import type { ComponentProps } from "solid-js";

export function BaseButton(props: ComponentProps<"button">) {
	return (
		<button
			{...props}
			class={`btn ${props.class || ""}`}
			type={props.type ?? "button"}
		>
			{props.children}
		</button>
	);
}

export function ErrorButton(props: {
	onClick: () => void;
	class?: string;
	title?: string;
	disabled?: boolean;
}) {
	return (
		<BaseButton
			class={`btn-error btn-circle ${props.class ?? ""}`}
			onClick={props.onClick}
			title={props.title ?? "Delete"}
			disabled={props.disabled}
			aria-label={props.title ?? "Delete"}
		>
			<XIcon class="size-4" />
		</BaseButton>
	);
}

export function OtherOptionsButton(props: {
	onClick: () => void;
	class?: string;
	title?: string;
	disabled?: boolean;
}) {
	return (
		<BaseButton
			class={`btn-circle ${props.class ?? ""}`}
			onClick={props.onClick}
			title={props.title ?? "More options"}
			disabled={props.disabled}
			aria-label={props.title ?? "More options"}
		>
			<EllipsisIcon class="size-4" />
		</BaseButton>
	);
}
