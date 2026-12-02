import type { CSSProperties } from "react";
import { Trans } from "@lingui/react/macro";
import { Link, useRouterState } from "@tanstack/react-router";
import { Icon } from "@zhiye/ui/components/icon";
import { cn } from "@zhiye/utils/style";

/** A UI label: section kickers, scene numbers, small caps metadata. */
export const labelClass = "font-martian font-medium text-[13px] leading-[1.4]";

type CtaLinkProps = { size: "header" | "hero" | "closing"; className?: string };

// Build-time prerender has no route matches; live routes carry the existing root session.
const useSignedIn = () => useRouterState({ select: (state) => Boolean(state.matches.at(-1)?.context.session) });

/** The main action in the header, hero and closing: start a resume or return to your dashboard. */
export function CtaLink({ size, className }: CtaLinkProps) {
	const signedIn = useSignedIn();
	return (
		<Link
			to={signedIn ? "/dashboard" : "/auth/register"}
			className={cn(
				"inline-flex shrink-0 items-center rounded-lg bg-accent font-ui font-semibold text-on-accent transition-[background-color,transform] duration-[160ms] ease-out-strong hover:bg-accent-hover motion-safe:active:[transform:scale(.97)]",
				size === "header" &&
					"min-h-11 px-4 text-sm max-[479px]:max-w-28 max-[479px]:px-2 max-[479px]:text-center max-[479px]:text-xs max-[479px]:whitespace-normal",
				size === "hero" && "h-[54px] gap-2.5 px-6 text-base shadow-e2",
				size === "closing" && "h-14 gap-2.5 px-7 text-[17px] shadow-e2",
				className,
			)}
		>
			{signedIn ? <Trans>Go to dashboard</Trans> : <Trans>Build your resume</Trans>}
			{size !== "header" && <Icon name="arrow-right" size={20} />}
		</Link>
	);
}

export function SignInLink() {
	const signedIn = useSignedIn();
	if (signedIn) return null;
	return (
		<Link
			to="/auth/login"
			className="touch-target relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 font-ui text-sm font-medium text-ink-2 underline-offset-3 transition-colors hover:text-ink hover:underline max-[479px]:px-1 max-[479px]:text-xs"
		>
			<Trans>Sign in</Trans>
		</Link>
	);
}

const doodleSizes = {
	curve: [800, 634],
	eraser: [800, 665],
	globe: [575, 800],
	jar: [601, 800],
	magnifier: [800, 800],
	note: [800, 746],
	paperclip: [800, 717],
	pencil: [755, 800],
	plane: [800, 754],
	scissors: [800, 791],
} as const;

type DoodleProps = {
	name: keyof typeof doodleSizes;
	/** Mask wipe progress, usually derived from the section's --p. */
	wipe: string;
	className?: string;
	style?: CSSProperties;
	eager?: boolean;
	/** The width it's drawn at, for picking a file (`img` sizes). Below 900px most doodles hide; a hidden eager one says 1px. */
	sizes?: string;
};

/** A watercolour doodle. Decorative, so it's hidden from assistive tech and never takes the pointer. */
export function Doodle({
	name,
	wipe,
	className,
	style,
	eager = false,
	sizes = "(min-width: 900px) 10vw, 30vw",
}: DoodleProps) {
	const [width, height] = doodleSizes[name];
	return (
		<img
			src={`/doodles/${name}.webp`}
			srcSet={`/doodles/${name}-tiny.webp ${Math.round(width / 4)}w, /doodles/${name}-small.webp ${Math.round(width / 2)}w, /doodles/${name}.webp ${width}w`}
			sizes={sizes}
			alt=""
			aria-hidden="true"
			width={width}
			height={height}
			loading={eager ? "eager" : "lazy"}
			// Eager doodles sit on the first screen; the pencil is the largest paint on desktop.
			fetchPriority={eager ? "high" : "auto"}
			decoding="async"
			draggable={false}
			className={cn("doodle", className)}
			style={{ "--wipe": wipe, ...style } as CSSProperties}
		/>
	);
}
