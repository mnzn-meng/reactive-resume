// @vitest-environment happy-dom
import type { ApplicationPipeline } from "@zhiye/schema/applications/lanes";
import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createDefaultApplicationLanes } from "@zhiye/schema/applications/lanes";
import { ManageLanesSheet } from "./manage-lanes-sheet";

const api = vi.hoisted(() => ({ reorder: vi.fn(), invalidate: vi.fn() }));
vi.mock("@/libs/orpc/client", () => ({
	client: { applications: { lanes: { reorder: api.reorder } } },
	orpc: {
		applications: {
			lanes: {
				get: {
					queryOptions: () => ({
						queryKey: ["lanes"],
						queryFn: async () => ({ revision: 0, lanes: createDefaultApplicationLanes() }),
						staleTime: Infinity,
					}),
					queryKey: () => ["lanes"],
				},
			},
		},
	},
}));
vi.mock("../queries", () => ({
	applicationsListQueryOptions: () => ({ queryKey: ["applications"], queryFn: async () => [] }),
	applicationsListQueryKey: () => ["applications"],
}));
vi.mock("../use-application-actions", () => ({ useInvalidateApplications: () => api.invalidate }));
vi.mock("@zhiye/ui/components/toast", () => ({ toast: { add: vi.fn() } }));
const clients: QueryClient[] = [];
function show(children: ReactNode) {
	const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
	clients.push(client);
	client.setQueryData(["lanes"], { revision: 0, lanes: createDefaultApplicationLanes() });
	return render(
		<QueryClientProvider client={client}>
			<I18nProvider i18n={i18n}>{children}</I18nProvider>
		</QueryClientProvider>,
	);
}
beforeEach(() => {
	vi.clearAllMocks();
	i18n.loadAndActivate({ locale: "en-US", messages: {} });
});
afterEach(() => {
	cleanup();
	clients.splice(0).forEach((client) => client.clear());
});
it("keeps the same handle focused through pending saves and announces successive keyboard moves", async () => {
	let finish: (pipeline: ApplicationPipeline) => void = () => {};
	api.reorder.mockImplementation(
		() =>
			new Promise<ApplicationPipeline>((resolve) => {
				finish = resolve;
			}),
	);
	show(<ManageLanesSheet open onOpenChange={() => {}} />);
	await waitFor(() => expect(screen.getByRole("dialog")).toHaveFocus());
	const handle = screen.getByRole("button", { name: "Reorder Screening" });
	handle.focus();
	for (const [index, key] of ["ArrowUp", "ArrowUp", "ArrowDown"].entries()) {
		fireEvent.keyDown(handle, { key });
		await waitFor(() => expect(api.reorder).toHaveBeenCalledTimes(index + 1));
		expect(handle).toBeEnabled();
		expect(handle).toHaveFocus();
		fireEvent.keyDown(handle, { key });
		expect(api.reorder).toHaveBeenCalledTimes(index + 1);
		const input = api.reorder.mock.calls[index]?.[0] as { ids: string[] } | undefined;
		if (!input) throw new Error("Missing reorder request");
		const { ids } = input;
		await act(async () =>
			finish({
				revision: index + 1,
				lanes: createDefaultApplicationLanes().map((lane) => ({ ...lane, position: ids.indexOf(lane.id) })),
			}),
		);
		const position = index === 1 ? 1 : 2;
		await waitFor(() =>
			expect(screen.getByText(`Screening moved to position ${position} of 6`)).toHaveAttribute("aria-live", "polite"),
		);
		expect(screen.getAllByRole("button", { name: /^Reorder / })[position - 1]).toBe(handle);
		expect(handle).toHaveFocus();
	}
});
