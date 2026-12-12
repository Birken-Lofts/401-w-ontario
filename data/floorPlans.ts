export type PlanCategory = 'studio' | 'one-bed' | 'two-bed' | 'duplex';

export interface FloorPlanLayout {
  /** Representative unit number (201–215 repeat identically on floors 3 and 4). */
  layoutUnit: string;
  /** All unit numbers sharing this layout. */
  units: string[];
  category: PlanCategory;
  beds: number;
  baths: number;
  duplex: boolean;
  sqft: number;
  thumb: string;
  large: string;
}

export interface FeaturedFloorPlan {
  title: string;
  unit: string;
  sqft: number;
  body: string;
  thumb: string;
  large: string;
  alt: string;
}

const makeLayout = (
  layoutUnit: number,
  category: PlanCategory,
  beds: number,
  baths: number,
  duplex: boolean,
  sqft: number,
): FloorPlanLayout => {
  const units =
    layoutUnit >= 200
      ? [String(layoutUnit), String(layoutUnit + 100), String(layoutUnit + 200)]
      : [String(layoutUnit)];
  return {
    layoutUnit: String(layoutUnit),
    units,
    category,
    beds,
    baths,
    duplex,
    sqft,
    thumb: `/images/floor-plans/unit-${layoutUnit}.webp`,
    large: `/images/floor-plans/unit-${layoutUnit}-large.webp`,
  };
};

/**
 * All 27 unique floor plan layouts across the 57 residences at 401 W. Ontario St.
 * Square footages and unit specs are sourced from
 * reference/Floor-Plan/401-W-Ontario-Marketing-Floor-Plans-All-Units.pdf.
 */
export const FLOOR_PLAN_LAYOUTS: FloorPlanLayout[] = [
  // First floor (Units 101–112)
  makeLayout(101, 'duplex', 1, 1, true, 963),
  makeLayout(102, 'two-bed', 2, 2, false, 815),
  makeLayout(103, 'duplex', 2, 2, true, 1208),
  makeLayout(104, 'two-bed', 2, 2, false, 1018),
  makeLayout(105, 'duplex', 2, 2, true, 1288),
  makeLayout(106, 'one-bed', 1, 1, false, 610),
  makeLayout(107, 'duplex', 2, 2, true, 1305),
  makeLayout(108, 'one-bed', 1, 1, false, 564),
  makeLayout(109, 'one-bed', 1, 1, false, 564),
  makeLayout(110, 'one-bed', 1, 1, false, 739),
  makeLayout(111, 'one-bed', 1, 1, false, 614),
  makeLayout(112, 'two-bed', 2, 2, false, 1065),
  // Upper floors (Units 201–215, stacked identically on 301–315 and 401–415)
  makeLayout(201, 'one-bed', 1, 1, false, 608),
  makeLayout(202, 'two-bed', 2, 2, false, 819),
  makeLayout(203, 'one-bed', 1, 1, false, 658),
  makeLayout(204, 'two-bed', 2, 2, false, 1030),
  makeLayout(205, 'one-bed', 1, 1, false, 643),
  makeLayout(206, 'one-bed', 1, 1, false, 603),
  makeLayout(207, 'one-bed', 1, 1, false, 598),
  makeLayout(208, 'one-bed', 1, 1, false, 576),
  makeLayout(209, 'one-bed', 1, 1, false, 580),
  makeLayout(210, 'one-bed', 1, 1, false, 604),
  makeLayout(211, 'one-bed', 1, 1, false, 636),
  makeLayout(212, 'one-bed', 1, 1, false, 612),
  makeLayout(213, 'one-bed', 1, 1, false, 658),
  makeLayout(214, 'studio', 0, 1, false, 465),
  makeLayout(215, 'one-bed', 1, 1, false, 612),
];

export interface UnitFloorPlan {
  unit: string;
  floor: number;
  layoutUnit: string;
  category: PlanCategory;
  beds: number;
  baths: number;
  duplex: boolean;
  sqft: number;
  thumb: string;
  large: string;
}

/** Complete catalog of all 57 residences (Units 101–112, 201–215, 301–315, 401–415). */
export const ALL_UNITS: UnitFloorPlan[] = FLOOR_PLAN_LAYOUTS.flatMap((layout) =>
  layout.units.map((unit) => ({
    unit,
    floor: Number(unit[0]),
    layoutUnit: layout.layoutUnit,
    category: layout.category,
    beds: layout.beds,
    baths: layout.baths,
    duplex: layout.duplex,
    sqft: layout.sqft,
    thumb: layout.thumb,
    large: layout.large,
  })),
).sort((a, b) => Number(a.unit) - Number(b.unit));

const byLayout = new Map(FLOOR_PLAN_LAYOUTS.map((l) => [l.layoutUnit, l]));

const feature = (
  layoutUnit: string,
  title: string,
  body: string,
): FeaturedFloorPlan => {
  const layout = byLayout.get(layoutUnit);
  if (!layout) throw new Error(`Unknown floor plan layout: ${layoutUnit}`);
  return {
    title,
    unit: `Unit ${layout.layoutUnit}`,
    sqft: layout.sqft,
    body,
    thumb: layout.thumb,
    large: layout.large,
    alt: `Floor plan — ${title}, Unit ${layout.layoutUnit} (${layout.sqft.toLocaleString()} sq ft)`,
  };
};

/** 6 featured plans on the home page: 1 studio, 2 one-beds, 1 duplex, 2 two-beds. */
export const FEATURED_FLOOR_PLANS: FeaturedFloorPlan[] = [
  feature('214', 'Studio', '465 sq ft · 1 bath · sleeping cove · in-unit laundry'),
  feature('201', 'One bedroom', '608 sq ft · 1 bath · corner exposures · kitchen island'),
  feature('110', 'One bedroom + den', '739 sq ft · 1 bath · dedicated den · kitchen island'),
  feature('107', 'Two-bedroom duplex', '1,305 sq ft · 2 bath · two levels · den/study · two walk-in closets'),
  feature('202', 'Two bedroom', '819 sq ft · 2 bath · corner exposures · split bedrooms'),
  feature('112', 'Two bedroom', '1,065 sq ft · 2 bath · split bedrooms · walk-in closet'),
];
