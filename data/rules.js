// Veteran Founder Stack — rules, rates, and static content.
// Every number carries its source and a refresh date. Refresh calendar:
//   Oct 1  : SBA 7(a) fee notice (SBA_FEES), VR&E subsistence (VRE_FULLTIME), FY spend snapshot
//   Dec 1  : VA comp rates (COMP_RATES) after the COLA
//   Each June: SBA scorecard (GOVWIDE) after the release

export const DATA_STAMP = 'September 23, 2026';
export const FY = 2025; // last complete federal fiscal year in the spend snapshot

/* ─── VA disability compensation, monthly, effective 12/1/2026 (3.6% COLA) ──
   Same table as tbv-tools/100-pt/data/benefits-data.js. Source: va.gov/disability/compensation-rates/veteran-rates/ */
export const COMP_RATES = {
  0:   { veteran: 0,       withSpouse: 0,       with1Child: 0,       withSpouseAnd1Child: 0,       addlChild: 0 },
  10:  { veteran: 186.92,  withSpouse: 186.92,  with1Child: 186.92,  withSpouseAnd1Child: 186.92,  addlChild: 0 },
  20:  { veteran: 369.50,  withSpouse: 369.50,  with1Child: 369.50,  withSpouseAnd1Child: 369.50,  addlChild: 0 },
  30:  { veteran: 572.36,  withSpouse: 640.36,  with1Child: 617.36,  withSpouseAnd1Child: 690.36,  addlChild: 33 },
  40:  { veteran: 824.49,  withSpouse: 915.49,  with1Child: 884.49,  withSpouseAnd1Child: 981.49,  addlChild: 45 },
  50:  { veteran: 1173.68, withSpouse: 1286.68, with1Child: 1249.68, withSpouseAnd1Child: 1370.68, addlChild: 56 },
  60:  { veteran: 1486.68, withSpouse: 1622.68, with1Child: 1577.68, withSpouseAnd1Child: 1722.68, addlChild: 67 },
  70:  { veteran: 1873.55, withSpouse: 2032.55, with1Child: 1979.55, withSpouseAnd1Child: 2148.55, addlChild: 79 },
  80:  { veteran: 2177.83, withSpouse: 2359.83, with1Child: 2298.83, withSpouseAnd1Child: 2492.83, addlChild: 90 },
  90:  { veteran: 2447.34, withSpouse: 2651.34, with1Child: 2583.34, withSpouseAnd1Child: 2801.34, addlChild: 101 },
  100: { veteran: 4080.37, withSpouse: 4307.87, with1Child: 4232.51, withSpouseAnd1Child: 4474.47, addlChild: 113.04 },
};
export function monthlyComp(rating, spouse, children) {
  const r = COMP_RATES[rating]; if (!r) return 0;
  const kids = Math.max(0, children | 0);
  let base;
  if (spouse && kids > 0) base = r.withSpouseAnd1Child;
  else if (spouse) base = r.withSpouse;
  else if (kids > 0) base = r.with1Child;
  else base = r.veteran;
  if (kids > 1) base += r.addlChild * (kids - 1);
  return Math.round(base * 100) / 100;
}

/* ─── Employer health insurance a founder never has to buy ─────────────────
   KFF 2025 Employer Health Benefits Survey, average WORKER contribution:
   $1,440/yr single, $6,850/yr family. Same figures as transition-health and va-healthcare. */
export const HEALTH_AVOIDED = { single: 1440, family: 6850, source: 'KFF 2025 Employer Health Benefits Survey (worker share of premiums)' };

/* ─── VR&E subsistence allowance, FY2027, full-time, by dependents ──────────
   Effective 10/1/2026 (3% CPI). Source: benefits.va.gov/vocrehab/vrerates27.asp (updated 9/30/26) */
