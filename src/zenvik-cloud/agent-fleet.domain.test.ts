import { describe, expect, it } from "vitest";
import {
  calculateFreshness,
  cleanText,
  isPrivateOrReservedIp,
  looksLikeVacancy,
  normalizeUrlKey,
  parseSourceDate,
  quoteIsVerbatim,
  robotsPathAllowed,
  roleMatches,
  safeHttpsUrl,
  safeParseGeminiJson,
  stableVacancyIdentity,
  stripHtml,
} from "./agent-fleet.domain";

const now = Date.parse("2026-12-13T00:00:00.000Z");

describe("ZENVIK evidence domain rules", () => {
  it("accepts only HTTPS URLs without credentials or non-standard ports", () => {
    expect(safeHttpsUrl("https://jobs.example.com/v/123")).toContain("jobs.example.com");
    expect(safeHttpsUrl("http://jobs.example.com/v/123")).toBeNull();
    expect(safeHttpsUrl("https://user:pass@jobs.example.com/v/123")).toBeNull();
    expect(safeHttpsUrl("https://jobs.example.com:8443/v/123")).toBeNull();
  });

  it("normalizes tracking parameters for cross-source vacancy deduplication", () => {
    expect(normalizeUrlKey("https://jobs.example.com/v/123?utm_source=a&ref=job")).toBe(
      normalizeUrlKey("https://jobs.example.com/v/123?ref=job"),
    );
    expect(
      stableVacancyIdentity({
        externalId: "x",
        jobUrl: "https://jobs.example.com/v/123?utm_campaign=x",
        employerName: "E",
        title: "Bar",
        sourceUrl: "https://feed.example.com",
      }),
    ).toBe("https://jobs.example.com/v/123");
  });

  it("keeps unknown and implausible publication dates unknown", () => {
    expect(parseSourceDate("unknown")).toBeNull();
    expect(parseSourceDate("not-a-date")).toBeNull();
    expect(parseSourceDate("2099-01-01")).toBeNull();
    expect(parseSourceDate("2026-12-12")).toContain("2026-12-12");
  });

  it("does not classify unknown or old postings as fresh", () => {
    expect(calculateFreshness(null, null, now)).toBe("unknown");
    expect(calculateFreshness("2026-12-12T00:00:00.000Z", null, now)).toBe("fresh");
    expect(calculateFreshness("2026-11-01T00:00:00.000Z", null, now)).toBe("old");
    expect(calculateFreshness("2026-12-12T00:00:00.000Z", "2026-12-01T00:00:00.000Z", now)).toBe(
      "expired",
    );
  });

  it("requires an exact listing URL, employer and title to classify a vacancy candidate", () => {
    const valid = {
      title: "Bartender",
      employerName: "Hotel Example",
      jobUrl: "https://hotel.example/jobs/42",
      sourceUrl: "https://feed.example/jobs",
    };
    expect(looksLikeVacancy(valid)).toBe(true);
    expect(looksLikeVacancy({ ...valid, employerName: "" })).toBe(false);
    expect(looksLikeVacancy({ ...valid, jobUrl: "javascript:alert(1)" })).toBe(false);
    expect(looksLikeVacancy({ ...valid, sourceUrl: "http://feed.example/jobs" })).toBe(false);
  });

  it("requires exact source quotes before sponsorship evidence is accepted", () => {
    const text = "We can provide visa sponsorship for successful international applicants.";
    expect(quoteIsVerbatim("visa sponsorship for successful international applicants", text)).toBe(
      true,
    );
    expect(quoteIsVerbatim("We can provide visa support", text)).toBe(false);
  });

  it("matches the supported role families without guessing unrelated roles", () => {
    expect(roleMatches("Mixologist", "Cocktail bar service", ["bartender"])).toBe(true);
    expect(roleMatches("Maintenance Electrician", "Hotel facilities", ["electrician"])).toBe(true);
    expect(roleMatches("Accountant", "Finance department", ["bartender"])).toBe(false);
  });

  it("rejects private, loopback and reserved IP ranges", () => {
    for (const address of [
      "127.0.0.1",
      "10.0.0.5",
      "192.168.1.1",
      "169.254.169.254",
      "172.20.0.1",
      "::1",
      "fc00::1",
      "fe80::1",
    ]) {
      expect(isPrivateOrReservedIp(address)).toBe(true);
    }
    expect(isPrivateOrReservedIp("8.8.8.8")).toBe(false);
  });

  it("strips HTML and normalizes untrusted text", () => {
    expect(stripHtml("<p>Barista</p><script>do bad</script> at Hotel")).toBe("Barista at Hotel");
    expect(cleanText("a\u0000  b")).toBe("a b");
  });

  it("applies robots rules to the ZENVIK user-agent and lets the most specific Allow rule win", () => {
    const rules =
      "User-agent: *\nDisallow: /\n\nUser-agent: ZENVIK-AI-ResearchBot\nAllow: /jobs/public\nDisallow: /jobs";
    expect(robotsPathAllowed(rules, "/private")).toBe(false);
    expect(robotsPathAllowed(rules, "/jobs/private")).toBe(false);
    expect(robotsPathAllowed(rules, "/jobs/public/42")).toBe(true);
    expect(robotsPathAllowed("User-agent: OtherBot\nDisallow: /", "/jobs")).toBe(true);
  });

  it("validates Gemini JSON rather than accepting arbitrary model output", () => {
    expect(
      safeParseGeminiJson('```json\n{"ok":true}\n```', (value) => {
        if (!value || typeof value !== "object" || (value as { ok?: unknown }).ok !== true)
          throw new Error("schema");
        return value;
      }),
    ).toEqual({ ok: true });
    expect(() => safeParseGeminiJson("not json", (value) => value)).toThrow();
  });
});
