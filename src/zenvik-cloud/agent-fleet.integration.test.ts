import { describe, expect, it } from "vitest";
import { handleZenApi } from "./api.server";
import { conservativeSponsorshipDecision, handleZenvikAgentApi } from "./agent-fleet.server";
import { ApiError, type Context } from "./client.server";
import type { JobDecision, RawJobCandidate } from "./agent-fleet.domain";
const candidate = {
  title: "Bartender",
  employerName: "Hotel",
  jobUrl: "https://hotel.example/jobs/42",
  descriptionText: "We provide visa sponsorship for this role.",
} as RawJobCandidate;
const decision: JobDecision = {
  external_id: "42",
  relevant: true,
  role_match_score: 80,
  sponsorship_status: "explicitly_offered",
  sponsorship_evidence_quotes: ["We provide visa sponsorship for this role."],
  reason: "Listing quote",
  requires_manual_review: false,
};
describe("Fleet integration boundaries", () => {
  it("rejects anonymous access before fleet dispatch", async () => {
    const response = await handleZenApi(
      new Request("http://localhost:8080/api/public/zenvik/api/agent-fleet/status"),
    );
    expect(response.status).toBe(401);
  });
  it("rejects non-admin research before accessing the service client", async () => {
    const ctx = {
      client: { rpc: async () => ({ data: false, error: null }) },
      user: { id: "user" },
    } as unknown as Context;
    await expect(
      handleZenvikAgentApi(
        ctx,
        "/api/python-agent/discover",
        "POST",
        {},
        new URL("http://localhost:8080"),
      ),
    ).rejects.toMatchObject({ status: 403 });
  });
  it("never marks an unsent application as sent", async () => {
    await expect(
      handleZenvikAgentApi(
        {} as Context,
        "/api/jobs/apply",
        "POST",
        {},
        new URL("http://localhost:8080"),
      ),
    ).rejects.toBeInstanceOf(ApiError);
    await expect(
      handleZenvikAgentApi(
        {} as Context,
        "/api/jobs/update-state",
        "POST",
        { status: "submitted" },
        new URL("http://localhost:8080"),
      ),
    ).rejects.toMatchObject({ status: 409 });
  });
  it("cannot confirm sponsorship from an aggregator quote alone", () => {
    expect(conservativeSponsorshipDecision(decision, candidate).status).toBe("needs_manual_review");
  });
  it("requires a verbatim quote from original listing evidence", () => {
    expect(conservativeSponsorshipDecision(decision, candidate, true).status).toBe(
      "explicitly_offered",
    );
    expect(
      conservativeSponsorshipDecision(
        { ...decision, sponsorship_evidence_quotes: ["We sponsor every candidate"] },
        candidate,
        true,
      ).status,
    ).toBe("needs_manual_review");
  });
  it("keeps missing Gemini decisions unverified", () => {
    expect(conservativeSponsorshipDecision(undefined, candidate, true)).toMatchObject({
      status: "unknown",
      evidence: [],
    });
  });
});