export const VRE_FULLTIME = { 0: 837.23, 1: 1038.49, 2: 1223.79, addl: 89.18 };
export function vreMonthly(deps) { const d = Math.max(0, deps | 0); return d <= 2 ? VRE_FULLTIME[d] : VRE_FULLTIME[2] + VRE_FULLTIME.addl * (d - 2); }
// Eligibility window: no time limit for discharges on/after 1/1/2013 (Isakson-Roe, P.L. 116-315 § 1025(a)).
// Pre-2013 discharges: 12 years from the LATER of separation or first rating notice (38 CFR 21.41).
export const VRE_NO_LIMIT_DISCHARGE_YEAR = 2013;
export const VRE_WINDOW_YEARS = 12;

/* ─── SBA 7(a) upfront guaranty fees, FY2027 (10/1/2026 to 9/30/2027) ───────
   SBA Information Notice 5000-881797 (issued 9/3/2026). Same schedule as FY2026 (Notice 5000-872051):
   2% to $150K, 3% to $700K, 3.5% above (3.75% on the guaranteed portion over $1M), 0.55% annual service fee.
   FY2027 also sets 0% upfront on loans of $700K or less to manufacturers (NAICS 31-33), specified food
   supply-chain codes, and rural businesses; not modeled here (veteran-specific tool).
   Rates apply to the GUARANTEED portion. Express guaranty is 50%; standard 7(a) guaranty is 85% up to $150K, 75% above.
   Veterans: 0% on SBA Express (statutory, Small Business Act §7(a)(31)(G)) for businesses owned and controlled by
   veterans, active-duty members in TAP, reservists, Guard, and their spouses (and surviving spouses of members who died
   in service or of a service-connected disability). Veterans Advantage reductions on non-Express 7(a) are NOT in the
   FY2027 notice as verified 10/7/26; the field below is 0 until a notice says otherwise. */
export const SBA_FEES = {
  fy: 2027, notice: '5000-881797',
  noticeUrl: 'https://www.sba.gov/document/information-notice-5000-881797-fy-2027-7a-program-fees',
  expressMax: 500000, expressGuaranty: 0.50,
  standardGuaranty: (loan) => loan <= 150000 ? 0.85 : 0.75,
  standardMax: 5000000,
  // Upfront fee rate on the guaranteed portion, by TOTAL loan size (standard schedule; Express uses the same tiers)
  rate: (loan) => loan <= 150000 ? 0.02 : loan <= 700000 ? 0.03 : 0.035,
  aboveMillionRate: 0.0375, // on the guaranteed portion above $1M
  veteranExpressRate: 0,
  veteransReductionPct: 0, // non-Express 7(a): verify each Oct 1
};
export function sbaFee(loan, type) {
  const L = Math.max(0, +loan || 0); if (!L) return { baseline: 0, veteran: 0, savings: 0, guaranteed: 0, capped: false };
  const isExpress = type === 'express';
  const cap = isExpress ? SBA_FEES.expressMax : SBA_FEES.standardMax;
  const amt = Math.min(L, cap);
  const g = isExpress ? SBA_FEES.expressGuaranty : SBA_FEES.standardGuaranty(amt);
  const guaranteed = amt * g;
  let baseline;
  if (guaranteed <= 1000000) baseline = guaranteed * SBA_FEES.rate(amt);
  else baseline = 1000000 * 0.035 + (guaranteed - 1000000) * SBA_FEES.aboveMillionRate;
  const veteran = isExpress ? baseline * SBA_FEES.veteranExpressRate : baseline * (1 - SBA_FEES.veteransReductionPct);
  return { baseline: Math.round(baseline), veteran: Math.round(veteran), savings: Math.round(baseline - veteran), guaranteed: Math.round(guaranteed), capped: L > cap };
}

