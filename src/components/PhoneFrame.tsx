import React from 'react';
import { Wifi, BatteryFull } from 'lucide-react';

interface PhoneFrameProps {
  children: React.ReactNode;
  variant?: 'left' | 'right';
  darkStatusBar?: boolean;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  variant = 'left',
  darkStatusBar = false,
}) => {
  return (
    <div
      className={`relative mx-auto w-full max-w-[392px] lg:w-[376px] xl:w-[394px] h-[750px] lg:h-[768px] xl:h-[800px] rounded-[48px] p-[11px] transition-transform duration-300 ${
        variant === 'left'
          ? 'shadow-[0_38px_80px_-18px_rgba(18,10,5,0.78),0_12px_30px_-10px_rgba(195,148,74,0.22)]'
          : 'shadow-[0_38px_80px_-18px_rgba(18,10,5,0.82),0_12px_30px_-10px_rgba(214,173,96,0.26)]'
      }`}
      style={{
        background:
          'linear-gradient(145deg, #5e4330 0%, #2a1a10 38%, #1a0f09 68%, #6d4f38 100%)',
      }}
    >
      {/* Metallic outer chamfer & brass inner highlight */}
      <div
        className="relative w-full h-full rounded-[38px] overflow-hidden bg-[#FAF6F0] flex flex-col ring-1 ring-[#D7B267]/30"
        style={{
          boxShadow: 'inset 0 0 0 2px #140c07',
        }}
      >
        {/* Top Status Bar & Dynamic Island */}
        <div
          className={`relative z-30 flex items-center justify-between px-6 pt-3 pb-1.5 select-none shrink-0 ${
            darkStatusBar
              ? 'text-[#FAF6F0]'
              : 'text-[#2C1D13]'
          }`}
          dir="ltr"
        >
          <span className="text-[12px] font-semibold tracking-tight tabular-nums">
            9:41
          </span>

          {/* Dynamic Island */}
          <div className="absolute left-1/2 -translate-x-1/2 top-2.5 w-[92px] h-[24px] rounded-full bg-[#120b07] flex items-center justify-end px-2.5 shadow-inner ring-1 ring-white/10">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1f2937] ring-1 ring-white/15" />
          </div>

          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 stroke-[2.2]" />
            <BatteryFull className="w-4 h-4 stroke-[2]" />
          </div>
        </div>

        {/* Screen Viewport Content */}
        <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
          {children}
        </div>

        {/* Bottom Home Indicator */}
        <div
          className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-40 w-[112px] h-[4px] rounded-full bg-[#2C1D13]/25"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
