import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const boxClass = size === 'sm' ? 'w-9 h-9 rounded-lg' : 'w-11 h-11 rounded-[12px]';
  return (
    <div
      className={`${boxClass} bg-[#FFEE00] border border-[#F0DC00] flex flex-col items-center justify-center leading-none shrink-0 select-none shadow-[0_1px_2px_rgba(0,0,0,0.06)]`}
      aria-label="Logo Keren Yes Chicken"
    >
      <span className="text-[7px] font-black tracking-[0.02em] text-[#141413] leading-[1.05]">
        KEREN
      </span>
      <span className="text-[11px] font-black tracking-[-0.04em] text-[#141413] leading-[0.95]">
        YES
      </span>
      <span className="text-[5.5px] font-extrabold tracking-[0.02em] text-[#141413] leading-[1.05]">
        CHICKEN
      </span>
    </div>
  );
};
