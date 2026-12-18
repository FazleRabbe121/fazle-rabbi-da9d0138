import {
  cleanText,
  parseSourceDate,
  safeHttpsUrl,
  stripHtml,
  isPrivateOrReservedIp,
  robotsPathAllowed,
  type RawJobCandidate,
  type SourceProvider,
} from "./agent-fleet.domain";

export interface RegisteredJobSource {
  id: string;
  source_key: string;
  provider_key: SourceProvider;
  source_name: string;
  employer_name: string | null;
  source_url: string;
  board_identifier: string | null;
  region_key: string;
  country_codes: string[];
  profession_tags: string[];
  enabled: boolean;
  approved_at: string | null;
  robots_required: boolean;
  crawl_delay_seconds: number;
  source_metadata: Record<string, unknown>;
}

const MAX_BYTES = 2_000_000;
const REQUEST_TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 3;
const USER_AGENT =
  "ZENVIK-AI-ResearchBot/2.0 (+public job listing discovery; contact: owner-configured)";

function assertSafeHostname(hostname: string, provider?: SourceProvider): void {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new Error("Source host is local or reserved; request blocked.");
  }
  if (/^\d+(?:\.\d+){3}$/.test(host) || host.includes(":")) {
    if (isPrivateOrReservedIp(host))
      throw new Error("Source IP is private or reserved; request blocked.");
    throw new Error("IP-literal source URLs are not supported; use a public DNS hostname.");
  }
  if (!host.includes(".") || host === "metadata.google.internal" || host.endsWith(".intranet")) {
    throw new Error("Source hostname is not a public DNS hostname; request blocked.");
  }
  // Built-in connectors use their provider's public API host only; custom sources are owner-approved.
  const providerHosts: Partial<Record<SourceProvider, string[]>> = {
    arbeitnow: ["arbeitnow.com", "www.arbeitnow.com"],
    greenhouse: ["boards.greenhouse.io", "boards-api.greenhouse.io"],
    lever: ["jobs.lever.co", "api.lever.co", "api.eu.lever.co"],
    ashby: ["jobs.ashbyhq.com", "api.ashbyhq.com"],
  };
  const allowed = provider ? providerHosts[provider] : undefined;
  if (allowed && !allowed.includes(host)) {
    throw new Error(`The ${provider} connector is restricted to its official public API hostname.`);
  }
}

async function boundedFetch(
  urlValue: string,
  allowNotFound = false,
  maxBytes = MAX_BYTES,
): Promise<{ response: Response; finalUrl: string; text: string }> {
  let current = safeHttpsUrl(urlValue);
  if (!current) throw new Error("Only public HTTPS sources on port 443 are supported.");
  const initialHost = new URL(current).hostname.toLowerCase();
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const parsed = new URL(current);
    assertSafeHostname(parsed.hostname);
    const response = await fetch(current, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        Accept:
          "application/json, application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8, */*;q=0.2",
        "User-Agent": USER_AGENT,
      },
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location || hop === MAX_REDIRECTS)
        throw new Error("Source redirect limit reached or missing Location header.");
      const next = safeHttpsUrl(new URL(location, current).toString());
      if (!next) throw new Error("Unsafe or non-HTTPS redirect rejected.");
      if (new URL(next).hostname.toLowerCase() !== initialHost) {
        throw new Error(
          "Cross-host redirects are blocked. Configure the canonical HTTPS source hostname directly.",
        );
      }
      current = next;
      continue;
    }
    if (!response.ok && !(allowNotFound && response.status === 404))
      throw new Error(`Source returned HTTP ${response.status}.`);
    const length = Number(response.headers.get("content-length") || 0);
    if (length > maxBytes)
      throw new Error(`Source response exceeds the ${maxBytes / 1_000_000} MB safety limit.`);
    const reader = response.body?.getReader();
    if (!reader) return { response, finalUrl: current, text: "" };
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(`Source response exceeded the ${maxBytes / 1_000_000} MB safety limit.`);
      }
      chunks.push(value);
    }
    const joined = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      joined.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return {
      response,
      finalUrl: current,
      text: new TextDecoder("utf-8", { fatal: false }).decode(joined),
    };
  }
  throw new Error("Source redirect validation failed.");
}

