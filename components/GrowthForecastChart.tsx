import React, { useMemo } from 'react';
import type { ChartData } from '../types';
import { ArrowTrendingUpIcon } from './Icons';

interface GrowthForecastChartProps {
    data: ChartData[];
    averageLabel: string;
    growthLabel: string;
    unitLabel: string;
}

const GrowthForecastChart: React.FC<GrowthForecastChartProps> = ({ data, averageLabel, growthLabel, unitLabel }) => {
    if (!data || data.length < 2) {
        return <div className="flex items-center justify-center h-full text-slate-500">Not enough data for chart</div>;
    }

    const width = 500;
    const height = 250;
    const margin = { top: 40, right: 20, bottom: 30, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    
    const { minValue, maxValue, yAxisTicks } = useMemo(() => {
        const values = data.map(d => d.value);
        const minVal = Math.min(...values) * 0.95;
        const maxVal = Math.max(...values) * 1.05;
        const range = maxVal - minVal;
        const numTicks = 4;
        const tickInterval = Math.ceil(range / numTicks / 100) * 100;
        const niceMin = Math.floor(minVal / tickInterval) * tickInterval;
        const niceMax = Math.ceil(maxVal / tickInterval) * tickInterval;

        const ticks = [];
        for (let i = niceMin; i <= niceMax; i += tickInterval) {
            ticks.push(i);
        }
        return { minValue: niceMin, maxValue: niceMax, yAxisTicks: ticks };
    }, [data]);

    const xScale = (index: number) => margin.left + (index / (data.length - 1)) * innerWidth;
    const yScale = (value: number) => height - margin.bottom - ((value - minValue) / (maxValue - minValue)) * innerHeight;
    
    // Create the smooth line path
    const linePath = useMemo(() => {
        let path = `M ${xScale(0)} ${yScale(data[0].value)}`;
        for (let i = 0; i < data.length - 1; i++) {
            const x1 = xScale(i);
            const y1 = yScale(data[i].value);
            const x2 = xScale(i + 1);
            const y2 = yScale(data[i+1].value);
            
            const controlPointX1 = (x1 + x2) / 2;
            const controlPointY1 = y1;
            const controlPointX2 = (x1 + x2) / 2;
            const controlPointY2 = y2;

            path += ` C ${controlPointX1},${controlPointY1} ${controlPointX2},${controlPointY2} ${x2},${y2}`;
        }
        return path;
    }, [data, xScale, yScale]);

    // Create the area path
    const areaPath = `${linePath} L ${xScale(data.length - 1)} ${height - margin.bottom} L ${xScale(0)} ${height - margin.bottom} Z`;
    const averageY = yScale(6000);

    return (
        <div className="w-full h-full relative font-sans">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                    </linearGradient>
                    <style>{`
                        .line-path {
                            stroke-dasharray: 1000;
                            stroke-dashoffset: 1000;
                            animation: dash 2s ease-out forwards;
                        }
                        .area-path {
                            transform-origin: bottom;
                            animation: fill-in 1.5s ease-in-out forwards;
                        }
                        @keyframes dash {
                            to {
                                stroke-dashoffset: 0;
                            }
                        }
                    `}</style>
                </defs>
                
                {/* Y-Axis Grid Lines and Labels */}
                {yAxisTicks.map(tick => (
                    <g key={`y-tick-${tick}`} className="text-slate-400 dark:text-slate-500">
                        <line x1={margin.left} x2={width - margin.right} y1={yScale(tick)} y2={yScale(tick)} stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,3" />
                        <text x={margin.left - 8} y={yScale(tick)} dy="0.32em" textAnchor="end" className="text-[10px] fill-current">{tick/1000}k</text>
                    </g>
                ))}

                {/* X-Axis Labels */}
                {data.map((d, i) => (
                    <text key={`x-label-${i}`} x={xScale(i)} y={height - margin.bottom + 15} textAnchor="middle" className="text-xs fill-current text-slate-500 dark:text-slate-400 font-medium">
                        {d.label}
                    </text>
                ))}

                {/* Average line */}
                <g>
                    <line 
                        x1={margin.left} 
                        x2={width - margin.right} 
                        y1={averageY} 
                        y2={averageY} 
                        stroke="#94a3b8" 
                        strokeWidth="1.5"
                        strokeDasharray="4,4"
                    />
                    <text x={width - margin.right} y={averageY - 6} textAnchor="end" className="text-[10px] font-semibold fill-slate-500 dark:fill-slate-400">{averageLabel}</text>
                </g>

                {/* Area and Line */}
                <path d={areaPath} fill="url(#areaGradient)" className="area-path" />
                <path d={linePath} fill="none" stroke="#3b82f6" strokeWidth="2.5" className="line-path" />

                {/* Data Points and Tooltips */}
                {data.map((d, i) => (
                    <g key={`point-${i}`} className="group" transform={`translate(${xScale(i)}, ${yScale(d.value)})`}>
                        <circle r="4" fill="#3b82f6" stroke="white" strokeWidth="2" />
                        <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-200" transform="translate(0, -10)">
                            <rect x="-30" y="-25" width="60" height="20" rx="4" fill="#1e293b" />
                            <text textAnchor="middle" y="-12" className="text-xs font-bold fill-white">
                                {d.value.toLocaleString('de-DE')}
                            </text>
                        </g>
                    </g>
                ))}
            </svg>
            <div className="absolute top-0 left-0 flex items-center gap-2 p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                <ArrowTrendingUpIcon className="w-5 h-5 text-green-600 dark:text-green-400"/>
                <span className="text-sm font-bold text-green-700 dark:text-green-300">{growthLabel}</span>
            </div>
        </div>
    );
};

export default GrowthForecastChart;