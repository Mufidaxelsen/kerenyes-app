import React from 'react';

export const PageSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Memuat data">
      <div className="h-[132px] rounded-3xl bg-[#E7E5DE]" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-[102px] rounded-3xl bg-[#E7E5DE]" />
        <div className="h-[102px] rounded-3xl bg-[#E7E5DE]" />
      </div>
      <div className="h-[180px] rounded-3xl bg-[#E7E5DE]" />
      <div className="h-[120px] rounded-3xl bg-[#E7E5DE]" />
    </div>
  );
};