function parseXmlValue(block: string, names: string[]): string {
  for (const name of names) {
    const regex = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, "i");
    const match = regex.exec(block);
    if (match?.[1])
      return cleanText(match[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").replace(/<[^>]+>/g, " "), 2_000)
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
  }
  return "";
}

function parseXmlLink(block: string): string {
  const atom = /<link\b[^>]*href=["']([^"']+)["'][^>]*>/i.exec(block)?.[1];
  return atom || parseXmlValue(block, ["link", "guid", "id"]);
}

export function parseXmlFeed(xml: string, sourceUrl: string): RawJobCandidate[] {
  const blocks = xml.match(/<(?:item|entry)\b[^>]*>[\s\S]*?<\/(?:item|entry)>/gi) || [];
  const candidates: RawJobCandidate[] = [];
  for (const block of blocks.slice(0, 250)) {
    const title = parseXmlValue(block, ["title"]);
    const link = parseXmlLink(block);
    const safeLink = safeHttpsUrl(link);
    if (!title || !safeLink) continue;
    const description = parseXmlValue(block, [
      "description",
      "summary",
      "content:encoded",
      "content",
    ]);
    const pubDate = parseXmlValue(block, ["pubDate", "published", "updated", "dc:date"]);
    const id = parseXmlValue(block, ["guid", "id"]) || safeLink;
    const company = parseXmlValue(block, ["company", "hiringOrganization"]);
    if (!company) continue;
    candidates.push({
      externalId: id,
      title,
      employerName: company,
      city: "",
      countryCode: null,
      countryName: null,
      locationText: "",
      descriptionText: stripHtml(description),
      jobUrl: safeLink,
      sourceUrl,
      publishedAt: parseSourceDate(pubDate),
      validThrough: null,
      employmentType: null,
      salaryText: null,
      tags: [],
      rawPayload: { rssTitle: title, rssLink: safeLink, rssPublishedAt: pubDate },
    });
  }
  return candidates;
}

function asObject(value: unknown): Record<string, any> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, any>)
    : {};
}
function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
function getString(value: unknown, max = 10_000): string {
  return cleanText(value, max);
}
function safeTagArray(value: unknown): string[] {
  if (Array.isArray(value))
    return value
      .map((v) => cleanText(v, 100))
      .filter(Boolean)
      .slice(0, 30);
  if (typeof value === "string")
    return value
      .split(/[;,|]/)
      .map((v) => cleanText(v, 100))
      .filter(Boolean)
      .slice(0, 30);
  return [];
}

const COUNTRY_HINTS: Array<[string, string, string]> = [
  ["cyprus", "CY", "Cyprus"],
  ["united kingdom", "GB", "United Kingdom"],
  ["great britain", "GB", "United Kingdom"],
  ["uk", "GB", "United Kingdom"],
  ["australia", "AU", "Australia"],
  ["new zealand", "NZ", "New Zealand"],
  ["germany", "DE", "Germany"],
  ["france", "FR", "France"],
  ["spain", "ES", "Spain"],
  ["portugal", "PT", "Portugal"],
  ["italy", "IT", "Italy"],
  ["netherlands", "NL", "Netherlands"],
  ["belgium", "BE", "Belgium"],
  ["luxembourg", "LU", "Luxembourg"],
  ["malta", "MT", "Malta"],
  ["poland", "PL", "Poland"],
  ["croatia", "HR", "Croatia"],
  ["greece", "GR", "Greece"],
  ["austria", "AT", "Austria"],
  ["switzerland", "CH", "Switzerland"],
  ["ireland", "IE", "Ireland"],
  ["denmark", "DK", "Denmark"],
  ["sweden", "SE", "Sweden"],
  ["norway", "NO", "Norway"],
  ["finland", "FI", "Finland"],
  ["iceland", "IS", "Iceland"],
  ["czech republic", "CZ", "Czechia"],
  ["czechia", "CZ", "Czechia"],
  ["slovakia", "SK", "Slovakia"],
  ["slovenia", "SI", "Slovenia"],
  ["hungary", "HU", "Hungary"],
  ["romania", "RO", "Romania"],
  ["bulgaria", "BG", "Bulgaria"],
  ["estonia", "EE", "Estonia"],
  ["latvia", "LV", "Latvia"],
  ["lithuania", "LT", "Lithuania"],
  ["serbia", "RS", "Serbia"],
  ["montenegro", "ME", "Montenegro"],
  ["albania", "AL", "Albania"],
  ["north macedonia", "MK", "North Macedonia"],
  ["bosnia and herzegovina", "BA", "Bosnia and Herzegovina"],
  ["turkey", "TR", "Türkiye"],
  ["türkiye", "TR", "Türkiye"],
];

