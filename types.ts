
export interface OHLCData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface Trade {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  amount: number;
  price: number;
  total: number;
  timestamp: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

export interface Wallet {
  usdt: number;
  btc: number;
}

export interface ApiKeys {
  apiKey: string;
  secretKey: string;
}
