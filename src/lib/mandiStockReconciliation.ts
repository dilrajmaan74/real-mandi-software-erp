import {
  AgencyPurchaseEntry,
  CropArrivalEntry,
  LiftingDispatchEntry,
  TruckVarietyItem,
} from '../types/mandi';

export const PRIVATE_DIRECT_AGENCY_LABEL = 'Private Sheller (No Boli / ਬਿਨਾਂ ਬੋਲੀ)';

export function getEntryVarietyBreakdown(
  entry: Pick<LiftingDispatchEntry, 'variety_breakdown' | 'crop_variety' | 'crop_type' | 'bags_lifted' | 'weight_quintals'>
): TruckVarietyItem[] {
  if (entry.variety_breakdown && entry.variety_breakdown.length > 0) {
    return entry.variety_breakdown
      .filter((item) => item && item.variety)
      .map((item) => {
        const bags = Number(item.bags) || 0;
        const weight =
          Number(item.weight_quintals) > 0
            ? Number(item.weight_quintals)
            : Number((bags * 0.375).toFixed(2));
        return {
          variety: item.variety,
          bags,
          weight_quintals: weight,
        };
      });
  }
  const bags = Number(entry.bags_lifted) || 0;
  const qtl =
    Number(entry.weight_quintals) > 0
      ? Number(entry.weight_quintals)
      : Number((bags * 0.375).toFixed(2));
  return [
    {
      variety: entry.crop_variety || entry.crop_type || 'PR-126',
      bags,
      weight_quintals: qtl,
    },
  ];
}

export function formatVarietySummary(
  breakdown: TruckVarietyItem[],
  fallbackVariety?: string
): string {
  const valid = breakdown.filter((b) => b.variety && (Number(b.bags) > 0 || breakdown.length === 1));
  if (valid.length === 0) return fallbackVariety || 'PR-126';
  if (valid.length === 1) {
    return valid[0].variety;
  }
  return valid.map((b) => `${b.variety} (${Number(b.bags) || 0})`).join(' + ');
}

export function entryMatchesVarietyFilter(
  entry: Pick<LiftingDispatchEntry, 'variety_breakdown' | 'crop_variety' | 'crop_type'>,
  varietyFilter: string
): boolean {
  if (!varietyFilter || varietyFilter === 'All') return true;
  const q = varietyFilter.toLowerCase();
  if (entry.variety_breakdown && entry.variety_breakdown.length > 0) {
    if (entry.variety_breakdown.some((v) => v.variety.toLowerCase().includes(q))) {
      return true;
    }
  }
  return Boolean(
    (entry.crop_variety && entry.crop_variety.toLowerCase().includes(q)) ||
      (entry.crop_type && entry.crop_type.toLowerCase().includes(q))
  );
}

/**
 * Extracts normalized YYYY-MM-DD date string from date or datetime-local values.
 */
export function extractEntryDate(rawDate?: string): string {
  if (!rawDate) return '';
  const trimmed = rawDate.trim();
  const isoMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];

  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return '';
}

export function isPrivateDirectLifting(
  entry: Pick<LiftingDispatchEntry, 'dispatch_mode' | 'purchasing_agency'>
): boolean {
  if (entry.dispatch_mode === 'private_direct') return true;
  if (entry.dispatch_mode === 'agency_boli') return false;
  const agency = (entry.purchasing_agency || '').toLowerCase();
  return (
    agency.includes('private') ||
    agency.includes('no boli') ||
    agency.includes('miller') ||
    agency.includes('ਬਿਨਾਂ ਬੋਲੀ') ||
    agency.includes('ਪ੍ਰਾਈਵੇਟ')
  );
}

export function isPrivateAgencyPurchase(
  entry: Pick<AgencyPurchaseEntry, 'purchasing_agency'>
): boolean {
  const agency = (entry.purchasing_agency || '').toLowerCase();
  return (
    agency.includes('private') ||
    agency.includes('miller') ||
    agency.includes('trader') ||
    agency.includes('ਪ੍ਰਾਈਵੇਟ')
  );
}