// Greenhouse often supplies only a city. These exact, unambiguous city mappings retain its
// country evidence without asking AI to invent a location; unknown or ambiguous cities stay null.
const CITY_COUNTRY_HINTS: Record<string, [string, string]> = {
  valletta: ["MT", "Malta"],
  rotterdam: ["NL", "Netherlands"],
  amsterdam: ["NL", "Netherlands"],
  budapest: ["HU", "Hungary"],
  munich: ["DE", "Germany"],
  frankfurt: ["DE", "Germany"],
  berlin: ["DE", "Germany"],
  vienna: ["AT", "Austria"],
  paris: ["FR", "France"],
  stockholm: ["SE", "Sweden"],
  dublin: ["IE", "Ireland"],
};

function countryFromLocation(value: string): {
  code: string | null;
  name: string | null;
  city: string;
} {
  const text = cleanText(value, 500);
  const lower = text.toLowerCase();
  const match = COUNTRY_HINTS.find(([name]) =>
    new RegExp(`(^|[^a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z])`, "i").test(
      lower,
    ),
  );
  const city = text.split(/[·,|]/)[0]?.trim() || "";
  if (!match) {
    const cityMatch = CITY_COUNTRY_HINTS[city.toLowerCase()];
    return cityMatch
      ? { code: cityMatch[0], name: cityMatch[1], city }
      : { code: null, name: null, city };
  }
  return { code: match[1], name: match[2], city: city.toLowerCase() === match[0] ? "" : city };
}

function countryCodeFromValue(value: unknown): string | null {
  const text = cleanText(value, 120);
  if (/^[A-Z]{2}$/i.test(text)) return text.toUpperCase();
  const match = COUNTRY_HINTS.find(([name]) =>
    new RegExp(`(^|[^a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z])`, "i").test(
      text.toLowerCase(),
    ),
  );
  return match?.[1] || null;
}

function normalizeArbeitnow(
  row: Record<string, any>,
  source: RegisteredJobSource,
): RawJobCandidate | null {
  const jobUrl = safeHttpsUrl(row["url"]);
  if (!jobUrl) return null;
  const locationText = getString(row["location"], 300);
  const location = countryFromLocation(locationText);
  return {
    externalId: getString(row["slug"] || row["id"] || jobUrl, 300),
    title: getString(row["title"], 300),
    employerName: getString(row["company_name"], 300),
    city: location.city,
    countryCode: location.code,
    countryName: location.name,
    locationText,
    descriptionText: stripHtml(row["description"], 12_000),
    jobUrl,
    sourceUrl: source.source_url,
    publishedAt: parseSourceDate(row["created_at"]),
    validThrough: null,
    employmentType: getString(asArray(row["job_types"]).join(", "), 200) || null,
    salaryText: null,
    tags: safeTagArray(row["tags"]),
    rawPayload: row,
  };
}

function normalizeGreenhouse(
  row: Record<string, any>,
  source: RegisteredJobSource,
): RawJobCandidate | null {
  let absoluteUrl = getString(row["absolute_url"], 2_048);
  if (absoluteUrl.startsWith("http://")) {
    try {
      const parsed = new URL(absoluteUrl);
      const officialHosts = new Set([
        "boards.greenhouse.io",
        "boards.eu.greenhouse.io",
        "job-boards.greenhouse.io",
        "job-boards.eu.greenhouse.io",
      ]);
      if (officialHosts.has(parsed.hostname.toLowerCase())) {
        parsed.protocol = "https:";
        absoluteUrl = parsed.toString();
      }
    } catch {
      return null;
    }
  }
  const jobUrl = safeHttpsUrl(absoluteUrl);
  if (!jobUrl) return null;
  const offices = asArray(row["offices"]).map((x) => asObject(x));
  // Greenhouse's listing location is geographic; an office name can be only a hotel brand/property
  // name (for example "Ruby Flora Hotel & Bar") and must not replace the supplied city.
  const locationText = getString(
    asObject(row["location"])["name"] ||
      offices
        .map((x) => x["location"])
        .filter(Boolean)
        .join(" · ") ||
      offices
        .map((x) => x["name"])
        .filter(Boolean)
        .join(" · "),
    500,
  );
  const location = countryFromLocation(locationText);
  return {
    externalId: getString(row["id"] || jobUrl, 300),
    title: getString(row["title"], 300),
    employerName: source.employer_name || getString(source.source_metadata["employer_name"], 300),
    city: location.city,
    countryCode: location.code,
    countryName: location.name,
    locationText,
    descriptionText: stripHtml(row["content"], 12_000),
    jobUrl,
    sourceUrl: source.source_url,
    // Greenhouse's updated_at is not assumed to be publication date.
    publishedAt: parseSourceDate(row["first_published"] || row["first_published_at"]),
    validThrough: null,
    employmentType: null,
    salaryText: null,
    tags: [
      getString(row["departments"]?.[0]?.name, 100),
      getString(row["offices"]?.[0]?.name, 100),
    ].filter(Boolean),
    rawPayload: row,
  };
}

