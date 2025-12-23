
import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  Bar,
  Cell,
  Line,
  Legend
} from 'recharts';
import { OHLCData } from '../types';

interface TradingChartProps {
  data: OHLCData[];
}

// Hàm tính toán Moving Average
const calculateMA = (data: OHLCData[], period: number) => {
  return data.map((item, index) => {
    if (index < period - 1) return { ...item, [`ma${period}`]: null };
    const slice = data.slice(index - period + 1, index + 1);
    const sum = slice.reduce((acc, curr) => acc + curr.close, 0);
    return { ...item, [`ma${period}`]: sum / period };
  });
};

const Candlestick = (props: any) => {
  const { x, y, width, height, open, close, high, low } = props;
  const isBullish = close >= open;
  const color = isBullish ? '#02c076' : '#cf304a';

  // Tỉ lệ pixel trên mỗi đơn vị giá
  const ratio = Math.abs(height) / Math.abs(close - open);
  const wickTop = y + (isBullish ? 0 : height) - (high - Math.max(open, close)) * ratio;
  const wickBottom = y + (isBullish ? height : 0) + (Math.min(open, close) - low) * ratio;

  return (
    <g>
      {/* Wick (Râu nến) */}
      <line
        x1={x + width / 2}
        y1={wickTop}
        x2={x + width / 2}
        y2={wickBottom}
        stroke={color}
        strokeWidth={1}
      />
      {/* Body (Thân nến) */}
      <rect
        x={x}
        y={y}
        width={width}
        height={Math.max(Math.abs(height), 1)}
        fill={color}
      />
    </g>
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isBullish = data.close >= data.open;
    return (
      <div className="bg-[#1e2329] border border-[#474d57] p-3 rounded-md shadow-2xl text-[11px] space-y-1 z-50">
        <p className="text-[#848e9c] mb-1 font-bold">{data.time}</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <span className="text-[#848e9c]">Mở:</span>
          <span className="text-white font-mono text-right">{data.open.toFixed(2)}</span>
          <span className="text-[#848e9c]">Cao:</span>
          <span className="text-white font-mono text-right">{data.high.toFixed(2)}</span>
          <span className="text-[#848e9c]">Thấp:</span>
          <span className="text-white font-mono text-right">{data.low.toFixed(2)}</span>
          <span className="text-[#848e9c]">Đóng:</span>
          <span className={`font-mono text-right ${isBullish ? 'text-[#02c076]' : 'text-[#cf304a]'}`}>
            {data.close.toFixed(2)}
          </span>
        </div>
        {(data.ma7 || data.ma25) && (
          <div className="pt-2 mt-1 border-t border-[#2b3139] grid grid-cols-2 gap-x-4">
            {data.ma7 && (
              <>
                <span className="text-[#f0b90b]">MA(7):</span>
                <span className="text-white font-mono text-right">{data.ma7.toFixed(2)}</span>
              </>
            )}
            {data.ma25 && (
              <>
                <span className="text-[#e84393]">MA(25):</span>
                <span className="text-white font-mono text-right">{data.ma25.toFixed(2)}</span>
              </>
            )}
          </div>
        )}
      </div>
    );
  }
  return null;
};

const TradingChart: React.FC<TradingChartProps> = ({ data }) => {
  // Tính toán dữ liệu chỉ báo
  const chartData = useMemo(() => {
    let d = calculateMA(data, 7);
    d = calculateMA(d, 25);
    return d;
  }, [data]);

  const lastItem = chartData[chartData.length - 1] as any;

  return (
    <div className="h-64 md:h-96 w-full bg-[#1e2329] rounded-lg p-4 border border-[#2b3139] flex flex-col">
      {/* Indicator Labels */}
      <div className="flex gap-4 mb-2 text-[10px] font-mono">
        <div className="flex items-center gap-1">
          <span className="text-[#f0b90b]">MA(7):</span>
          <span className="text-white">{lastItem?.ma7?.toFixed(2) || '--'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[#e84393]">MA(25):</span>
          <span className="text-white">{lastItem?.ma25?.toFixed(2) || '--'}</span>
        </div>
      </div>

      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2b3139" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#848e9c" 
              fontSize={9} 
              tickLine={false} 
              axisLine={false}
              minTickGap={40}
            />
            <YAxis 
              stroke="#848e9c" 
              fontSize={9} 
              tickLine={false} 
              axisLine={false} 
              domain={['auto', 'auto']}
              orientation="right"
              tickFormatter={(val) => val.toLocaleString()}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#474d57', strokeWidth: 1, strokeDasharray: '3 3' }} />
            
            {/* Moving Averages Lines */}
            <Line 
              type="monotone" 
              dataKey="ma7" 
              stroke="#f0b90b" 
              dot={false} 
              strokeWidth={1.5} 
              isAnimationActive={false}
            />
            <Line 
              type="monotone" 
              dataKey="ma25" 
              stroke="#e84393" 
              dot={false} 
              strokeWidth={1.5} 
              isAnimationActive={false}
            />

            {/* Candlesticks */}
            <Bar
              dataKey="close"
              shape={<Candlestick />}
              isAnimationActive={false}
            >
              {chartData.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={entry.close >= entry.open ? '#02c076' : '#cf304a'} />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TradingChart;
