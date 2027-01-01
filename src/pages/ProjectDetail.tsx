import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  Compass,
  Globe,
  Info,
  Layers,
  MessageCircle,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { buildProjectDetailStructuredData } from '../lib/seo';
import {
  ProjectRouteSlug,
  getProjectByRouteSlug,
  projectsData,
} from '../data/projects';
import { siteConfig } from '../data/siteConfig';
import { buildWhatsAppContactUrl } from '../lib/validation';
import { trackConversionEvent } from '../lib/analytics';

const CATEGORY_ICON_MAP = {
  'Website Architecture': Globe,
  'Landing Pages & CRO': TrendingUp,
  'Performance Marketing': Target,
  'Analytics & Strategy': BarChart3,
} as const;

export interface ProjectDetailProps {
  routeSlug: ProjectRouteSlug;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({ routeSlug }) => {
  const project = getProjectByRouteSlug(routeSlug);
  const IconComponent = CATEGORY_ICON_MAP[project.category] || Layers;

  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    `Hi GrowthPilot! I'd like to discuss a project similar to ${project.shortTitle}.`
  );

  useDocumentMeta({
    title: project.seoTitle,
    description: project.seoDescription,
    path: project.routePath,
    structuredData: buildProjectDetailStructuredData(routeSlug),
  });

  const otherProjects = projectsData.filter(
    (entry) => entry.routeSlug !== routeSlug
  );