export function computePrivateDispatchAmount(
  weightQuintals: number,
  ratePerQuintal: number
): number {
  const qtl = Number(weightQuintals) || 0;
  const rate = Number(ratePerQuintal) || 0;
  if (qtl <= 0 || rate <= 0) return 0;
  return Math.round(qtl * rate);
}

export interface UpToDateStockSnapshot {
  targetDate: string;
  arrivalBagsUpToDate: number;
  arrivalQtlUpToDate: number;
  govtBoliBagsUpToDate: number;
  govtLiftedBagsUpToDate: number;
  govtLiftedQtlUpToDate: number;
  privateDirectBagsUpToDate: number;
  privateDirectQtlUpToDate: number;
  totalOutwardBagsUpToDate: number;
  totalOutwardQtlUpToDate: number;
  yardStockBagsByArrival: number;
  yardStockQtlByArrival: number;
  govtPendingBagsByBoli: number;
}

/**
 * Computes cumulative arrivals, govt boli, govt lifting, private sheller direct lifting,
 * and net yard stock up to a target YYYY-MM-DD date (inclusive).
 */
export function computeAvailableYardStockUpToDate(
  arrivals: CropArrivalEntry[],
  purchases: AgencyPurchaseEntry[],
  lifting: LiftingDispatchEntry[],
  upToDate: string,
  excludeLiftingId?: string
): UpToDateStockSnapshot {
  const targetDate = extractEntryDate(upToDate) || '9999-12-31';

  const eligibleArrivals = arrivals.filter((a) => {
    const d = extractEntryDate(a.date);
    return !d || d <= targetDate;
  });

  const eligiblePurchases = purchases.filter((p) => {
    const d = extractEntryDate(p.date);
    return (!d || d <= targetDate) && !isPrivateAgencyPurchase(p);
  });

  const eligibleLifting = lifting.filter((l) => {
    if (excludeLiftingId && l.id === excludeLiftingId) return false;
    const d = extractEntryDate(l.date_time);
    return !d || d <= targetDate;
  });

  const arrivalBagsUpToDate = eligibleArrivals.reduce(
    (sum, a) => sum + (Number(a.total_bags_arrived) || 0),
    0
  );
  const arrivalQtlUpToDate = Number(
    eligibleArrivals
      .reduce((sum, a) => sum + (Number(a.weight_quintals) || (Number(a.total_bags_arrived) || 0) * 0.375), 0)
      .toFixed(2)
  );

  const govtBoliBagsUpToDate = eligiblePurchases.reduce(
    (sum, p) => sum + (Number(p.total_bags) || 0),
    0
  );

  let govtLiftedBagsUpToDate = 0;
  let govtLiftedQtlUpToDate = 0;
  let privateDirectBagsUpToDate = 0;
  let privateDirectQtlUpToDate = 0;

  for (const item of eligibleLifting) {
    const bags = Number(item.bags_lifted) || 0;
    const qtl = Number(item.weight_quintals) || Number((bags * 0.375).toFixed(2));
    if (isPrivateDirectLifting(item)) {
      privateDirectBagsUpToDate += bags;
      privateDirectQtlUpToDate += qtl;
    } else {
      govtLiftedBagsUpToDate += bags;
      govtLiftedQtlUpToDate += qtl;
    }
  }

  govtLiftedQtlUpToDate = Number(govtLiftedQtlUpToDate.toFixed(2));
  privateDirectQtlUpToDate = Number(privateDirectQtlUpToDate.toFixed(2));

  const totalOutwardBagsUpToDate = govtLiftedBagsUpToDate + privateDirectBagsUpToDate;
  const totalOutwardQtlUpToDate = Number(
    (govtLiftedQtlUpToDate + privateDirectQtlUpToDate).toFixed(2)
  );

  const yardStockBagsByArrival = arrivalBagsUpToDate - totalOutwardBagsUpToDate;
  const yardStockQtlByArrival = Number(
    (arrivalQtlUpToDate - totalOutwardQtlUpToDate).toFixed(2)
  );
  const govtPendingBagsByBoli = govtBoliBagsUpToDate - govtLiftedBagsUpToDate;

  return {
    targetDate,
    arrivalBagsUpToDate,
    arrivalQtlUpToDate,
    govtBoliBagsUpToDate,
    govtLiftedBagsUpToDate,
    govtLiftedQtlUpToDate,
    privateDirectBagsUpToDate,
    privateDirectQtlUpToDate,
    totalOutwardBagsUpToDate,
    totalOutwardQtlUpToDate,
    yardStockBagsByArrival,
    yardStockQtlByArrival,
    govtPendingBagsByBoli,
  };
}

