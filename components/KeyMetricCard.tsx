
import React from 'react';

interface KeyMetricCardProps {
    // FIX: Specify that the icon prop's element accepts a className to resolve overload error.
    icon: React.ReactElement<{ className?: string }>;
    value: string;
    title: string;
    description: string;
    color?: 'blue' | 'green' | 'red';
}

const colorClasses = {
    blue: {
        bg: 'bg-gradient-to-br from-blue-100 to-blue-200 dark:from-[var(--byd-dark-blue)]/50 dark:to-[var(--byd-dark-blue)]/80',
        text: 'text-[var(--byd-medium-blue)] dark:text-[var(--byd-light-blue)]',
    },
    red: {
        bg: 'bg-gradient-to-br from-red-100 to-red-200 dark:from-[var(--byd-accent-red)]/40 dark:to-[var(--byd-accent-red)]/70',
        text: 'text-[var(--byd-accent-red)] dark:text-red-400',
    },
    green: {
        bg: 'bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/50 dark:to-green-900/80',
        text: 'text-green-600 dark:text-green-400',
    }
}

const KeyMetricCard: React.FC<KeyMetricCardProps> = ({ icon, value, title, description, color = 'blue' }) => {
    const { bg, text } = colorClasses[color];
    
    return (
        <div className="bg-white/50 dark:bg-slate-800/50 p-6 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center ring-1 ring-slate-900/5 dark:ring-white/10">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${bg} ${text} ring-4 ring-white/50 dark:ring-slate-900/50`}>
                {React.isValidElement(icon) && React.cloneElement(icon, { className: "w-8 h-8" })}
            </div>
            <p className={`text-5xl font-extrabold ${text}`}>{value}</p>
            <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 flex-grow">{description}</p>
        </div>
    );
};

export default KeyMetricCard;