  return (
    <div className="min-h-screen bg-[#0E0E0D] text-[#F6F4EF]">
      {/* SECTION 1: Project Header */}
      <section className="gp-charcoal-gradient border-b border-white/10 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs text-[#989286]"
          >
            <Link to="/" className="hover:text-[#F6F4EF] transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/30" aria-hidden="true" />
            <Link to="/projects" className="hover:text-[#F6F4EF] transition-colors">
              Projects
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/30" aria-hidden="true" />
            <span className="text-[#18C4A8]">{project.shortTitle}</span>
          </nav>

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/12 bg-[#141413] text-[#18C4A8]">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#C5A265]">
                  Project {project.number} · {project.category}
                </span>
                <span className="rounded-sm border border-[#18C4A8]/40 bg-[#18C4A8]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#18C4A8]">
                  {project.statusLabel}
                </span>
              </div>

              <h1 className="font-editorial text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-[#F6F4EF] sm:text-5xl lg:text-[3.35rem]">
                {project.title}
              </h1>

              <p className="max-w-[64ch] text-base leading-relaxed text-[#C5C0B5] sm:text-lg">
                {project.summary}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#C5A265] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] transition-colors hover:bg-[#D4B57E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265]"
                >
                  <span>Discuss a Similar Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/projects"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-white/20 bg-transparent px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:border-[#18C4A8]/70 hover:text-[#18C4A8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Projects</span>
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4 rounded-sm border border-white/12 bg-[#141413] p-6 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#18C4A8]">
                <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Transparency Notice</span>
              </div>
              <p className="text-xs leading-relaxed text-[#C5C0B5] sm:text-sm">
                This entry is a clearly labeled{' '}
                <strong className="text-[#F6F4EF]">{project.statusLabel}</strong>{' '}
                created to demonstrate GrowthPilot&apos;s architecture, planning,
                and measurement methodology. It does not represent a fabricated
                client engagement or verified campaign performance claim.
              </p>
              <div className="border-t border-white/10 pt-3 text-xs text-[#989286]">
                <strong className="text-[#F6F4EF]">Industry:</strong> {project.industry}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* SECTION 2: Project Overview (Two-Column Composition) */}
      <section className="border-b border-white/10 bg-[#0E0E0D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
            {/* Left: Problem & Objective */}
            <div className="rounded-sm border border-white/10 border-t-[3px] border-t-[#C5A265] bg-[#141413] p-7 sm:p-9 space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C5A265]">
                  Project Overview
                </p>
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#F6F4EF] sm:text-3xl">
                  Business Problem &amp; Objective
                </h2>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-5">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#989286]">
                  Problem Addressed
                </h3>
                <p className="text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                  {project.challenge}
                </p>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-5">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#989286]">
                  Project Objective
                </h3>
                <p className="text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                  {project.objective}
                </p>
              </div>
            </div>

            {/* Right: Architectural Solution & Considerations */}
            <div className="rounded-sm border border-white/10 border-t-[3px] border-t-[#18C4A8] bg-[#141413] p-7 sm:p-9 space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#18C4A8]">
                  Architectural Solution
                </p>
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#F6F4EF] sm:text-3xl">
                  Strategic Approach
                </h2>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-5">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#989286]">
                  Solution Blueprint
                </h3>
                <p className="text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                  {project.approach}
                </p>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-5">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#989286]">
                  Key Project Considerations
                </h3>
                <ul className="space-y-2.5 text-sm text-[#F6F4EF]/90">
                  {project.considerations.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#18C4A8]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Core Capabilities and Deliverables */}
      <section className="border-b border-white/10 bg-[#111214] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
            {/* Left: Core Architectural Capabilities */}
            <div className="space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#18C4A8]">
                Core Capabilities
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#F6F4EF]">
                Core Architectural Capabilities
              </h2>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {project.keyFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-3 py-4 text-sm text-[#F6F4EF]/90 sm:text-base">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#18C4A8]"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Measurement, Tracking & Project Deliverables */}
            <div className="space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C5A265]">
                Measurement &amp; Deliverables
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#F6F4EF]">
                Tracking &amp; Attribution Plan
              </h2>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {project.measurementPlan.map((item) => (
                  <li key={item} className="flex items-start gap-3 py-4 text-sm text-[#C5C0B5] sm:text-base">
                    <Compass
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#18C4A8]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Strategy and Execution (4-Step Layout) */}
      <section className="gp-charcoal-gradient border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C5A265]">
              Strategy &amp; Execution
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#F6F4EF] sm:text-4xl">
              Research → Planning → Architecture → Measurement
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {project.executionSteps.map((step, index) => (
              <div
                key={step.number}
                className="rounded-sm border border-white/10 bg-[#141413] p-6 space-y-3"
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border-2 font-mono text-xs font-semibold ${
                    index % 2 === 0
                      ? 'border-[#C5A265] text-[#D4B57E]'
                      : 'border-[#18C4A8] text-[#18C4A8]'
                  }`}
                >
                  {step.number}
                </span>
                <h3 className="font-editorial text-xl font-semibold text-[#F6F4EF]">
                  {step.phase}
                </h3>
                <p className="text-sm leading-relaxed text-[#C5C0B5]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: Technologies and Disciplines */}
      <section className="border-b border-white/10 bg-[#0E0E0D] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#18C4A8]">
                Disciplines Involved
              </p>
              <div className="flex flex-wrap gap-2.5">
                {project.servicesDelivered.map((svc) => (
                  <span
                    key={svc}
                    className="rounded-sm border border-[#18C4A8]/35 bg-[#141413] px-4 py-2 text-sm font-medium text-[#F6F4EF]"
                  >
                    {svc}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C5A265]">
                Technologies &amp; Capabilities
              </p>
              <div className="flex flex-wrap gap-2.5">
                {project.toolsAndDisciplines.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-sm border border-white/15 bg-[#141413] px-4 py-2 text-sm text-[#C5C0B5]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Other Projects Navigation Strip */}
          <div className="mt-14 border-t border-white/10 pt-10">
            <p className="mb-5 font-mono text-xs uppercase tracking-[0.16em] text-[#989286]">
              Explore Other Blueprints
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {otherProjects.map((item) => (
                <Link
                  key={item.id}
                  to={item.routePath}
                  className="group flex items-center justify-between rounded-sm border border-white/10 bg-[#141413] px-4 py-3 text-sm text-[#F6F4EF] transition-colors hover:border-[#18C4A8]/60"
                >
                  <span className="truncate pr-2">
                    <span className="mr-1.5 font-mono text-xs text-[#18C4A8]">
                      {item.number}
                    </span>
                    {item.shortTitle}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-[#989286] transition-transform group-hover:translate-x-0.5 group-hover:text-[#18C4A8]"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: Final CTA */}
      <section className="gp-gold-gradient py-16 text-[#171614] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#171614]/75">
                Start a Conversation
              </p>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#171614] sm:text-4xl">
                Want a Similar Architecture Built for Your Business?
              </h2>
              <p className="text-sm leading-relaxed text-[#171614]/82 sm:text-base">
                Share your industry, target locations, and website URL to
                discuss a tailored campaign, landing-page, and tracking setup.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:bg-[#262522]"
              >
                <span>Discuss a Similar Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent('whatsapp_click', {
                    contact_method: 'whatsapp',
                    event_label: `project_${routeSlug}_whatsapp`,
                  })
                }
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-[#171614]/40 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] transition-colors hover:bg-[#171614]/10"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <Link
                to="/projects"
                className="inline-flex min-h-[48px] items-center px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#171614] underline underline-offset-4 hover:opacity-80"
              >
                All Projects
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProjectDetail;