function normalizeLever(
  row: Record<string, any>,
  source: RegisteredJobSource,
): RawJobCandidate | null {
  const jobUrl = safeHttpsUrl(row["hostedUrl"] || row["applyUrl"]);
  if (!jobUrl) return null;
  const categories = asObject(row["categories"]);
  const locationText = getString(categories["location"] || categories["allLocations"], 500);
  const location = countryFromLocation(locationText);
  return {
    externalId: getString(row["id"] || jobUrl, 300),
    title: getString(row["text"], 300),
    employerName: source.employer_name || getString(source.source_metadata["employer_name"], 300),
    city: location.city,
    countryCode: location.code,
    countryName: location.name,
    locationText,
    descriptionText: stripHtml(
      [row["descriptionPlain"], row["description"], row["additionalPlain"], row["additional"]]
        .filter(Boolean)
        .join("\n"),
      12_000,
    ),
    jobUrl,
    sourceUrl: source.source_url,
    publishedAt: parseSourceDate(row["createdAt"]),
    validThrough: null,
    employmentType: getString(categories["commitment"], 200) || null,
    salaryText: null,
    tags: [categories["team"], categories["department"]]
      .map((v: unknown) => getString(v, 100))
      .filter(Boolean),
    rawPayload: row,
  };
}

function normalizeAshby(
  row: Record<string, any>,
  source: RegisteredJobSource,
): RawJobCandidate | null {
  if (row["isListed"] === false) return null;
  const jobUrl = safeHttpsUrl(row["jobUrl"] || row["applyUrl"]);
  if (!jobUrl) return null;
  const address = asObject(asObject(row["address"])["postalAddress"]);
  const countryName = getString(address["addressCountry"], 100) || null;
  const countryCode = countryCodeFromValue(address["addressCountry"]);
  return {
    externalId: getString(row["id"] || jobUrl, 300),
    title: getString(row["title"], 300),
    employerName: source.employer_name || getString(source.source_metadata["employer_name"], 300),
    city: getString(address["addressLocality"], 150),
    countryCode,
    countryName,
    locationText: getString(row["location"] || row["locationName"] || countryName, 500),
    descriptionText: stripHtml(
      row["descriptionPlain"] || row["descriptionHtml"] || row["description"],
      12_000,
    ),
    jobUrl,
    sourceUrl: source.source_url,
    publishedAt: parseSourceDate(row["publishedDate"] || row["publishedAt"]),
    validThrough: null,
    employmentType: getString(row["employmentType"], 200) || null,
    salaryText:
      getString(asObject(row["compensation"])["scrapeableCompensationSalarySummary"], 300) || null,
    tags: [row["department"], row["team"]].map((v: unknown) => getString(v, 100)).filter(Boolean),
    rawPayload: row,
  };
}

function parseJobPostingNodes(value: unknown): Record<string, any>[] {
  const found: Record<string, any>[] = [];
  const visit = (item: unknown) => {
    if (Array.isArray(item)) {
      item.forEach(visit);
      return;
    }
    const obj = asObject(item);
    if (Object.keys(obj).length === 0) return;
    const type = obj["@type"];
    if ((Array.isArray(type) ? type : [type]).some((t) => String(t).toLowerCase() === "jobposting"))
      found.push(obj);
    if (obj["@graph"]) visit(obj["@graph"]);
    if (obj["mainEntity"]) visit(obj["mainEntity"]);
    if (obj["itemListElement"]) visit(obj["itemListElement"]);
  };
  visit(value);
  return found;
}

