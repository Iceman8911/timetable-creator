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

export function ErrorButton(props: { onClick: () => void; class?: string }) {
	return (
		<BaseButton
			class={`btn-error btn-circle ${props.class ?? ""}`}
			onClick={props.onClick}
		>
			<XIcon />
		</BaseButton>
	);
}

export function OtherOptionsButton(props: {
	onClick: () => void;
	class?: string;
}) {
	return (
		<BaseButton
			class={`btn-circle ${props.class ?? ""}`}
			onClick={props.onClick}
		>
			<EllipsisIcon />
		</BaseButton>
	);
}
