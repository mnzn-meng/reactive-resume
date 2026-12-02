import type { RefObject } from "react";
import { useEffect } from "react";
import { create } from "zustand";

/** The two remaining sections the scroll engine still measures, in page order. */
export const SCENE = {
	hero: 0,
	footer: 1,
} as const;

type LandingState = {
	activeScene: number;
	reducedMotion: boolean;
	scrolled: boolean;
};

export const useLanding = create<LandingState>()(() => ({
	activeScene: SCENE.hero,
	reducedMotion: false,
	scrolled: false,
}));

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * A section's progress through the viewport, from 0 to 1. A pinned scene counts how far its sticky stage has
 * travelled; any other section counts how much of it has come into view.
 */
export function sectionProgress(top: number, height: number, viewportHeight: number, pinned: boolean) {
	if (pinned) return clamp01(-top / Math.max(1, height - viewportHeight));
	return clamp01((viewportHeight - top) / Math.max(1, Math.min(height, viewportHeight)));
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Decodes a scene's images while it's still a screen or two away, so its first frame isn't the one that pays. */
function warmScenes(sections: HTMLElement[], nearby: Set<number>, decoded: WeakSet<HTMLImageElement>) {
	for (const section of sections) {
		const near = nearby.has(Number(section.dataset.scene));
		if (section.dataset.pin !== undefined && near !== (section.dataset.warm !== undefined))
			section.toggleAttribute("data-warm", near);
		if (!near) continue;
		for (const image of section.querySelectorAll("img")) {
			if (decoded.has(image)) continue;
			// Only the drawing for the current theme: the other one is display: none.
			if (typeof image.checkVisibility === "function" && !image.checkVisibility()) continue;
			decoded.add(image);
			image.loading = "eager";
			void image.decode().catch(() => undefined);
		}
	}
}

/**
 * The scroll engine: one rAF-throttled listener writes --p on the hero, paints the footer desk in as it rises, and
 * publishes the coarse state the header and hero need. The pointer moves the dark-mode lamp and the hero's parallax.
 */
export function useScrollScenes(root: RefObject<HTMLElement | null>) {
	useEffect(() => {
		const container = root.current;
		if (!container) return;

		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const sections = [...container.querySelectorAll<HTMLElement>("[data-scene]")];
		const sectionAt = (index: number) => sections.find((section) => section.dataset.scene === String(index));
		const writtenProgress = new WeakMap<HTMLElement, string>();
		const decodedImages = new WeakSet<HTMLImageElement>();
		let frame = 0;

		const measure = () => {
			frame = 0;
			const viewportHeight = window.innerHeight;
			const reduced = reducedMotion.matches;
			const nearby = new Set<number>();
			let activeScene: number = SCENE.hero;

			for (const section of sections) {
				const rect = section.getBoundingClientRect();
				if (rect.top < viewportHeight * 2 && rect.bottom > -viewportHeight) nearby.add(Number(section.dataset.scene));
				const pinned = section.dataset.pin !== undefined;
				const value = (reduced ? 1 : sectionProgress(rect.top, rect.height, viewportHeight, pinned)).toFixed(4);
				if (writtenProgress.get(section) !== value) {
					section.style.setProperty("--p", value);
					writtenProgress.set(section, value);
				}
				if (rect.top <= viewportHeight / 2 && rect.bottom > viewportHeight / 2)
					activeScene = Number(section.dataset.scene);
			}

			warmScenes(sections, nearby, decodedImages);

			const desk = nearby.has(SCENE.footer)
				? sectionAt(SCENE.footer)?.querySelector<HTMLElement>(".footer-desk")
				: null;
			if (desk) {
				const rect = desk.getBoundingClientRect();
				// The desk ends the page, so its bottom meets the screen's bottom exactly when scrolling ends.
				const value = reduced ? "1" : clamp01((viewportHeight - rect.top) / Math.max(1, rect.height)).toFixed(3);
				if (desk.style.getPropertyValue("--dp") !== value) desk.style.setProperty("--dp", value);
			}

			const state = useLanding.getState();
			const next = { activeScene, reducedMotion: reduced, scrolled: window.scrollY > 8 };
			if (
				next.activeScene !== state.activeScene ||
				next.reducedMotion !== state.reducedMotion ||
				next.scrolled !== state.scrolled
			)
				useLanding.setState(next);
		};

		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};

		let pointerFrame = 0;
		let pointer = { x: 0, y: 0 };
		const onPointerMove = (event: PointerEvent) => {
			if (event.pointerType !== "mouse") return;
			pointer = { x: event.clientX, y: event.clientY };
			if (pointerFrame) return;
			pointerFrame = requestAnimationFrame(() => {
				pointerFrame = 0;
				if (reducedMotion.matches) return;
				const lamp = container.querySelector<HTMLElement>("[data-lamp]");
				lamp?.style.setProperty("--lx", `${pointer.x}px`);
				lamp?.style.setProperty("--ly", `${pointer.y}px`);
				const hero = sectionAt(SCENE.hero);
				if (hero && useLanding.getState().activeScene === SCENE.hero) {
					hero.style.setProperty("--mx", ((pointer.x / window.innerWidth) * 2 - 1).toFixed(3));
					hero.style.setProperty("--my", ((pointer.y / window.innerHeight) * 2 - 1).toFixed(3));
				}
			});
		};

		measure();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		window.addEventListener("pointermove", onPointerMove, { passive: true });
		reducedMotion.addEventListener("change", schedule);

		return () => {
			cancelAnimationFrame(frame);
			cancelAnimationFrame(pointerFrame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			window.removeEventListener("pointermove", onPointerMove);
			reducedMotion.removeEventListener("change", schedule);
		};
	}, [root]);
}
