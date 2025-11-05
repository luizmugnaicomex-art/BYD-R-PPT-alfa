
import React from 'react';

export const FooterLogo: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        className={className} 
        viewBox="0 0 100 100" 
        fill="currentColor" 
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
    >
        <g transform="skewX(-15)">
            <rect x="30" y="10" width="15" height="80" rx="4" />
            <rect x="55" y="10" width="15" height="80" rx="4" />
        </g>
    </svg>
);
