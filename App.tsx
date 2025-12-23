
import React, { useState, useEffect, useCallback, useRef } from 'react';
import TradingChart from './components/TradingChart';
import OrderPanel from './components/OrderPanel';
import HistoryList from './components/HistoryList';
import JavaCodeViewer from './components/JavaCodeViewer';
import { OHLCData, Trade, Wallet, ApiKeys } from './types';
import { 
  TrendingUp, 
  Wallet as WalletIcon, 
  Layout, 
  Code, 
  Zap, 
  ChevronRight, 
  History,
  Lock,
  Database,
  ShieldCheck
} from 'lucide-react';

const INITIAL_BASE_PRICE = 96000;

const generateCandle = (prevClose: number): OHLCData => {
  const open = prevClose;
  // Giảm biến động để các đường MA trông đẹp hơn
  const change = (Math.random() * 300 - 140); 
  const close = open + change;
  const high = Math.max(open, close) + Math.random() * 40;
  const low = Math.min(open, close) - Math.random() * 40;
  return {
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    open,
    high,
    low,
    close
  };
};

const generateInitialData = (): OHLCData[] => {
  let lastPrice = INITIAL_BASE_PRICE;
  // Tăng số lượng nến ban đầu lên 60 để các đường MA có đủ dữ liệu hiển thị
  return Array.from({ length: 60 }, (_, i) => {
    const candle = generateCandle(lastPrice);
    lastPrice = candle.close;
    const time = new Date(Date.now() - (60 - i) * 60000);
    return {
      ...candle,
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  });
};

const App: React.FC = () => {
  const [ohlcData, setOhlcData] = useState<OHLCData[]>(generateInitialData());
  const [currentPrice, setCurrentPrice] = useState<number>(() => {
    const data = generateInitialData();
    return data[data.length - 1].close;
  });
  const [wallet, setWallet] = useState<Wallet>({ usdt: 100000, btc: 0 });
  const [trades, setTrades] = useState<Trade[]>([]);
  const [view, setView] = useState<'TRADE' | 'CODE'>('TRADE');
  const [apiKeys, setApiKeys] = useState<ApiKeys>({ apiKey: '', secretKey: '' });
  const [connected, setConnected] = useState(false);

  const currentPriceRef = useRef(currentPrice);

  useEffect(() => {
    currentPriceRef.current = currentPrice;
  }, [currentPrice]);

  // Simulated Candle Updates
  useEffect(() => {
    const interval = setInterval(() => {
      setOhlcData(prev => {
        const lastCandle = prev[prev.length - 1];
        const newCandle = generateCandle(lastCandle.close);
        setCurrentPrice(newCandle.close);
        // Giữ lại 60 nến để các đường MA ổn định
        return [...prev.slice(-59), newCandle];
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const handlePlaceOrder = useCallback((tradeData: Omit<Trade, 'id' | 'timestamp' | 'status'>) => {
    const newTrade: Trade = {
      ...tradeData,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      status: 'COMPLETED'
    };

    if (newTrade.type === 'BUY') {
      if (wallet.usdt >= newTrade.total) {
        setWallet(prev => ({
          usdt: prev.usdt - newTrade.total,
          btc: prev.btc + newTrade.amount
        }));
        setTrades(prev => [...prev, newTrade]);
      } else {
        alert("Không đủ số dư USDT!");
      }
    } else {
      if (wallet.btc >= newTrade.amount) {
        setWallet(prev => ({
          usdt: prev.usdt + newTrade.total,
          btc: prev.btc - newTrade.amount
        }));
        setTrades(prev => [...prev, newTrade]);
      } else {
        alert("Không đủ số dư BTC!");
      }
    }
  }, [wallet]);

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKeys.apiKey && apiKeys.secretKey) {
      setConnected(true);
    } else {
      alert("Vui lòng nhập API Key và Secret Key");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-[#1e2329] border-b border-[#2b3139] px-6 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="bg-[#f0b90b] p-1.5 rounded">
              <TrendingUp size={20} className="text-black" />
            </div>
            <h1 className="font-bold text-lg text-white">Binance Pro Hub</h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => setView('TRADE')}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${view === 'TRADE' ? 'text-[#f0b90b]' : 'text-[#848e9c] hover:text-white'}`}
            >
              <Layout size={16} /> Giao dịch
            </button>
            <button 
              onClick={() => setView('CODE')}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${view === 'CODE' ? 'text-[#f0b90b]' : 'text-[#848e9c] hover:text-white'}`}
            >
              <Code size={16} /> Java Backend
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-[#0b0e11] px-4 py-1.5 rounded-full border border-[#2b3139]">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-[#848e9c] uppercase font-bold tracking-tighter">BTC / USDT</span>
              <span className={`text-sm font-bold text-[#f0b90b]`}>
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <Zap size={16} className="text-[#f0b90b] animate-pulse" />
          </div>
          <button className="bg-[#2b3139] text-white p-2 rounded-lg hover:bg-[#474d57]">
            <WalletIcon size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full">
        {!connected ? (
          <div className="max-w-md mx-auto mt-20 p-8 bg-[#1e2329] rounded-2xl border border-[#2b3139] shadow-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center p-3 bg-[#f0b90b22] rounded-full mb-4">
                <Lock className="text-[#f0b90b]" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Kết nối Binance API</h2>
              <p className="text-sm text-[#848e9c]">Nhập thông tin xác thực để bắt đầu trải nghiệm</p>
            </div>
            <form onSubmit={handleConnect} className="space-y-4">
              <div>
                <label className="text-xs text-[#848e9c] block mb-1">API Key</label>
                <input 
                  type="text" 
                  value={apiKeys.apiKey}
                  onChange={e => setApiKeys({...apiKeys, apiKey: e.target.value})}
                  className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-lg px-4 py-3 text-white outline-none focus:border-[#f0b90b]"
                  placeholder="binance_api_key_..."
                />
              </div>
              <div>
                <label className="text-xs text-[#848e9c] block mb-1">Secret Key</label>
                <input 
                  type="password" 
                  value={apiKeys.secretKey}
                  onChange={e => setApiKeys({...apiKeys, secretKey: e.target.value})}
                  className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-lg px-4 py-3 text-white outline-none focus:border-[#f0b90b]"
                  placeholder="••••••••••••••••"
                />
              </div>
              <button className="w-full bg-[#f0b90b] text-black font-bold py-3 rounded-lg hover:bg-[#f8d12f] transition-colors mt-4">
                Kết nối ngay
              </button>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Middle Main Content */}
            <div className="lg:col-span-9 space-y-6">
              {view === 'TRADE' ? (
                <>
                  <div className="bg-[#1e2329] rounded-lg border border-[#2b3139] p-4 flex justify-between items-center">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold text-white">BTC/USDT</h2>
                        <span className="bg-[#02c07622] text-[#02c076] text-xs px-2 py-0.5 rounded font-bold">+1.12%</span>
                      </div>
                      <div className="hidden md:flex gap-8 border-l border-[#2b3139] pl-6">
                        <div className="text-left">
                          <p className="text-[10px] text-[#848e9c] uppercase">24h High</p>
                          <p className="text-xs font-bold text-white">98,245.12</p>
                        </div>
                        <div className="text-left">
                          <p className="text-[10px] text-[#848e9c] uppercase">24h Low</p>
                          <p className="text-xs font-bold text-white">93,120.00</p>
                        </div>
                        <div className="text-left">
                          <p className="text-[10px] text-[#848e9c] uppercase">24h Volume(BTC)</p>
                          <p className="text-xs font-bold text-white">45,120.54</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <TradingChart data={ohlcData} />
                  
                  <HistoryList trades={trades} />
                </>
              ) : (
                <>
                  <div className="bg-[#1e2329] rounded-lg border border-[#2b3139] p-6">
                    <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                      <Code className="text-[#f0b90b]" /> Kiến trúc Backend Java
                    </h2>
                    <p className="text-sm text-[#848e9c] mb-6">
                      Bản thiết kế hệ thống REST API hoàn thiện sử dụng <strong>Spring Boot 3</strong>, <strong>WebClient</strong> cho non-blocking I/O và <strong>MongoDB</strong> để lưu trữ lịch sử giao dịch.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                      <div className="p-3 bg-[#0b0e11] rounded border border-[#2b3139] text-center hover:border-[#f0b90b] transition-colors">
                        <Zap size={16} className="mx-auto mb-2 text-[#f0b90b]" />
                        <span className="text-[9px] text-[#848e9c] uppercase font-bold">WebClient</span>
                      </div>
                      <div className="p-3 bg-[#0b0e11] rounded border border-[#2b3139] text-center hover:border-[#f0b90b] transition-colors">
                        <ShieldCheck size={16} className="mx-auto mb-2 text-[#f0b90b]" />
                        <span className="text-[9px] text-[#848e9c] uppercase font-bold">HMAC SHA256</span>
                      </div>
                      <div className="p-3 bg-[#0b0e11] rounded border border-[#2b3139] text-center hover:border-[#f0b90b] transition-colors">
                        <Database size={16} className="mx-auto mb-2 text-[#f0b90b]" />
                        <span className="text-[9px] text-[#848e9c] uppercase font-bold">MongoDB</span>
                      </div>
                      <div className="p-3 bg-[#0b0e11] rounded border border-[#2b3139] text-center hover:border-[#f0b90b] transition-colors">
                        <History size={16} className="mx-auto mb-2 text-[#f0b90b]" />
                        <span className="text-[9px] text-[#848e9c] uppercase font-bold">Maven Build</span>
                      </div>
                    </div>
                  </div>
                  <JavaCodeViewer />
                </>
              )}
            </div>

            {/* Right Column / Order Panel */}
            <aside className="lg:col-span-3 space-y-6">
              <div className="bg-[#1e2329] rounded-lg border border-[#2b3139] p-4">
                <div className="flex items-center gap-2 mb-4 text-white">
                  <WalletIcon size={18} />
                  <h3 className="font-bold text-sm uppercase tracking-wider">Số dư ví</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-2 bg-[#0b0e11] rounded">
                    <span className="text-xs text-[#848e9c]">BTC</span>
                    <span className="font-medium text-white">{wallet.btc.toFixed(6)}</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-[#0b0e11] rounded">
                    <span className="text-xs text-[#848e9c]">USDT</span>
                    <span className="font-medium text-white">${wallet.usdt.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <OrderPanel 
                currentPrice={currentPrice} 
                wallet={wallet} 
                onPlaceOrder={handlePlaceOrder} 
              />
              
              <div className="bg-[#1e2329] rounded-lg border border-[#2b3139] p-4">
                <h3 className="text-xs font-bold text-[#848e9c] uppercase mb-4">Sổ lệnh (Live)</h3>
                <div className="space-y-1">
                  {[...Array(8)].map((_, i) => (
                    <div key={`sell-${i}`} className="flex justify-between text-[11px] py-0.5 relative group">
                      <div className="absolute inset-y-0 right-0 bg-[#cf304a11]" style={{ width: `${Math.random() * 80}%` }}></div>
                      <span className="text-[#cf304a] z-10 font-mono">{(currentPrice + (8-i)*5).toFixed(2)}</span>
                      <span className="text-white z-10 font-mono">{(Math.random() * 2).toFixed(4)}</span>
                    </div>
                  ))}
                  <div className="py-2 my-2 border-y border-[#2b3139] text-center">
                    <span className="text-lg font-bold text-[#02c076] font-mono">{currentPrice.toFixed(2)}</span>
                  </div>
                  {[...Array(8)].map((_, i) => (
                    <div key={`buy-${i}`} className="flex justify-between text-[11px] py-0.5 relative group">
                      <div className="absolute inset-y-0 right-0 bg-[#02c07611]" style={{ width: `${Math.random() * 80}%` }}></div>
                      <span className="text-[#02c076] z-10 font-mono">{(currentPrice - (i+1)*5).toFixed(2)}</span>
                      <span className="text-white z-10 font-mono">{(Math.random() * 2).toFixed(4)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#1e2329] border-t border-[#2b3139] px-6 py-4 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex gap-6 text-[10px] text-[#848e9c] font-medium uppercase tracking-widest">
            <a href="#" className="hover:text-white">Binance Terms</a>
            <a href="#" className="hover:text-white">API Documentation</a>
            <a href="#" className="hover:text-white">Security Center</a>
            <a href="#" className="hover:text-white">Risk Warning</a>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-[#474d57]">
            <span className="w-2 h-2 rounded-full bg-[#02c076]"></span>
            System Status: Healthy
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
