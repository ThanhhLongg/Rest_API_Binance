
import React, { useState } from 'react';
import { generateJavaCode } from '../services/geminiService';

const JavaCodeViewer: React.FC = () => {
  const [code, setCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [currentFeature, setCurrentFeature] = useState('Trade Execution');

  const features = [
    { name: 'Market Orders', description: 'API thực hiện lệnh Market BUY/SELL BTC sử dụng WebClient' },
    { name: 'MongoDB History', description: 'Lưu và truy vấn lịch sử giao dịch với Spring Data MongoDB' },
    { name: 'HMAC Security', description: 'Triển khai HMAC-SHA256 Signature cho Binance API' },
    { name: 'Project Skeleton', description: 'Cấu trúc Maven pom.xml và thư mục dự án' }
  ];

  const handleGenerate = async (feat: string) => {
    setLoading(true);
    setCurrentFeature(feat);
    const result = await generateJavaCode(feat);
    setCode(result || 'Không thể tạo mã nguồn.');
    setLoading(false);
  };

  return (
    <div className="bg-[#1e2329] rounded-lg border border-[#2b3139] mt-6 overflow-hidden">
      <div className="p-4 bg-[#2b3139] border-b border-[#2b3139] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-semibold text-white">Java Backend Blueprint (Spring Boot + MongoDB)</h3>
          <p className="text-xs text-[#848e9c]">Mã nguồn REST API backend theo yêu cầu kỹ thuật của bạn</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
          {features.map(f => (
            <button 
              key={f.name}
              onClick={() => handleGenerate(f.name)}
              className={`px-3 py-1.5 rounded text-xs whitespace-nowrap transition-all border ${currentFeature === f.name ? 'bg-[#f0b90b] text-black border-[#f0b90b] font-bold shadow-lg shadow-[#f0b90b33]' : 'bg-[#0b0e11] text-[#848e9c] border-[#2b3139] hover:border-[#474d57]'}`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>
      
      <div className="p-4 bg-[#0b0e11] min-h-[500px] relative">
        {loading && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#f0b90b] mb-4"></div>
            <p className="text-[#f0b90b] font-medium text-sm animate-pulse">Đang thiết kế kiến trúc Java...</p>
          </div>
        )}
        
        {code ? (
          <div className="relative group">
            <button 
              onClick={() => {
                navigator.clipboard.writeText(code);
                alert("Đã sao chép mã nguồn!");
              }}
              className="absolute top-2 right-2 bg-[#2b3139] hover:bg-[#474d57] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Copy Code
            </button>
            <pre className="mono text-[13px] overflow-x-auto whitespace-pre-wrap leading-relaxed text-gray-300 p-2">
              <code className="block">{code}</code>
            </pre>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-[#848e9c] py-20">
            <div className="bg-[#2b3139] p-4 rounded-full mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#f0b90b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h4 className="text-white font-bold mb-2">Sẵn sàng tạo Backend</h4>
            <p className="text-center max-w-sm mb-8">Hệ thống sẽ tạo mã nguồn Java Spring Boot 3 sử dụng WebClient, MongoDB và HMAC Security theo đúng Stack yêu cầu.</p>
            <button 
              onClick={() => handleGenerate('Market Orders')}
              className="bg-[#f0b90b] text-black px-8 py-3 rounded-lg font-bold hover:scale-105 transition-transform shadow-lg shadow-[#f0b90b33]"
            >
              Tạo REST API Đầu Tiên
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default JavaCodeViewer;
