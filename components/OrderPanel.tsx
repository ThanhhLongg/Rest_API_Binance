
import React, { useState } from 'react';
import { Wallet, Trade } from '../types';

interface OrderPanelProps {
  currentPrice: number;
  wallet: Wallet;
  onPlaceOrder: (trade: Omit<Trade, 'id' | 'timestamp' | 'status'>) => void;
}

const OrderPanel: React.FC<OrderPanelProps> = ({ currentPrice, wallet, onPlaceOrder }) => {
  const [activeTab, setActiveTab] = useState<'BUY' | 'SELL'>('BUY');
  const [amount, setAmount] = useState<string>('');

  const handleAction = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    onPlaceOrder({
      symbol: 'BTCUSDT',
      type: activeTab,
      amount: numAmount,
      price: currentPrice,
      total: numAmount * currentPrice
    });
    setAmount('');
  };

  const maxAmount = activeTab === 'BUY' 
    ? wallet.usdt / currentPrice 
    : wallet.btc;

  return (
    <div className="bg-[#1e2329] p-4 rounded-lg border border-[#2b3139]">
      <div className="flex mb-4 gap-2 bg-[#0b0e11] p-1 rounded">
        <button 
          onClick={() => setActiveTab('BUY')}
          className={`flex-1 py-2 rounded text-sm font-semibold transition-colors ${activeTab === 'BUY' ? 'bg-[#02c076] text-white' : 'text-[#848e9c] hover:text-white'}`}
        >
          MUA
        </button>
        <button 
          onClick={() => setActiveTab('SELL')}
          className={`flex-1 py-2 rounded text-sm font-semibold transition-colors ${activeTab === 'SELL' ? 'bg-[#cf304a] text-white' : 'text-[#848e9c] hover:text-white'}`}
        >
          BÁN
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between text-xs text-[#848e9c]">
          <span>Số dư khả dụng:</span>
          <span className="text-white">
            {activeTab === 'BUY' ? `${wallet.usdt.toFixed(2)} USDT` : `${wallet.btc.toFixed(6)} BTC`}
          </span>
        </div>

        <div className="relative">
          <label className="text-xs text-[#848e9c] block mb-1">Giá</label>
          <div className="flex items-center bg-[#2b3139] rounded px-3 py-2 border border-transparent focus-within:border-[#f0b90b]">
            <input 
              type="text" 
              readOnly 
              value={currentPrice.toLocaleString()} 
              className="bg-transparent flex-1 outline-none text-white font-medium"
            />
            <span className="text-xs text-[#848e9c]">USDT</span>
          </div>
        </div>

        <div className="relative">
          <label className="text-xs text-[#848e9c] block mb-1">Số lượng</label>
          <div className="flex items-center bg-[#2b3139] rounded px-3 py-2 border border-transparent focus-within:border-[#f0b90b]">
            <input 
              type="number" 
              placeholder="0.0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-transparent flex-1 outline-none text-white font-medium"
            />
            <span className="text-xs text-[#848e9c]">BTC</span>
          </div>
        </div>

        <div className="flex gap-1">
          {[25, 50, 75, 100].map(p => (
            <button 
              key={p}
              onClick={() => setAmount((maxAmount * (p/100)).toFixed(6))}
              className="flex-1 text-[10px] bg-[#2b3139] hover:bg-[#474d57] text-[#848e9c] py-1 rounded"
            >
              {p}%
            </button>
          ))}
        </div>

        <div className="pt-2">
          <div className="flex justify-between text-sm mb-4">
            <span className="text-[#848e9c]">Tổng cộng:</span>
            <span className="text-white font-bold">
              {((parseFloat(amount) || 0) * currentPrice).toFixed(2)} USDT
            </span>
          </div>

          <button 
            disabled={!amount || parseFloat(amount) <= 0}
            onClick={handleAction}
            className={`w-full py-3 rounded-lg font-bold text-white transition-opacity disabled:opacity-50 ${activeTab === 'BUY' ? 'bg-[#02c076]' : 'bg-[#cf304a]'}`}
          >
            {activeTab === 'BUY' ? 'Mua BTC' : 'Bán BTC'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderPanel;
