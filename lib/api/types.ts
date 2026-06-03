export type TransactionStatus = "SETTLED" | "PENDING";
export type TransactionType = "BUY" | "SELL";
export type SaleMethod = "FIFO" | "LIFO" | "";

export interface Transaction {
  id: string;
  portfolio_id: number;
  instrument_id: number;
  status: TransactionStatus;
  transaction_type: TransactionType;
  quantity: number;
  price: number;
  transaction_costs: number;
  trade_date: string;
  settlement_date: string;
  fx_rate: string;
  sale_method: SaleMethod;
  comments: string;
  portfolio?: string;
  total_amount?: number;
  price_uses_market_data?: number;
}

export interface TransactionInput {
  portfolio_id: number;
  instrument_id: number;
  status: TransactionStatus;
  transaction_type: TransactionType;
  quantity: number;
  price: number;
  total_amount: number;
  transaction_costs: number;
  trade_date: string;
  settlement_date: string;
  fx_rate: string;
  sale_method: SaleMethod;
  comments: string;
}

export interface TransactionUpdateInput extends TransactionInput {
  id: string;
}

export interface Instrument {
  id: number;
  name: string;
  isin: string;
  symbol: string;
  sector: string;
  handle: string;
  industry: string;
  country: string;
  region: string;
  base_price: number;
  currency_id: number;
  is_cash_flow_based?: number;
  is_priced_by_custodian?: number;
  is_interest_bearing?: number;
  is_derivative?: number;
}

export interface PaginatedTransactions {
  transactions: Transaction[];
  last_evaluated_key?: string;
}

export interface PaginatedInstruments {
  instruments: Instrument[];
  last_evaluated_key?: string;
}

export interface TimeseriesPoint {
  date: string;
  value: number;
  performanceValue: number;
  exposure: number;
  openValue: number;
  timeWeightedReturn: number;
  moneyWeightedReturn: number;
  adjustedBenchmarkValue: number;
  adjustedBenchmarkPerformanceValue: number;
  adjustedBenchmarkTimeWeightedReturn: number;
  adjustedBenchmarkMoneyWeightedReturn: number;
  adjustedBenchmarkReturn: number;
  return: number;
  averageCapitalBase: number;
  averageCapitalBaseInternalRateOfReturn: number;
  benchmarkAverageCapitalBaseInternalRateOfReturn: number;
}

export interface TimeseriesResponse {
  ts: TimeseriesPoint[];
}

export interface AssetNode {
  name: string;
  currency: string;
  absolute_value: number;
  quantity: number;
  percentage: number;
  children: AssetNode[];
}

export type PerformanceMetric =
  | "value"
  | "timeWeightedReturn"
  | "moneyWeightedReturn"
  | "return"
  | "adjustedBenchmarkTimeWeightedReturn"
  | "indexed";
