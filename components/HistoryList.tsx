
import React from 'react';
import { Trade } from '../types';

interface HistoryListProps {
  trades: Trade[];
}

const HistoryList: React.FC<HistoryListProps> = ({ trades }) => {
  return (
    <div className="bg-[#1e2329] rounded-lg border border-[#2b3139] overflow-hidden">
      <div className="p-4 border-b border-[#2b3139]">
        <h3 className="font-semibold text-white">Lịch sử giao dịch</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-[#848e9c] bg-[#0b0e11]">
            <tr>
              <th className="px-4 py-3 font-medium">Thời gian</th>
              <th className="px-4 py-3 font-medium">Cặp giao dịch</th>
              <th className="px-4 py-3 font-medium">Loại</th>
              <th className="px-4 py-3 font-medium text-right">Giá</th>
              <th className="px-4 py-3 font-medium text-right">Số lượng</th>
              <th className="px-4 py-3 font-medium text-right">Tổng (USDT)</th>
              <th className="px-4 py-3 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2b3139]">
            {trades.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#848e9c]">Chưa có giao dịch nào</td>
              </tr>
            ) : (
              trades.map((trade) => (
                <tr key={trade.id} className="hover:bg-[#2b3139] transition-colors">
                  <td className="px-4 py-3 text-[#848e9c]">{new Date(trade.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-3 font-medium text-white">{trade.symbol}</td>
                  <td className="px-4 py-3">
                    <span className={trade.type === 'BUY' ? 'text-[#02c076]' : 'text-[#cf304a]'}>
                      {trade.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-white">${trade.price.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-white">{trade.amount.toFixed(6)}</td>
                  <td className="px-4 py-3 text-right text-white">{trade.total.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#2b3139] text-[#f0b90b]">
                      {trade.status}
                    </span>
                  </td>
                </tr>
              ))
            ).reverse()}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryList;
