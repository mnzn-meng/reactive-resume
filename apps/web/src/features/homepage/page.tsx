import { t } from "@lingui/core/macro";
import { useRef } from "react";
import { LandingBackground } from "./background";
import { LandingFooter } from "./footer";
import { LandingHeader, ThemeCord } from "./header";
import { Hero } from "./hero";
import { useScrollScenes } from "./scroll";
import { Closing } from "./sections";

/**
 * The public landing page: the hero assembles a resume page, then the closing call to action invites the visitor to
 * make their own. The server prerenders it (prerender.tsx), so every word is in the first response.
 */
export function Homepage() {
	const root = useRef<HTMLDivElement>(null);
	useScrollScenes(root);

	return (
		<div ref={root} className="landing relative isolate overflow-x-clip bg-bg font-ui text-ink">
			<LandingBackground />
			<a
				href="#main"
				className="fixed start-4 top-2.5 z-100 -translate-y-[160%] rounded-md bg-ink px-3.5 py-2.5 font-ui text-sm font-semibold text-bg transition-transform focus:translate-y-0"
			>
				{t`Skip to content`}
			</a>
			<LandingHeader />
			<ThemeCord />
			<main id="main">
				<Hero />
				<Closing />
			</main>
			<LandingFooter />
		</div>
	);
}