export function jsonLdJobs(html: string, source: RegisteredJobSource): RawJobCandidate[] {
  const scripts =
    html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi) || [];
  const candidates: RawJobCandidate[] = [];
  for (const script of scripts.slice(0, 40)) {
    const content = script
      .replace(/^.*?>/s, "")
      .replace(/<\/script>$/i, "")
      .trim();
    try {
      const parsed = JSON.parse(content) as unknown;
      for (const row of parseJobPostingNodes(parsed)) {
        const employer = asObject(row["hiringOrganization"]);
        const locations = asArray(row["jobLocation"]).map((x) => asObject(asObject(x)["address"]));
        const address = locations[0] || {};
        const title = getString(row["title"], 300);
        const url = safeHttpsUrl(row["url"] || row["mainEntityOfPage"]?.["@id"]);
        if (!title || !url) continue;
        const validThrough = parseSourceDate(row["validThrough"]);
        candidates.push({
          externalId: getString(row["identifier"]?.value || row["identifier"] || url, 300),
          title,
          employerName: getString(employer["name"] || source.employer_name, 300),
          city: getString(address["addressLocality"], 150),
          countryCode: countryCodeFromValue(address["addressCountry"]),
          countryName: getString(address["addressCountry"], 100) || null,
          locationText: getString(
            [address["addressLocality"], address["addressRegion"], address["addressCountry"]]
              .filter(Boolean)
              .join(", "),
            500,
          ),
          descriptionText: stripHtml(row["description"], 12_000),
          jobUrl: url,
          sourceUrl: source.source_url,
          publishedAt: parseSourceDate(row["datePosted"]),
          validThrough,
          employmentType: getString(row["employmentType"], 200) || null,
          salaryText:
            getString(
              asObject(row["baseSalary"])["value"]?.value || asObject(row["baseSalary"])["value"],
              300,
            ) || null,
          tags: safeTagArray(row["qualifications"]),
          rawPayload: row,
        });
      }
    } catch {
      /* malformed JSON-LD block is ignored; no vacancy inferred from page title alone */
    }
  }
  return candidates;
}

function getArrayFromJson(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  const obj = asObject(value);
  for (const key of ["data", "jobs", "items", "results", "postings"])
    if (Array.isArray(obj[key])) return obj[key];
  return [];
}

function sourceFetchUrl(source: RegisteredJobSource): string {
  const configured = safeHttpsUrl(source.source_url);
  if (!configured) throw new Error("Source URL must be a public HTTPS URL.");
  assertSafeHostname(new URL(configured).hostname, source.provider_key);
  const board = cleanText(source.board_identifier || "", 150);
  switch (source.provider_key) {
    case "arbeitnow":
      return configured;
    case "greenhouse": {
      const token = board || new URL(configured).pathname.split("/").filter(Boolean).pop() || "";
      if (!/^[a-z0-9_-]{2,100}$/i.test(token)) throw new Error("Invalid Greenhouse board token.");
      return `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(token)}/jobs?content=true`;
    }
    case "lever": {
      const host = new URL(configured).hostname;
      const site = board || new URL(configured).pathname.split("/").filter(Boolean).pop() || "";
      if (!/^[a-z0-9_-]{2,100}$/i.test(site)) throw new Error("Invalid Lever site identifier.");
      const apiHost = host.includes("eu") ? "api.eu.lever.co" : "api.lever.co";
      return `https://${apiHost}/v0/postings/${encodeURIComponent(site)}?mode=json`;
    }
    case "ashby": {
      const boardName =
        board || new URL(configured).pathname.split("/").filter(Boolean).pop() || "";
      if (!/^[a-z0-9_-]{2,100}$/i.test(boardName)) throw new Error("Invalid Ashby job board name.");
      return `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(boardName)}?includeCompensation=true`;
    }
    case "rss":
    case "json_feed":
    case "career_page":
      return configured;
  }
}

async function robotsAllows(sourceUrl: string): Promise<boolean> {
  const origin = new URL(sourceUrl).origin;
  const robotsUrl = `${origin}/robots.txt`;
  const result = await boundedFetch(robotsUrl, true);
  if (result.response.status === 404) return true;
  return robotsPathAllowed(result.text, new URL(sourceUrl).pathname, USER_AGENT);
}

