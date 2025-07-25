export interface Group {
  id: string;
  name: string;
  type: "broker" | "bank" | "pension" | "other";
}

export interface Item {
  id: string;
  group: string;
  value: number;
  currency: string;
  type: "Cash" | "Savings" | "Shares" | "Item" | "Other" | "Crypto" | "Debt";
  interestRate?: number;
  discountRate?: number;
  label?: string;
}

export interface Currency {
  label: string;
  value: string;
  symbol: string;
}

export interface ExchangeRates {
  [key: string]: number;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
}
