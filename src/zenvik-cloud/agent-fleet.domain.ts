/**
 * Pure domain rules for ZENVIK's Lovable-native job research engine.
 * No network, filesystem, database, browser or AI dependencies belong in this module.
 */

export type SourceProvider =
  "arbeitnow" | "greenhouse" | "lever" | "ashby" | "rss" | "json_feed" | "career_page";
export type FreshnessStatus = "fresh" | "recent" | "old" | "unknown" | "expired";
export type PublicationDateStatus = "source_verified" | "unknown";
export type JobReviewStatus = "pending_ai_review" | "reviewed" | "rejected" | "review_failed";
export type SponsorshipStatus =
  | "unknown"
  | "evidence_found"
  | "explicitly_offered"
  | "explicitly_not_offered"
  | "needs_manual_review";

export interface RawJobCandidate {
  externalId: string;
  title: string;
  employerName: string;
  city: string;
  countryCode: string | null;
  countryName: string | null;
  locationText: string;
  descriptionText: string;
  jobUrl: string;
  sourceUrl: string;
  publishedAt: string | null;
  validThrough: string | null;
  employmentType: string | null;
  salaryText: string | null;
  tags: string[];
  rawPayload: Record<string, unknown>;
}

export interface JobDecision {
  external_id: string;
  relevant: boolean;
  role_match_score: number;
  sponsorship_status: SponsorshipStatus;
  sponsorship_evidence_quotes: string[];
  reason: string;
  requires_manual_review: boolean;
}

export function cleanText(value: unknown, maxLength = 12_000): string {
  return String(value ?? "")
    .replace(/\u0000/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function stripHtml(value: unknown, maxLength = 12_000): string {
  const html = String(value ?? "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|section|article)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, n: string) =>
      String.fromCodePoint(Math.min(0x10ffff, Number(n) || 0)),
    );
  return cleanText(html, maxLength);
}

export function robotsPathAllowed(
  robotsText: string,
  pathname: string,
  userAgent = "ZENVIK-AI-ResearchBot/2.0",
): boolean {
  type Rule = { allow: boolean; path: string; specificity: number; regex: RegExp };
  const applicableRules: Rule[] = [];
  let agents: string[] = [];
  let groupRules: Array<{ allow: boolean; path: string }> = [];
  const targetAgent = userAgent.toLowerCase();
  const flushGroup = () => {
    if (agents.some((agent) => agent === "*" || targetAgent.includes(agent))) {
      for (const rule of groupRules) {
        const escaped = rule.path
          .split("*")
          .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .join(".*");
        const exact = escaped.endsWith("\\$");
        const pattern = exact ? escaped.slice(0, -2) : escaped;
        applicableRules.push({
          ...rule,
          specificity: rule.path.replace(/[\*$]/g, "").length,
          regex: new RegExp(`^${pattern}${exact ? "$" : ""}`),
        });
      }
    }
    agents = [];
    groupRules = [];
  };
  for (const raw of robotsText.split(/\r?\n/)) {
    const line = (raw.split("#")[0] ?? "").trim();
    if (!line) {
      if (groupRules.length) flushGroup();
      continue;
    }
    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (key === "user-agent") {
      if (groupRules.length) flushGroup();
      if (value) agents.push(value.toLowerCase());
      continue;
    }
    if ((key === "allow" || key === "disallow") && agents.length && value) {
      groupRules.push({ allow: key === "allow", path: value });
    }
  }
  if (agents.length || groupRules.length) flushGroup();
  const matches = applicableRules.filter((rule) => rule.regex.test(pathname));
  if (!matches.length) return true;
  const longest = Math.max(...matches.map((rule) => rule.specificity));
  return matches.some((rule) => rule.specificity === longest && rule.allow);
}

export function safeHttpsUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2_048) return null;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password)
      return null;
    if (parsed.port && parsed.port !== "443") return null;
    if (parsed.hostname.endsWith(".") || parsed.hostname.includes("%")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeUrlKey(value: string): string {
  const safe = safeHttpsUrl(value);
  if (!safe) return "";
  const url = new URL(safe);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_|fbclid$|gclid$|gh_src$)/i.test(key)) url.searchParams.delete(key);
  }
  url.hostname = url.hostname.toLowerCase();
  return url.toString().replace(/\/$/, "");
}

