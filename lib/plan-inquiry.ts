export const SAVED_UNITS_STORAGE_KEY = 'floor-plans:birken-lofts:saved';
export const CATALOG_URL = 'https://sitemap.pub/api/properties/birken-lofts/catalog.json';

export type ResidenceInterest =
  | 'Studio'
  | 'One bedroom'
  | 'Duplex'
  | 'Two bedroom'
  | 'Not sure yet';

export interface Residence {
  number: string;
  beds: number;
  duplex: boolean;
  visible: boolean;
}

export interface PlanInquiryDraft {
  units: Residence[];
  unitNumbers: string[];
  interest: ResidenceInterest;
  message: string;
  selectedResidences: string;
}

const byUnitNumber = (a: Residence, b: Residence) =>
  a.number.localeCompare(b.number, 'en', { numeric: true });

/**
 * Extracts untrusted unit numbers from the URL's ?units= parameter (highest priority)
 * or falls back to the sitemap.pub localStorage favorites key when ?units is absent.
 */
export function requestedUnits(url: URL, readStorage: () => string | null): string[] {
  const param = url.searchParams.get('units');
  if (param !== null) {
    return param
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
  }
  try {
    const raw = readStorage();
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is string => typeof entry === 'string')
      .map((entry) => entry.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Validates raw unit numbers against the public catalog, discarding hidden,
 * duplicate, invalid, or nonexistent values and sorting numerically.
 */
export function resolveSelectedUnits(numbers: string[], catalog: Residence[]): Residence[] {
  if (!numbers.length || !Array.isArray(catalog)) return [];
  const wanted = new Set(numbers.map((n) => n.trim()).filter(Boolean));
  const seen = new Set<string>();
  const matches: Residence[] = [];

  for (const unit of catalog) {
    if (
      !unit ||
      typeof unit.number !== 'string' ||
      !unit.visible ||
      !wanted.has(unit.number) ||
      seen.has(unit.number)
    ) {
      continue;
    }
    seen.add(unit.number);
    matches.push(unit);
  }

  return matches.sort(byUnitNumber);
}

export function residenceTypeForUnit(unit: Residence): ResidenceInterest {
  if (unit.duplex) return 'Duplex';
  if (unit.beds === 0) return 'Studio';
  if (unit.beds === 1) return 'One bedroom';
  if (unit.beds === 2) return 'Two bedroom';
  return 'Not sure yet';
}

export function formatUnitPhrase(numbers: string[]): string {
  if (numbers.length === 0) return '';
  if (numbers.length === 1) return `Unit ${numbers[0]}`;
  if (numbers.length === 2) return `Units ${numbers[0]} and ${numbers[1]}`;
  return `Units ${numbers.slice(0, -1).join(', ')} and ${numbers[numbers.length - 1]}`;
}

export function formatSelectedResidences(numbers: string[]): string {
  return numbers.map((n) => `Unit ${n}`).join(', ');
}

export function buildPlanInquiry(units: Residence[]): PlanInquiryDraft | null {
  if (!units.length) return null;
  const unitNumbers = units.map((u) => u.number);
  const kinds = new Set(units.map(residenceTypeForUnit));
  const interest: ResidenceInterest = kinds.size === 1 ? [...kinds][0] : 'Not sure yet';
  const message = `I\u2019m interested in ${formatUnitPhrase(unitNumbers)} at Birken Lofts. Could you please provide more information about pricing, availability and scheduling a tour?`;
  return {
    units,
    unitNumbers,
    interest,
    message,
    selectedResidences: formatSelectedResidences(unitNumbers),
  };
}

export function planInquiry(numbers: string[], catalog: Residence[]): PlanInquiryDraft | null {
  return buildPlanInquiry(resolveSelectedUnits(numbers, catalog));
}
