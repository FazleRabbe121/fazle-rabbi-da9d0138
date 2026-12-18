import { afterEach, describe, expect, it, vi } from "vitest";
import {
  collectSourceJobs,
  jsonLdJobs,
  parseXmlFeed,
  type RegisteredJobSource,
} from "./agent-fleet-sources.server";

const source: RegisteredJobSource = {
  id: "00000000-0000-4000-8000-000000000001",
  source_key: "career:hotel-example",
  provider_key: "career_page",
  source_name: "Hotel Example Careers",
  employer_name: "Hotel Example",
  source_url: "https://careers.hotel-example.com/jobs",
  board_identifier: null,
  region_key: "cyprus",
  country_codes: ["CY"],
  profession_tags: ["bartender"],
  enabled: true,
  approved_at: "2026-12-01T00:00:00.000Z",
  robots_required: true,
  crawl_delay_seconds: 3600,
  source_metadata: {},
};

describe("ZENVIK public source parsers", () => {
  it("accepts only RSS/Atom entries with an exact title, company and HTTPS listing URL", () => {
    const xml = `<?xml version="1.0"?><rss><channel>
      <item><title>Bartender</title><link>https://hotel.example/jobs/42</link><company>Hotel Example</company><pubDate>Sat, 12 Dec 2026 10:00:00 GMT</pubDate><description><![CDATA[Visa sponsorship may be considered.]]></description></item>
      <item><title>Company careers page</title><link>https://hotel.example/careers</link><description>No employer name supplied.</description></item>
      <item><title>Unsafe vacancy</title><link>javascript:alert(1)</link><company>Unsafe Ltd</company></item>
    </channel></rss>`;
    const jobs = parseXmlFeed(xml, "https://feed.example/jobs.xml");
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.title).toBe("Bartender");
    expect(jobs[0]?.employerName).toBe("Hotel Example");
    expect(jobs[0]?.jobUrl).toBe("https://hotel.example/jobs/42");
    expect(jobs[0]?.publishedAt).toContain("2026-12-12");
  });

  it("extracts exact JobPosting JSON-LD URLs and country codes without inventing fields", () => {
    const html = `<html><script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: "Bartender",
      url: "https://hotel.example/jobs/42",
      datePosted: "2026-12-12",
      description: "Prepare beverages and serve hotel guests.",
      hiringOrganization: { "@type": "Organization", name: "Hotel Example" },
      jobLocation: [{ address: { addressLocality: "Limassol", addressCountry: "Cyprus" } }],
    })}</script></html>`;
    const jobs = jsonLdJobs(html, source);
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.title).toBe("Bartender");
    expect(jobs[0]?.countryCode).toBe("CY");
    expect(jobs[0]?.countryName).toBe("Cyprus");
    expect(jobs[0]?.jobUrl).toBe("https://hotel.example/jobs/42");
  });

  it("does not turn a career landing page into a vacancy without JobPosting structured data", () => {
    expect(jsonLdJobs("<html><title>Join our team</title></html>", source)).toHaveLength(0);
  });
});

describe("bounded live-source contract", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("accepts the configured Arbeitnow 300-listing page above 2 MB, still bounded to 4 MB", async () => {
    const body = JSON.stringify({ data: [], padding: " ".repeat(2_240_000) });
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("User-agent: *\nAllow: /"))
        .mockResolvedValueOnce(new Response(body)),
    );
    const result = await collectSourceJobs({
      ...source,
      provider_key: "arbeitnow",
      source_url: "https://www.arbeitnow.com/api/job-board-api",
    });
    expect(result.httpStatus).toBe(200);
    expect(result.jobs).toEqual([]);
  });
  it("accepts bounded Greenhouse content and upgrades only its official HTTP listing URLs", async () => {
    const body = JSON.stringify({
      jobs: [
        {
          id: 4981458101,
          title: "Bartender (m/f/d) - New Opening",
          absolute_url: "http://job-boards.eu.greenhouse.io/rubyhotels/jobs/4981458101",
          location: { name: "Valletta" },
          offices: [{ name: "Ruby Flora Hotel & Bar", location: null }],
          content: "Prepare drinks. " + "x".repeat(2_050_000),
        },
        {
          id: 42,
          title: "Bartender",
          absolute_url: "http://jobs.example.com/bartender",
          location: { name: "Valletta" },
          content: "Prepare drinks.",
        },
      ],
    });
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("User-agent: *\nAllow: /"))
        .mockResolvedValueOnce(new Response(body)),
    );
    const result = await collectSourceJobs({
      ...source,
      provider_key: "greenhouse",
      employer_name: "Ruby Hotels",
      source_url: "https://boards-api.greenhouse.io/v1/boards/rubyhotels/jobs?content=true",
      board_identifier: "rubyhotels",
    });
    expect(result.jobs).toHaveLength(1);
    expect(result.jobs[0]?.jobUrl).toBe(
      "https://job-boards.eu.greenhouse.io/rubyhotels/jobs/4981458101",
    );
    expect(result.jobs[0]?.countryCode).toBe("MT");
    expect(result.jobs[0]?.city).toBe("Valletta");
  });
  it("rejects an oversized custom feed rather than reading it without a bound", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("User-agent: *\nAllow: /"))
        .mockResolvedValueOnce(new Response("{}", { headers: { "content-length": "4000001" } })),
    );
    await expect(collectSourceJobs({ ...source, provider_key: "json_feed" })).rejects.toThrow(
      "safety limit",
    );
  });
});