export function normalizeIdentityPart(value: string): string {
  return cleanText(value, 300)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function stableVacancyIdentity(
  candidate: Pick<
    RawJobCandidate,
    "externalId" | "jobUrl" | "employerName" | "title" | "sourceUrl"
  >,
): string {
  const external = normalizeIdentityPart(candidate.externalId);
  const url = normalizeUrlKey(candidate.jobUrl);
  const employer = normalizeIdentityPart(candidate.employerName);
  const title = normalizeIdentityPart(candidate.title);
  const source = normalizeUrlKey(candidate.sourceUrl);
  if (url) return url;
  if (external && source) return `${source}|${external}`;
  return `${employer}|${title}|${source}`;
}

export function parseSourceDate(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  let candidate: string | number = value;
  if (typeof value === "string") {
    const text = value.trim();
    if (!text || /^(unknown|n\/a|none|tbd)$/i.test(text)) return null;
    if (/^\d{10}$/.test(text)) candidate = Number(text) * 1_000;
    else if (/^\d{13}$/.test(text)) candidate = Number(text);
    else candidate = text;
  } else if (Number.isFinite(value) && value > 0) {
    candidate = value < 100_000_000_000 ? value * 1_000 : value;
  }
  const date = new Date(candidate);
  if (Number.isNaN(date.getTime())) return null;
  const now = Date.now();
  // Reject absurd future dates; retain the raw date as unknown rather than presenting it as fresh.
  if (date.getTime() > now + 24 * 60 * 60 * 1_000) return null;
  if (date.getTime() < Date.UTC(1990, 0, 1)) return null;
  return date.toISOString();
}

export function calculateFreshness(
  publishedAt: string | null,
  validThrough: string | null,
  now = Date.now(),
): FreshnessStatus {
  if (validThrough) {
    const expiry = Date.parse(validThrough);
    if (Number.isFinite(expiry) && expiry < now) return "expired";
  }
  if (!publishedAt) return "unknown";
  const published = Date.parse(publishedAt);
  if (!Number.isFinite(published) || published > now + 24 * 60 * 60 * 1_000) return "unknown";
  const ageDays = Math.floor((now - published) / 86_400_000);
  if (ageDays <= 7) return "fresh";
  if (ageDays <= 30) return "recent";
  return "old";
}

export function looksLikeVacancy(candidate: Partial<RawJobCandidate>): boolean {
  return Boolean(
    cleanText(candidate.title, 300) &&
    cleanText(candidate.employerName, 300) &&
    safeHttpsUrl(candidate.jobUrl) &&
    safeHttpsUrl(candidate.sourceUrl),
  );
}

export function quoteIsVerbatim(quote: string, evidenceText: string): boolean {
  const normalizedQuote = cleanText(quote, 500).toLowerCase().replace(/\s+/g, " ");
  const normalizedEvidence = cleanText(evidenceText, 20_000).toLowerCase().replace(/\s+/g, " ");
  return normalizedQuote.length >= 12 && normalizedEvidence.includes(normalizedQuote);
}

const ROLE_TERMS: Record<string, string[]> = {
  bartender: ["bartender", "barman", "bar tender", "mixologist", "bar supervisor"],
  barista: ["barista", "coffee specialist", "coffee attendant"],
  waiter: [
    "waiter",
    "waitress",
    "food and beverage attendant",
    "f&b attendant",
    "server",
    "restaurant attendant",
  ],
  chef: ["chef", "sous chef", "head chef", "pastry chef", "commis chef"],
  cook: ["cook", "kitchen assistant", "line cook", "prep cook"],
  housekeeping: ["housekeeper", "room attendant", "housekeeping", "cleaner"],
  maintenance_technician: [
    "maintenance technician",
    "hotel maintenance",
    "building maintenance",
    "facilities technician",
  ],
  electrician: ["electrician", "electrical technician", "maintenance electrician"],
  plumber: ["plumber", "plumbing technician"],
  f_and_b_supervisor: [
    "f&b supervisor",
    "food and beverage supervisor",
    "restaurant supervisor",
    "bar supervisor",
  ],
};

export function roleMatches(title: string, description: string, professionKeys: string[]): boolean {
  const haystack = `${normalizeIdentityPart(title)} ${normalizeIdentityPart(description)}`;
  if (!professionKeys.length) return true;
  return professionKeys.some((key) =>
    (ROLE_TERMS[key] || [normalizeIdentityPart(key)]).some((term) =>
      haystack.includes(normalizeIdentityPart(term)),
    ),
  );
}

export function isPrivateOrReservedIp(address: string): boolean {
  const ip = address.toLowerCase().split("%")[0] ?? "";
  // IPv4: reject unspecified, private, loopback, link-local, carrier NAT, benchmark, multicast and reserved ranges.
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (ipv4) {
    const octets = ipv4.slice(1).map(Number);
    if (octets.some((n) => n < 0 || n > 255)) return true;
    const a = octets[0] ?? -1,
      b = octets[1] ?? -1;
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && (b === 0 || b === 168)) ||
      (a === 198 && (b === 18 || b === 19)) ||
      (a === 203 && b === 0)
    );
  }
  // IPv6: only globally-routable unicast is allowed; reject mapped, ULA, link-local, multicast, loopback.
  if (ip.includes(":")) {
    if (
      ip === "::" ||
      ip === "::1" ||
      ip.startsWith("fe80:") ||
      ip.startsWith("fc") ||
      ip.startsWith("fd") ||
      ip.startsWith("ff")
    )
      return true;
    if (ip.startsWith("::ffff:")) return true;
    return !ip.startsWith("2") && !ip.startsWith("3");
  }
  return true; // Unknown address format fails closed.
}

export function safeParseGeminiJson<T>(text: string, validate: (value: unknown) => T): T {
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start < 0 || end <= start)
      throw new Error("Gemini returned invalid JSON. No AI decision was accepted.");
    parsed = JSON.parse(trimmed.slice(start, end + 1));
  }
  return validate(parsed);
}
