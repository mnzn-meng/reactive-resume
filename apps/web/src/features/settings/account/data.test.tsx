// @vitest-environment happy-dom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vite-plus/test";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const remove = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/libs/orpc/client", () => ({
	client: { auth: { deleteAccount: remove } },
}));

i18n.loadAndActivate({ locale: "en", messages: {} });
const { DataSection } = await import("./data");

beforeEach(() => {
	vi.clearAllMocks();
});

function renderData(openDeletion = false) {
	return render(
		<I18nProvider i18n={i18n}>
			<QueryClientProvider client={new QueryClient()}>
				<DataSection openDeletion={openDeletion} />
			</QueryClientProvider>
		</I18nProvider>,
	);
}

it("keeps account deletion without an account-wide export", () => {
	renderData();

	expect(screen.getByRole("button", { name: /^Delete account/ })).toBeVisible();
	expect(screen.queryByText("Export everything")).toBeNull();
	expect(screen.queryByRole("button", { name: "Download" })).toBeNull();
});

it("opens the deletion deep link at confirmation, never deletes on navigation, and allows cancellation", async () => {
	renderData(true);
	const confirm = await screen.findByRole("button", { name: /^Delete account$/ });
	expect(screen.getByRole("alertdialog")).toBeVisible();
	expect(confirm).toBeDisabled();
	fireEvent.change(screen.getByRole("textbox"), { target: { value: "delete" } });
	expect(confirm).toBeEnabled();
	expect(remove).not.toHaveBeenCalled();
	fireEvent.click(screen.getByRole("button", { name: "Keep account" }));
	await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
	expect(remove).not.toHaveBeenCalled();
});