export interface DateWiseStockRow {
  date: string;
  arrivalBags: number;
  arrivalQtl: number;
  govtBoliBags: number;
  govtBoliQtl: number;
  govtLiftedBags: number;
  govtLiftedQtl: number;
  privateDirectBags: number;
  privateDirectQtl: number;
  privateDirectAmount: number;
  privateReceivedAmount: number;
  totalOutwardBags: number;
  totalOutwardQtl: number;
  dayNetAdjustmentBags: number;
  closingYardBags: number;
  closingYardQtl: number;
  closingGovtPendingBags: number;
}

/**
 * Builds date-wise reconciliation sorted chronologically (oldest -> newest)
 * with accurate running closing Yard Stock after Govt Agency Lifting AND Private Sheller Direct Dispatches.
 */
export function buildDateWiseStockReconciliation(
  arrivals: CropArrivalEntry[],
  purchases: AgencyPurchaseEntry[],
  lifting: LiftingDispatchEntry[]
): DateWiseStockRow[] {
  const map = new Map<
    string,
    {
      arrivalBags: number;
      arrivalQtl: number;
      govtBoliBags: number;
      govtBoliQtl: number;
      govtLiftedBags: number;
      govtLiftedQtl: number;
      privateDirectBags: number;
      privateDirectQtl: number;
      privateDirectAmount: number;
      privateReceivedAmount: number;
    }
  >();

  const ensureDate = (date: string) => {
    if (!map.has(date)) {
      map.set(date, {
        arrivalBags: 0,
        arrivalQtl: 0,
        govtBoliBags: 0,
        govtBoliQtl: 0,
        govtLiftedBags: 0,
        govtLiftedQtl: 0,
        privateDirectBags: 0,
        privateDirectQtl: 0,
        privateDirectAmount: 0,
        privateReceivedAmount: 0,
      });
    }
    return map.get(date)!;
  };

  for (const a of arrivals) {
    const d = extractEntryDate(a.date);
    if (!d) continue;
    const bucket = ensureDate(d);
    const bags = Number(a.total_bags_arrived) || 0;
    const qtl = Number(a.weight_quintals) || Number((bags * 0.375).toFixed(2));
    bucket.arrivalBags += bags;
    bucket.arrivalQtl += qtl;
  }

  for (const p of purchases) {
    const d = extractEntryDate(p.date);
    if (!d) continue;
    const bucket = ensureDate(d);
    const bags = Number(p.total_bags) || 0;
    const qtl = Number(p.weight_quintals) || Number((bags * 0.375).toFixed(2));
    if (isPrivateAgencyPurchase(p)) {
      // Private agency purchase billed directly without govt agency boli
      bucket.privateDirectAmount += Number(p.total_amount) || 0;
    } else {
      bucket.govtBoliBags += bags;
      bucket.govtBoliQtl += qtl;
    }
  }

  for (const l of lifting) {
    const d = extractEntryDate(l.date_time);
    if (!d) continue;
    const bucket = ensureDate(d);
    const bags = Number(l.bags_lifted) || 0;
    const qtl = Number(l.weight_quintals) || Number((bags * 0.375).toFixed(2));
    if (isPrivateDirectLifting(l)) {
      bucket.privateDirectBags += bags;
      bucket.privateDirectQtl += qtl;
      const amt =
        Number(l.private_total_amount) ||
        computePrivateDispatchAmount(qtl, Number(l.private_rate_per_qtl) || 0);
      bucket.privateDirectAmount += amt;
      bucket.privateReceivedAmount += Number(l.private_amount_received) || 0;
    } else {
      bucket.govtLiftedBags += bags;
      bucket.govtLiftedQtl += qtl;
    }
  }

  const sortedDates = Array.from(map.keys()).sort((a, b) => a.localeCompare(b));

  let runningYardBags = 0;
  let runningYardQtl = 0;
  let runningGovtPendingBags = 0;

  return sortedDates.map((date) => {
    const b = map.get(date)!;
    const totalOutwardBags = b.govtLiftedBags + b.privateDirectBags;
    const totalOutwardQtl = Number((b.govtLiftedQtl + b.privateDirectQtl).toFixed(2));
    const dayNetAdjustmentBags = b.arrivalBags - totalOutwardBags;

    runningYardBags += dayNetAdjustmentBags;
    runningYardQtl = Number((runningYardQtl + (b.arrivalQtl - totalOutwardQtl)).toFixed(2));
    runningGovtPendingBags += b.govtBoliBags - b.govtLiftedBags;

    return {
      date,
      arrivalBags: b.arrivalBags,
      arrivalQtl: Number(b.arrivalQtl.toFixed(2)),
      govtBoliBags: b.govtBoliBags,
      govtBoliQtl: Number(b.govtBoliQtl.toFixed(2)),
      govtLiftedBags: b.govtLiftedBags,
      govtLiftedQtl: Number(b.govtLiftedQtl.toFixed(2)),
      privateDirectBags: b.privateDirectBags,
      privateDirectQtl: Number(b.privateDirectQtl.toFixed(2)),
      privateDirectAmount: Math.round(b.privateDirectAmount),
      privateReceivedAmount: Math.round(b.privateReceivedAmount),
      totalOutwardBags,
      totalOutwardQtl,
      dayNetAdjustmentBags,
      closingYardBags: runningYardBags,
      closingYardQtl: runningYardQtl,
      closingGovtPendingBags: runningGovtPendingBags,
    };
  });
}

