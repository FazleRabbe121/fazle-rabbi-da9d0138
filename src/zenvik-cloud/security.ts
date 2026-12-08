import { z } from 'zod';
export const apiBody = z.record(z.unknown());
export const safeId = z.string().min(1).max(200).regex(/^[A-Za-z0-9_.:-]+$/);
export function conversationId(value: unknown): string { return safeId.parse(value === '' || value == null ? crypto.randomUUID() : value); }
export function isAllowedOrigin(origin: string, requestOrigin: string, extras = '') {
 return origin === requestOrigin || origin === 'https://fazle-rabbi.lovable.app' || origin === 'https://appassets.androidplatform.net' || origin === 'capacitor://localhost' || origin === 'https://localhost' || extras.split(',').map(x => x.trim()).filter(Boolean).includes(origin);
}
export function withoutCredentials(value: unknown): unknown {
 if (Array.isArray(value)) return value.map(withoutCredentials);
 if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([k]) => !/(password|secret|access.?token|refresh.?token|api.?key|session.?token)/i.test(k)).map(([k,v]) => [k, withoutCredentials(v)]));
 return value;
}
export const jobQuery = z.object({ market: z.enum(['cyprus','europe','sponsorship']).default('europe'), roles: z.array(z.string().min(1).max(100)).max(10).optional(), locations: z.array(z.string().min(1).max(100)).max(10).optional() });

// Fixed field lists for saved settings: anything else in a request is dropped, never stored.
const label = z.string().max(200);
const labels = z.array(label).max(60);
export const jobPreferences = z.object({ preferredCountries:labels, countries:labels, preferredCities:labels, jobCategories:labels, professions:labels, employmentTypes:labels, sponsorshipRequired:z.boolean(), relocationSupport:z.boolean() }).partial();
export const onboarding = z.object({ displayName:label, headline:z.string().max(300), phone:z.string().max(40), nationality:label, currentCountry:label, gmailSkipped:z.boolean(), completed:z.boolean(), preferences:jobPreferences }).partial();
const text = (max:number) => z.string().max(max);
export const savedJob = z.object({ id:safeId, title:text(300), company:text(300), country:label, city:label, location:text(300), salary:label, salaryMin:z.number().finite(), salaryMax:z.number().finite(), currency:z.string().max(10), jobType:label, workplaceType:label, datePosted:label, applicationDeadline:label, experienceRequired:text(500), requiredExperienceYears:z.number().finite(), visaSponsorshipStatus:label, sponsorshipVerificationLevel:label, sponsorshipEvidence:z.union([text(2000),z.array(text(2000)).max(20)]), sponsorshipReason:text(2000), workPermitSupport:z.boolean(), employerSponsored:z.boolean(), relocationSupport:z.boolean(), accommodationProvided:z.boolean(), mealsProvided:z.boolean(), immediateHiring:z.boolean(), matchScore:z.number().finite(), matchedReasons:z.array(text(500)).max(30), potentialIssues:z.array(text(500)).max(30), source:label, sourceId:label, sourceUrl:text(2000), applicationUrl:text(2000), recipientEmail:z.string().max(254), description:text(20000), industry:label, jobCategory:label, skillsRequired:labels, languageRequirements:labels, educationLevel:label, verificationStatus:label, createdAt:label, savedAt:label, notes:text(5000) }).partial();
