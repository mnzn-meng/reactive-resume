import { describe, expect, it } from "vite-plus/test";
import { deploymentEnvironment } from "./deployment";

describe("deployment environment", () => {
	it("preserves local defaults and explicit settings", () => {
		expect(
			deploymentEnvironment({ APP_URL: "https://resume.example", DATABASE_URL: "postgresql://db/app" }),
		).toMatchObject({
			APP_URL: "https://resume.example",
			DATABASE_URL: "postgresql://db/app",
			STORAGE_BACKEND: "local",
			DEPLOYMENT_NAMESPACE: "default",
		});
		expect(
			deploymentEnvironment({ S3_ACCESS_KEY_ID: "id", S3_SECRET_ACCESS_KEY: "secret", S3_BUCKET: "bucket" })
				.STORAGE_BACKEND,
		).toBe("s3");
	});
	it("maps Cloudflare bindings without overriding explicit settings", () => {
		const input = { CLOUDFLARE: "1", STORAGE_BACKEND: "r2" };
		expect(deploymentEnvironment(input)).toMatchObject({
			DATABASE_URL: "postgresql://hyperdrive",
			STORAGE_BACKEND: "r2",
			DEPLOYMENT_NAMESPACE: "default",
		});
		expect(
			deploymentEnvironment({
				...input,
				DATABASE_URL: "postgresql://db/app",
				DEPLOYMENT_NAMESPACE: "tenant-1",
			}),
		).toMatchObject({ DATABASE_URL: "postgresql://db/app", DEPLOYMENT_NAMESPACE: "tenant-1" });
	});
});
