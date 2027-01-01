import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const ValuePropositionSection: React.FC = () => {
  return (
    <section
      id="stage-story"
      aria-labelledby="positioning-heading"
      className="bg-white py-20 text-[#171614] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
            {/* Left Heading Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#C5A265]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A48045]">
                  Who We Are
                </span>
              </div>
              <h2
                id="positioning-heading"
                className="font-editorial text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#171614] sm:text-4xl lg:text-[2.75rem]"
              >
                Accountable Paid Search Without the Agency Overhead.
              </h2>
            </div>

            {/* Right Editorial Copy Column */}
            <div className="lg:col-span-7 space-y-6 lg:pt-6">
              <p className="text-base leading-relaxed text-[#4D4942] sm:text-lg">
                Many service businesses lose advertising budget to broad keyword
                matches, unmonitored search terms, and conversion tracking that
                cannot separate real enquiries from noise. GrowthPilot exists to
                replace guesswork with disciplined execution.
              </p>
              <p className="text-base leading-relaxed text-[#4D4942]">
                Operating independently from Kolkata, India, Abhijit Roy works
                directly with founders and service operators across the US, UK,
                Australia, Canada, Ireland, New Zealand, and India. Every account
                remains 100% client-owned, with transparent reporting tied to
                calls, WhatsApp conversations, and verified enquiry submissions.
              </p>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#171614]/10 pt-6">
                <div className="flex items-center gap-2 text-sm font-medium text-[#171614]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A265]" aria-hidden="true" />
                  <span>100% Client-Owned Accounts</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-[#171614]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0F9B84]" aria-hidden="true" />
                  <span>Zero Long-Term Lock-In</span>
                </div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A48045] hover:text-[#171614] transition-colors"
                >
                  <span>About Abhijit Roy</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
      </div>
    </section>
  );
};
