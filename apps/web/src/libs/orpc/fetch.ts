import type { DeferredFetch } from "@zhiye/utils/deferred-request";
import { getAccountId } from "@/libs/auth/account-scope";

/** Send RPC calls with the client's timezone and account scope attached. */
export async function rpcFetch(
	input: RequestInfo | URL,
	init?: RequestInit,
	options?: { context: { defer?: DeferredFetch; aiDestination?: string } },
): Promise<Response> {
	const defer = options?.context.defer;
	const request = new Request(input, { ...init, credentials: "include" });
	request.headers.set("x-client-timezone", Intl.DateTimeFormat().resolvedOptions().timeZone);
	// A call-bound account (captured when the procedure was invoked) wins; a direct fetch gets the live scope.
	if (!request.headers.has("x-account-id")) {
		const accountId = getAccountId();
		if (accountId) request.headers.set("x-account-id", accountId);
	}
	if (request.method !== "POST") return fetch(request);
	// Buffer as bytes: a teed stream needs duplex mode, and a Blob body is not visible to DevTools/CDP.
	const body = await request.arrayBuffer();
	const sendDirect = () => {
		if (defer && request.headers.get("x-account-id") !== getAccountId()) throw new DOMException("", "AbortError");
		return fetch(request.url, {
			method: "POST",
			headers: request.headers,
			body,
			// Cancel must disconnect AI work; ordinary small writes still survive leaving the page.
			keepalive: !options?.context.aiDestination && body.byteLength <= 60 * 1024,
			credentials: "include",
			signal: request.signal,
		});
	};
	if (defer) {
		if (body.byteLength > 60 * 1024) throw new Error("Request exceeds the Undo dispatch limit");
		return defer(sendDirect);
	}
	return sendDirect();
}