export async function collectSourceJobs(
  source: RegisteredJobSource,
): Promise<{ jobs: RawJobCandidate[]; fetchedAt: string; finalUrl: string; httpStatus: number }> {
  if (!source.enabled || !source.approved_at)
    throw new Error("Source is not approved and enabled.");
  const fetchUrl = sourceFetchUrl(source);
  if (source.robots_required && !(await robotsAllows(fetchUrl)))
    throw new Error("robots.txt disallows this source path.");
  const { response, finalUrl, text } = await boundedFetch(
    fetchUrl,
    false,
    ["arbeitnow", "greenhouse"].includes(source.provider_key) ? 4_000_000 : MAX_BYTES,
  ); // Arbeitnow (2.24 MB) and Greenhouse content feeds (observed 2.9 MB) can exceed 2 MB; other sources keep that cap.
  const fetchedAt = new Date().toISOString();
  let jobs: RawJobCandidate[] = [];
  if (source.provider_key === "rss") {
    jobs = parseXmlFeed(text, source.source_url);
  } else if (source.provider_key === "career_page") {
    jobs = jsonLdJobs(text, source);
  } else {
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Source response was not valid JSON.");
    }
    if (source.provider_key === "arbeitnow") {
      jobs = getArrayFromJson(data)
        .map((row) => normalizeArbeitnow(asObject(row), source))
        .filter((row): row is RawJobCandidate => Boolean(row));
    } else if (source.provider_key === "greenhouse") {
      jobs = getArrayFromJson(data)
        .map((row) => normalizeGreenhouse(asObject(row), source))
        .filter((row): row is RawJobCandidate => Boolean(row));
    } else if (source.provider_key === "lever") {
      jobs = getArrayFromJson(data)
        .map((row) => normalizeLever(asObject(row), source))
        .filter((row): row is RawJobCandidate => Boolean(row));
    } else if (source.provider_key === "ashby") {
      jobs = getArrayFromJson(asObject(data)["jobs"])
        .map((row) => normalizeAshby(asObject(row), source))
        .filter((row): row is RawJobCandidate => Boolean(row));
    } else if (source.provider_key === "json_feed") {
      jobs = getArrayFromJson(data)
        .map((row) => {
          const obj = asObject(row);
          const jobUrl = safeHttpsUrl(
            obj["job_url"] || obj["url"] || obj["apply_url"] || obj["applyUrl"],
          );
          if (!jobUrl) return null;
          return {
            externalId: getString(obj["id"] || obj["slug"] || jobUrl, 300),
            title: getString(obj["title"] || obj["name"], 300),
            employerName: getString(
              obj["company_name"] || obj["company"] || source.employer_name,
              300,
            ),
            city: getString(obj["city"], 150),
            countryCode: countryCodeFromValue(
              obj["country_code"] || obj["country_name"] || obj["country"],
            ),
            countryName: getString(obj["country_name"] || obj["country"], 100) || null,
            locationText: getString(obj["location"], 500),
            descriptionText: stripHtml(obj["description"] || obj["description_html"], 12_000),
            jobUrl,
            sourceUrl: source.source_url,
            publishedAt: parseSourceDate(
              obj["published_at"] || obj["date_posted"] || obj["created_at"] || obj["datePosted"],
            ),
            validThrough: parseSourceDate(obj["valid_through"] || obj["validThrough"]),
            employmentType: getString(obj["employment_type"] || obj["employmentType"], 200) || null,
            salaryText: getString(obj["salary"] || obj["salary_text"], 300) || null,
            tags: Array.isArray(obj["tags"]) ? safeTagArray(obj["tags"]) : [],
            rawPayload: obj,
          } satisfies RawJobCandidate;
        })
        .filter((row): row is RawJobCandidate => Boolean(row));
    }
  }
  const cleaned = jobs
    .filter(
      (job) =>
        job.title.length > 1 &&
        job.title.length <= 300 &&
        job.employerName.length > 1 &&
        job.employerName.length <= 300 &&
        Boolean(safeHttpsUrl(job.jobUrl)) &&
        Boolean(safeHttpsUrl(job.sourceUrl)),
    )
    .slice(0, 250);
  return { jobs: cleaned, fetchedAt, finalUrl, httpStatus: response.status };
}
