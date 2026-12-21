export interface AddPricingRule {
  alias: string;
  eventId: string;
  memberTypeId: string;
  nationality: 'domestic' | 'international';
  dateFrom: string;
  dateTo: string;
  amount: number;
}

export interface PriceRow {
  memberTypeName: string;
  amounts: number[];
}

export interface PriceTable {
  dateRangeHeaders: string[];
  rows: PriceRow[];
}

export interface PriceDashboard {
  domesticTable: PriceTable;
  internationalTable: PriceTable;
}

export interface PricingRule extends AddPricingRule {
  pricingRuleId: string;
}
