import { describe, expect, it } from "vitest";
import app from "./index";

describe("Worker routing", () => {
  it("serves health with CORS", async () => {
    const response = await app.request("/health", {
      headers: { Origin: "https://example.com" },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(await response.json()).toMatchObject({
      status: "ok",
      service: "wallet-api",
    });
  });

  it("handles CORS preflight", async () => {
    const response = await app.request("/health", {
      method: "OPTIONS",
      headers: {
        Origin: "https://example.com",
        "Access-Control-Request-Method": "GET",
      },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("access-control-allow-methods")).toContain(
      "GET",
    );
  });

  it("returns 404 for unknown routes", async () => {
    const response = await app.request("/__route_not_found__");
    expect(response.status).toBe(404);
  });

  it.each([
    ["GET", "/balance"],
    ["GET", "/transactions"],
    ["POST", "/pay"],
    ["POST", "/transfer"],
  ])("handles %s %s", async (method, path) => {
    const response = await app.request(path, { method });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      message: expect.stringContaining("TODO:"),
    });
  });
});