export interface ShellerPrivateSummary {
  shellerName: string;
  trucksCount: number;
  totalBags: number;
  totalQtl: number;
  totalAmount: number;
  receivedAmount: number;
  pendingAmount: number;
  lastDispatchDate: string;
}

export function buildShellerWisePrivateSummary(
  lifting: LiftingDispatchEntry[]
): ShellerPrivateSummary[] {
  const map = new Map<string, ShellerPrivateSummary>();

  for (const item of lifting) {
    if (!isPrivateDirectLifting(item)) continue;
    const name = (item.seller_sheller_name || item.destination_godown || 'Private Sheller').trim();
    const bags = Number(item.bags_lifted) || 0;
    const qtl = Number(item.weight_quintals) || Number((bags * 0.375).toFixed(2));
    const amount =
      Number(item.private_total_amount) ||
      computePrivateDispatchAmount(qtl, Number(item.private_rate_per_qtl) || 0);
    const received = Number(item.private_amount_received) || 0;
    const d = extractEntryDate(item.date_time);

    if (!map.has(name)) {
      map.set(name, {
        shellerName: name,
        trucksCount: 0,
        totalBags: 0,
        totalQtl: 0,
        totalAmount: 0,
        receivedAmount: 0,
        pendingAmount: 0,
        lastDispatchDate: d,
      });
    }

    const row = map.get(name)!;
    row.trucksCount += 1;
    row.totalBags += bags;
    row.totalQtl = Number((row.totalQtl + qtl).toFixed(2));
    row.totalAmount += amount;
    row.receivedAmount += received;
    row.pendingAmount = Math.max(0, row.totalAmount - row.receivedAmount);
    if (d && (!row.lastDispatchDate || d > row.lastDispatchDate)) {
      row.lastDispatchDate = d;
    }
  }

  return Array.from(map.values()).sort((a, b) => b.totalBags - a.totalBags);
}
