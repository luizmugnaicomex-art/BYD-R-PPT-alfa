import React from 'react';
import type { ChartData } from '../types';

interface BarChartProps {
    data: ChartData[];
    xAxisLabel?: string;
}

const BarChart: React.FC<BarChartProps> = ({ data, xAxisLabel }) => {
    if (!data || data.length === 0) {
        return <div className="flex items-center justify-center h-full text-slate-500">No data available</div>;
    }

    const maxValue = Math.max(...data.map(item => item.value));
    const xAxisSteps = 4;
    // Round up to nearest nice number (e.g., 2302 -> 2500)
    const niceMaxValue = Math.ceil(maxValue / (xAxisSteps * 500)) * (xAxisSteps * 500);
    const xAxisValues = Array.from({ length: xAxisSteps + 1 }, (_, i) => (niceMaxValue / xAxisSteps) * i);

    return (
        <div className="w-full h-full flex flex-col font-sans">
            <div className="flex-grow flex flex-col-reverse justify-around pr-4">
                {/* Bars and Y-Axis labels */}
                {data.map((item) => {
                    const barWidth = niceMaxValue > 0 ? (item.value / niceMaxValue) * 100 : 0;
                    return (
                        <div key={item.label} className="group flex items-center gap-3 text-sm">
                            <div className="w-24 md:w-32 text-right text-slate-500 dark:text-slate-400 font-medium truncate" title={item.label}>
                                {item.label}
                            </div>
                            <div className="flex-1 flex items-center">
                                <div
                                    className="h-6 md:h-7 rounded-r-md transition-all duration-500 ease-out flex items-center"
                                    style={{
                                        width: `${barWidth}%`,
                                        backgroundColor: item.color || 'var(--byd-medium-blue)'
                                    }}
                                >
                                </div>
                                <span className="ml-2 font-semibold text-slate-700 dark:text-slate-200">
                                    {item.value.toLocaleString('de-DE')}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {/* X-Axis */}
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 dark:text-slate-500 pr-4">
                <div className="w-24 md:w-32"></div> {/* Spacer for Y-Axis labels */}
                <div className="flex-1 grid grid-cols-5 border-t border-slate-200 dark:border-slate-700 pt-1">
                     {xAxisValues.map(val => (
                        <div key={val} className="text-left -ml-2">{val > 0 ? val.toLocaleString('de-DE').slice(0,-4) : 0}</div>
                     ))}
                </div>
            </div>
             {xAxisLabel && <div className="text-xs text-slate-400 dark:text-slate-500 text-center mt-2 pr-4">{xAxisLabel}</div>}
        </div>
    );
};

export default BarChart;