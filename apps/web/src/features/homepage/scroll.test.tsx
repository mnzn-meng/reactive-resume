// @vitest-environment happy-dom
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { useRef } from "react";
import { SCENE, sectionProgress, useLanding, useScrollScenes } from "./scroll";

describe("section progress", () => {
	it("measures a pinned scene by how far its sticky stage has travelled", () => {
		expect(sectionProgress(200, 3000, 1000, true)).toBe(0);
		expect(sectionProgress(-1000, 3000, 1000, true)).toBe(0.5);
		expect(sectionProgress(-2600, 3000, 1000, true)).toBe(1);
	});

	it("measures any other section by how much of it has come into view", () => {
		expect(sectionProgress(1000, 600, 1000, false)).toBe(0);
		expect(sectionProgress(700, 600, 1000, false)).toBe(0.5);
		expect(sectionProgress(-50, 2400, 1000, false)).toBe(1);
	});
});

describe("scroll engine", () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		useLanding.setState({ activeScene: SCENE.hero, scrolled: false });
	});

	it("warms the footer's visible artwork and reports the scrolled state", async () => {
		const decoded: (string | null)[] = [];
		vi.stubGlobal("innerHeight", 900);
		vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			const top = this.dataset.scene === String(SCENE.footer) ? 1700 : 9000;
			return { top, bottom: top + 800, height: 800, width: 0 } as DOMRect;
		});
		vi.spyOn(HTMLImageElement.prototype, "decode").mockImplementation(function (this: HTMLImageElement) {
			decoded.push(this.getAttribute("src"));
			return Promise.resolve();
		});

		function Scenes() {
			const root = useRef<HTMLDivElement>(null);
			useScrollScenes(root);
			return (
				<div ref={root}>
					<section data-scene={SCENE.hero} data-pin />
					<section data-scene={SCENE.footer}>
						<img alt="" src="/desk-light.webp" />
						<img alt="" src="/desk-dark.webp" />
					</section>
				</div>
			);
		}

		render(<Scenes />);
		await waitFor(() => expect(decoded).toEqual(["/desk-light.webp", "/desk-dark.webp"]));
		expect(useLanding.getState().scrolled).toBe(false);
	});
});
