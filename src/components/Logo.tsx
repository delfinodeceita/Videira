import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = "h-10 w-10", size }: LogoProps) {
  return (
    <svg 
      viewBox="0 0 200 200" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <defs>
        <linearGradient id="videira-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2dd4bf" /> {/* teal-400 */}
          <stop offset="35%" stopColor="#06b6d4" /> {/* cyan-500 */}
          <stop offset="70%" stopColor="#3b82f6" /> {/* blue-500 */}
          <stop offset="100%" stopColor="#7c3aed" /> {/* violet-600 */}
        </linearGradient>
      </defs>
      
      {/* Outer perfect thin circle */}
      <circle 
        cx="100" 
        cy="100" 
        r="88" 
        stroke="url(#videira-logo-gradient)" 
        strokeWidth="6" 
        fill="none" 
      />
      
      {/* Dynamic crescent elements replicating the elegant flowing vine design of the uploaded reference */}
      <g fill="url(#videira-logo-gradient)">
        {/* Top-left wing-like leaflet shape */}
        <path d="M63 52 C63 52, 94 65, 94 89 C83 80, 68 72, 63 52 Z" />
        
        {/* Upper right crescent curving towards center */}
        <path d="M133 71 C100 70, 92 103, 101 129 C92 110, 105 82, 133 71 Z" />
        
        {/* Lower left crescent swooping outwards */}
        <path d="M100 101 C68 101, 56 122, 72 136 C54 116, 75 101, 100 101 Z" />
        
        {/* Bottom crescent wrapping upwards and rightwards */}
        <path d="M91 134 C100 152, 122 153, 148 100 C138 135, 110 148, 91 134 Z" />
      </g>
    </svg>
  );
}
