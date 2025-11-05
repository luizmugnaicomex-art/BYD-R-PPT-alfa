
import React from 'react';
import type { ChartData } from '../types';
import { CheckCircleIcon } from './Icons';

interface PieChartProps {
    data: ChartData[];
}

const PieChart: React.FC<PieChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <div className="flex items-center justify-center h-full text-slate-500">No data available</div>;
    }

    const total = data.reduce((sum, item) => sum + item.value, 0);

    const renderSlices = () => {
        // Special case for a single item (100% donut)
        if (data.length === 1) {
            return (
                <circle 
                    cx="0" 
                    cy="0" 
                    r="1" 
                    fill="none" 
                    stroke={data[0].color || '#4ade80'} 
                    strokeWidth="0.4"
                />
            );
        }

        let cumulativePercent = 0;
        return data.map((item, index) => {
            const percent = item.value / total;
            const startAngle = cumulativePercent * 360;
            cumulativePercent += percent;
            // Subtract a tiny amount to prevent full circle rendering issue
            const endAngle = (cumulativePercent * 360) - (percent === 1 ? 0.001 : 0);

            const getCoordinates = (angle: number) => {
                const radians = (angle - 90) * (Math.PI / 180);
                return [Math.cos(radians), Math.sin(radians)];
            };
            
            const [startX, startY] = getCoordinates(startAngle);
            const [endX, endY] = getCoordinates(endAngle);
            const largeArcFlag = percent > 0.5 ? 1 : 0;
            
            const pathData = [
                `M ${startX} ${startY}`,
                `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
            ].join(' ');

            return (
                 <path 
                    key={index} 
                    d={pathData} 
                    fill="none"
                    stroke={item.color}
                    strokeWidth="0.4"
                    className="transition-transform duration-300 hover:scale-105"
                />
            );
        });
    };

    return (
        <div className="w-full h-full flex flex-col md:flex-row items-center justify-center gap-8">
            <div className="relative w-48 h-48 md:w-56 md:h-56">
                <svg viewBox="-1.2 -1.2 2.4 2.4" className="w-full h-full">
                    {renderSlices()}
                </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                     <span className="text-3xl font-bold text-slate-800 dark:text-white">
                        {total.toLocaleString('de-DE')}
                     </span>
                     <span className="text-xs text-slate-500 dark:text-slate-400">Total Items</span>
                 </div>
            </div>
            <div className="flex flex-col gap-2 self-center w-full max-w-xs">
                {data.map((item, index) => {
                    const isDelivered = item.color === '#4ade80';
                    return (
                        <div 
                            key={index} 
                            className={`flex items-center gap-3 p-1.5 rounded-md transition-all duration-200 ${isDelivered ? 'bg-green-100 dark:bg-green-500/20 ring-1 ring-green-500/50' : ''}`}
                        >
                            {isDelivered ? (
                                <CheckCircleIcon className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                            ) : (
                                <div className="w-4 h-4 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }} />
                            )}
                            <span className={`text-sm ${isDelivered ? 'font-semibold text-slate-800 dark:text-slate-100' : 'font-medium text-slate-600 dark:text-slate-300'}`}>{item.label}</span>
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-200 ml-auto">{item.value.toLocaleString('de-DE')}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PieChart;
