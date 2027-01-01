import React from 'react';

const HIGHLIGHTS = [
  {
    category: 'Paid Search',
    title: 'Campaign Management',
    dotClass: 'bg-[#111110]',
  },
  {
    category: 'Efficiency',
    title: 'PPC Optimization',
    dotClass: 'bg-[#0F9B84]',
  },
  {
    category: 'Acquisition',
    title: 'Lead Generation',
    dotClass: 'bg-[#111110]',
  },
  {
    category: 'Attribution',
    title: 'Conversion Tracking',
    dotClass: 'bg-[#0F9B84]',
  },
];

export const HighlightBandSection: React.FC = () => {
  return (
    <section
      aria-label="Core Google Ads Capabilities"
      className="gp-gold-gradient text-[#171614]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 divide-y divide-[#171614]/15 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-center gap-1 px-2 py-6 sm:px-5 sm:py-7 lg:items-center lg:px-5"
            >
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171614]/70 whitespace-nowrap">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.dotClass}`}
                  />
                  <span>{item.category}</span>
                </p>
                <p className="font-editorial text-lg font-semibold leading-tight text-[#171614] whitespace-nowrap xl:text-[1.2rem]">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
