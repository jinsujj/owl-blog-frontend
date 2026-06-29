import { describe, it, expect } from "vitest";
import { isDraftNewerThanServer } from "./draftUtils";

describe("isDraftNewerThanServer", () => {
  const server = "2026-06-29T09:00:00.000Z";
  const serverMs = Date.parse(server);

  it("restores when the draft is newer than the server content", () => {
    expect(isDraftNewerThanServer(serverMs + 1000, server)).toBe(true);
  });

  it("ignores a draft older than the server content (prevents overwrite/data loss)", () => {
    expect(isDraftNewerThanServer(serverMs - 1000, server)).toBe(false);
  });

  it("ignores a draft with the exact same timestamp as the server", () => {
    expect(isDraftNewerThanServer(serverMs, server)).toBe(false);
  });

  it("falls back to createdAt when updatedAt is missing", () => {
    expect(isDraftNewerThanServer(serverMs - 1000, null, server)).toBe(false);
    expect(isDraftNewerThanServer(serverMs + 1000, "", server)).toBe(true);
  });

  it("restores when there is no server baseline at all", () => {
    expect(isDraftNewerThanServer(1, null, null)).toBe(true);
    expect(isDraftNewerThanServer(1, "", "")).toBe(true);
  });

  it("restores when the server timestamp is unparseable", () => {
    expect(isDraftNewerThanServer(1, "not-a-date")).toBe(true);
  });
});
