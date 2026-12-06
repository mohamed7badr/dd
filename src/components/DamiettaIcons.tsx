import React from 'react';
import { CategoryId } from '../data/damiettaData';

export const GoldenArmchairIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="goldArmchairGrad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F4DA9B" />
        <stop offset="50%" stopColor="#CFA14E" />
        <stop offset="100%" stopColor="#8E6524" />
      </linearGradient>
    </defs>
    {/* Sculpted backrest */}
    <path
      d="M8.5 14V9.5C8.5 6.73858 10.7386 4.5 13.5 4.5H18.5C21.2614 4.5 23.5 6.73858 23.5 9.5V14"
      stroke="url(#goldArmchairGrad)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Seat cushion & armrests */}
    <path
      d="M5.5 15.5C5.5 14.3954 6.39543 13.5 7.5 13.5C8.60457 13.5 9.5 14.3954 9.5 15.5V18.5H22.5V15.5C22.5 14.3954 23.3954 13.5 24.5 13.5C25.6046 13.5 26.5 14.3954 26.5 15.5V21C26.5 22.3807 25.3807 23.5 24 23.5H8C6.61929 23.5 5.5 22.3807 5.5 21V15.5Z"
      fill="url(#goldArmchairGrad)"
      fillOpacity="0.22"
      stroke="url(#goldArmchairGrad)"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    {/* Carved wooden legs */}
    <path
      d="M9.5 23.5L8.5 27.5M22.5 23.5L23.5 27.5"
      stroke="url(#goldArmchairGrad)"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const CategoryVectorIcon: React.FC<{
  category: Exclude<CategoryId, 'all'>;
  active?: boolean;
}> = ({ category, active = false }) => {
  const strokeColor = active ? '#F5DFA7' : '#5B3721';
  const accentColor = active ? '#D9AE5B' : '#B98A3A';

  switch (category) {
    case 'bedrooms':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6" aria-hidden="true">
          <path
            d="M5 14.5V8.5C5 7.11929 6.11929 6 7.5 6H20.5C21.8807 6 23 7.11929 23 8.5V14.5"
            stroke={strokeColor}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M7.5 11.5H12.5V14.5H7.5V11.5ZM15.5 11.5H20.5V14.5H15.5V11.5Z"
            stroke={accentColor}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect
            x="3.5"
            y="14.5"
            width="21"
            height="6"
            rx="1.5"
            stroke={strokeColor}
            strokeWidth="1.7"
          />
          <path d="M5.5 20.5V23M22.5 20.5V23" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'salons':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6" aria-hidden="true">
          <path
            d="M7 13.5V9.5C7 7.29086 9.23858 5.5 14 5.5C18.7614 5.5 21 7.29086 21 9.5V13.5"
            stroke={strokeColor}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M14 5.5V4" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M4.5 14.5C4.5 13.3954 5.39543 12.5 6.5 12.5C7.60457 12.5 8.5 13.3954 8.5 14.5V16.5H19.5V14.5C19.5 13.3954 20.3954 12.5 21.5 12.5C22.6046 12.5 23.5 13.3954 23.5 14.5V19.5C23.5 20.3284 22.8284 21 22 21H6C5.17157 21 4.5 20.3284 4.5 19.5V14.5Z"
            stroke={strokeColor}
            strokeWidth="1.7"
          />
          <path d="M7 21L6 23.5M21 21L22 23.5" stroke={accentColor} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'dining':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6" aria-hidden="true">
          <path d="M4.5 13.5H23.5" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          <path d="M9.5 13.5V22.5M18.5 13.5V22.5" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M5.5 8V18M5.5 18H8.5V22.5M22.5 8V18M22.5 18H19.5V22.5"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'living':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6" aria-hidden="true">
          <rect x="6" y="8" width="16" height="7" rx="2" stroke={strokeColor} strokeWidth="1.7" />
          <path
            d="M4 13.5C4 12.6716 4.67157 12 5.5 12C6.32843 12 7 12.6716 7 13.5V15.5H21V13.5C21 12.6716 21.6716 12 22.5 12C23.3284 12 24 12.6716 24 13.5V19.5C24 20.0523 23.5523 20.5 23 20.5H5C4.44772 20.5 4 20.0523 4 19.5V13.5Z"
            stroke={strokeColor}
            strokeWidth="1.7"
          />
          <path d="M7.5 20.5V23M20.5 20.5V23" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'kids':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6" aria-hidden="true">
          <path
            d="M6.5 21V9.5C6.5 8.11929 7.61929 7 9 7H19C20.3807 7 21.5 8.11929 21.5 9.5V21"
            stroke={strokeColor}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M6.5 13.5H21.5M6.5 18.5H21.5" stroke={strokeColor} strokeWidth="1.7" />
          <path d="M10.5 10.5H13.5M10.5 15.5H13.5" stroke={accentColor} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M6.5 21V23.5M21.5 21V23.5" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'white_wood':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6" aria-hidden="true">
          {/* Raw unfinished wood frame & joinery lines */}
          <rect
            x="4.5"
            y="6.5"
            width="19"
            height="14.5"
            rx="1.5"
            stroke={strokeColor}
            strokeWidth="1.6"
          />
          <path
            d="M14 6.5V21M4.5 12H23.5"
            stroke={accentColor}
            strokeWidth="1.5"
          />
          <path
            d="M7.5 9.5H11M17 15.5H20.5M7 21V23.5M21 21V23.5"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};

export const CustomFactoryIcon: React.FC<{ active?: boolean }> = ({
  active = false,
}) => {
  const strokeColor = active ? '#F5DFA7' : '#3B2314';
  const accentColor = active ? '#F0C76E' : '#B98A3A';

  return (
    <svg viewBox="0 0 28 28" fill="none" className="w-5.5 h-5.5" aria-hidden="true">
      {/* Factory / Workshop Roof */}
      <path
        d="M4 12.5L9.5 7.5V12L15 7.5V12L20.5 7.5V22H4V12.5Z"
        stroke={strokeColor}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      {/* Precision Ruler / Custom Measure Accent */}
      <path
        d="M17.5 16.5H24V22H17.5V16.5Z"
        fill={accentColor}
        fillOpacity="0.22"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 16.5H13.5M7.5 19.5H11.5"
        stroke={accentColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const BespokeFurnitureIllustration: React.FC<{
  type: 'living' | 'kids' | 'showroom' | 'white_wood';
  titleAr: string;
}> = ({ type, titleAr }) => {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background:
          type === 'showroom'
            ? 'radial-gradient(circle at 30% 25%, #8c5c38 0%, #4b2d1b 58%, #2a180d 100%)'
            : type === 'white_wood'
              ? 'radial-gradient(circle at 50% 28%, #fbf7ef 0%, #eee2cd 62%, #dfd0b4 100%)'
              : 'radial-gradient(circle at 70% 25%, #f5ebd9 0%, #dfc9a7 60%, #c6a67b 100%)',
      }}
      role="img"
      aria-label={titleAr}
    >
      <svg
        viewBox="0 0 240 160"
        fill="none"
        className="w-4/5 h-4/5 opacity-95"
        aria-hidden="true"
      >
        {type === 'living' && (
          <>
            <ellipse cx="120" cy="134" rx="84" ry="10" fill="#5E3A22" fillOpacity="0.18" />
            {/* Modern Caramel Sofa */}
            <rect x="42" y="64" width="156" height="42" rx="14" fill="#9E6235" stroke="#4D2E1A" strokeWidth="2.5" />
            <rect x="34" y="82" width="22" height="36" rx="8" fill="#B57544" stroke="#4D2E1A" strokeWidth="2.5" />
            <rect x="184" y="82" width="22" height="36" rx="8" fill="#B57544" stroke="#4D2E1A" strokeWidth="2.5" />
            <rect x="54" y="96" width="132" height="22" rx="6" fill="#C98A56" stroke="#4D2E1A" strokeWidth="2.2" />
            <rect x="64" y="74" width="38" height="22" rx="6" fill="#EFE4D4" stroke="#7A4C2C" strokeWidth="1.5" />
            <rect x="138" y="74" width="38" height="22" rx="6" fill="#EFE4D4" stroke="#7A4C2C" strokeWidth="1.5" />
            {/* Brass legs */}
            <path d="M52 118L48 132M188 118L192 132" stroke="#D1A24B" strokeWidth="3.5" strokeLinecap="round" />
            {/* Coffee table */}
            <rect x="86" y="120" width="68" height="8" rx="4" fill="#3C2314" />
            <path d="M98 128L95 137M142 128L145 137" stroke="#D1A24B" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {type === 'kids' && (
          <>
            <ellipse cx="120" cy="136" rx="86" ry="9" fill="#5E3A22" fillOpacity="0.16" />
            {/* Wardrobe */}
            <rect x="148" y="34" width="54" height="94" rx="5" fill="#F8F1E5" stroke="#5A3921" strokeWidth="2.5" />
            <line x1="175" y1="34" x2="175" y2="128" stroke="#5A3921" strokeWidth="2" />
            <circle cx="169" cy="82" r="2.5" fill="#C9963B" />
            <circle cx="181" cy="82" r="2.5" fill="#C9963B" />
            {/* Wooden bed */}
            <rect x="38" y="68" width="102" height="58" rx="7" fill="#B6804D" stroke="#5A3921" strokeWidth="2.5" />
            <rect x="46" y="88" width="86" height="20" rx="5" fill="#FAF5EC" stroke="#7D5434" strokeWidth="1.6" />
            <rect x="52" y="78" width="28" height="12" rx="4" fill="#E3C698" stroke="#7D5434" strokeWidth="1.5" />
            <rect x="46" y="112" width="40" height="10" rx="2" fill="#8C5B33" />
            <rect x="92" y="112" width="40" height="10" rx="2" fill="#8C5B33" />
          </>
        )}
        {type === 'white_wood' && (
          <>
            <ellipse cx="120" cy="138" rx="88" ry="9" fill="#8C6D46" fillOpacity="0.16" />
            {/* Raw Unfinished Beech Wardrobe Frame */}
            <rect x="144" y="28" width="60" height="104" rx="4" fill="#F2E4CB" stroke="#8C673D" strokeWidth="2.2" />
            <line x1="174" y1="28" x2="174" y2="132" stroke="#8C673D" strokeWidth="1.8" />
            <rect x="150" y="36" width="18" height="72" rx="2" fill="none" stroke="#B68F5E" strokeWidth="1.4" />
            <rect x="180" y="36" width="18" height="72" rx="2" fill="none" stroke="#B68F5E" strokeWidth="1.4" />
            {/* Raw Unfinished Carved Bed Frame (no upholstery / no paint) */}
            <path d="M36 60C36 52 50 46 84 46C118 46 132 52 132 60V124H36V60Z" fill="#E9D5B5" stroke="#8C673D" strokeWidth="2.2" />
            <rect x="44" y="64" width="80" height="24" rx="3" fill="#F7EEDB" stroke="#B68F5E" strokeWidth="1.5" />
            {/* Slatted wood base */}
            <rect x="34" y="96" width="100" height="20" rx="3" fill="#DEC59F" stroke="#8C673D" strokeWidth="2.2" />
            <path d="M46 102H122M46 109H122" stroke="#9C7549" strokeWidth="1.4" strokeDasharray="6 4" />
            <path d="M40 116V132M128 116V132" stroke="#8C673D" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {type === 'showroom' && (
          <>
            {/* Grand arched showroom interior */}
            <path
              d="M36 142V68C36 32 76 16 120 16C164 16 204 32 204 68V142"
              stroke="#E6C378"
              strokeWidth="2.5"
              fill="#3B2314"
              fillOpacity="0.45"
            />
            <path
              d="M66 142V78C66 52 90 40 120 40C150 40 174 52 174 78V142"
              stroke="#C49A4B"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <circle cx="120" cy="48" r="10" fill="#F2D488" fillOpacity="0.25" stroke="#E8C574" strokeWidth="1.8" />
            <rect x="82" y="96" width="76" height="26" rx="6" fill="#A0673B" stroke="#E6C378" strokeWidth="1.8" />
            <line x1="36" y1="142" x2="204" y2="142" stroke="#E6C378" strokeWidth="2" />
          </>
        )}
      </svg>
    </div>
  );
};

export const InstaPayLogo: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#4B1D78" />
    <path
      d="M9 17.5L17.5 7.5L15.8 14.5H23L14.5 24.5L16.2 17.5H9Z"
      fill="#F5A623"
    />
    <path
      d="M17.5 7.5L15.8 14.5H20.5L17.5 7.5Z"
      fill="#FFFFFF"
      fillOpacity="0.45"
    />
  </svg>
);

export const VisaCardLogo: React.FC<{ className?: string }> = ({
  className = 'h-4',
}) => (
  <svg viewBox="0 0 54 18" fill="none" className={className} aria-hidden="true">
    <rect width="54" height="18" rx="4" fill="#1A1F71" />
    <text
      x="27"
      y="12.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="Arial, sans-serif"
      fontSize="9.5"
      fontWeight="900"
      fontStyle="italic"
      letterSpacing="0.8"
    >
      VISA
    </text>
  </svg>
);

export const MastercardLogo: React.FC<{ className?: string }> = ({
  className = 'h-4',
}) => (
  <svg viewBox="0 0 36 22" fill="none" className={className} aria-hidden="true">
    <rect width="36" height="22" rx="4" fill="#231F20" />
    <circle cx="14.5" cy="11" r="6" fill="#EB001B" />
    <circle cx="21.5" cy="11" r="6" fill="#F79E1B" fillOpacity="0.88" />
  </svg>
);

export const MeezaCardLogo: React.FC<{ className?: string }> = ({
  className = 'h-4',
}) => (
  <svg viewBox="0 0 54 18" fill="none" className={className} aria-hidden="true">
    <rect width="54" height="18" rx="4" fill="#1D4E89" />
    <text
      x="27"
      y="12.5"
      textAnchor="middle"
      fill="#F7D26A"
      fontFamily="Cairo, Arial, sans-serif"
      fontSize="8.5"
      fontWeight="800"
    >
      ميزة · MEEZA
    </text>
  </svg>
);