/* ─── Federal contracting facts ─────────────────────────────────────────── */
export const GOVWIDE = {
  fy: 2025,
  sdvosbDollars: 32.5e9,             // SBA FY2025 scorecard release, 6/25/2026
  sdvosbGoalPct: 5,                  // statutory govwide goal (15 U.S.C. 644(g))
  vaSdvosbDollars: 10.1e9, vaSdvosbPct: 21.68, // VA OSDBU, FY2025
  sourceUrl: 'https://www.sba.gov/article/2026/06/25/sba-releases-fy25-scorecard-small-business-contracting',
};
export const SOLE_SOURCE = {
  farOther: 5000000,        // FAR 19.1406, non-manufacturing, after the 10/1/2025 inflation adjustment (41 U.S.C. 1908: adjusts every 5 years, next 10/1/2030; re-verified 10/7/26)
  farManufacturing: 8500000,
  va: 5000000,              // 38 U.S.C. 8127(c), statutory, VAAR 819.7008
  farUrl: 'https://www.acquisition.gov/far/19.1406',
  vaUrl: 'https://www.acquisition.gov/vaar/subpart-819.70-va-veterans-first-contracting-program',
};
export const CERT = {
  vetcertUrl: 'https://veterans.certify.sba.gov/',
  samUrl: 'https://sam.gov/',
  apexUrl: 'https://www.apexaccelerators.us/',
  vbocUrl: 'https://www.sba.gov/local-assistance/resource-partners/veterans-business-outreach-center-vboc-program',
  b2bUrl: 'https://bootstobusiness.sba.gov/s/',
  requirements: [
    'A service-connected disability rating from the VA at any percentage, including 0%, for SDVOSB. Any honorably discharged veteran qualifies for VOSB.',
    'At least 51% of the business owned directly and unconditionally by one or more veterans (service-disabled veterans for SDVOSB).',
    'The veteran owner holds the highest officer position, runs day-to-day operations, and makes the long-term decisions.',
    'The business is small under the SBA size standard for its primary NAICS code.',
  ],
  steps: [
    ['Register in SAM.gov and get your Unique Entity ID', 'Free. Takes about 10 business days. Do this first; VetCert checks it.', 'https://sam.gov/'],
    ['Apply at SBA VetCert', 'Free. One application covers SDVOSB and VOSB. Upload your VA rating letter (or DD-214 for VOSB), formation documents, and ownership records.', 'https://veterans.certify.sba.gov/'],
    ['Book a free APEX Accelerator session', 'Government-funded counselors who help small businesses sell to the government. Every state has offices.', 'https://www.apexaccelerators.us/'],
    ['Write a one-page capability statement', 'Who you are, what you do, your NAICS codes, your certification, past performance. Contracting officers ask for it by name.', null],
  ],
};

/* ─── Boots to Business and the pre-discharge path ──────────────────────── */
export const STILL_SERVING = {
  b2b: ['Boots to Business (in TAP)', 'A free two-day SBA course on base, followed by an optional online follow-on. Ask your TAP counselor to schedule it; spouses can attend.', 'https://bootstobusiness.sba.gov/s/'],
  reboot: ['Boots to Business: Reboot', 'The same course, off base, for veterans and Guard/Reserve who already separated.', 'https://bootstobusiness.sba.gov/s/'],
};

/* ─── First three steps, by mode and rating status ──────────────────────── */
export function firstSteps(mode, unrated, stillServing) {
  const s = [];
  if (unrated) s.push(['File an Intent to File with the VA', 'Locks your effective date today. Any service-connected rating, even 0%, opens SDVOSB certification.', 'https://www.va.gov/disability/how-to-file-claim/']);
  if (stillServing) s.push(STILL_SERVING.b2b);
  if (mode === 'think') {
    if (!stillServing) s.push(STILL_SERVING.reboot);
    s.push(['Find your Veterans Business Outreach Center', 'Free business plan help and mentoring for veteran founders, funded by SBA.', CERT.vbocUrl]);
    s.push(['Form the entity and get an EIN', 'File in your state, then get the EIN at irs.gov (free, ten minutes). You need both before SAM.gov.', 'https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number']);
  } else if (mode === 'own') {
    s.push(CERT.steps[0], CERT.steps[1], CERT.steps[2]);
  } else {
    s.push(CERT.steps[0], CERT.steps[1]);
    s.push(['Search SAM.gov Contract Opportunities by set-aside', 'Filter by your NAICS codes and set-aside type SDVOSB. Answer Sources Sought notices; that is how set-asides get created.', 'https://sam.gov/search/?index=opp']);
  }
  return s.slice(0, 4);
}
