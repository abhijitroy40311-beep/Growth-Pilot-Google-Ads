import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  Compass,
  Globe,
  Layers,
  MessageCircle,
  Phone,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getRouteMetaByPath } from '../lib/routeMeta';
import { buildBreadcrumbSchema } from '../lib/seo';
import { projectsData, ProjectItem } from '../data/projects';
import { siteConfig } from '../data/siteConfig';
import { buildWhatsAppContactUrl } from '../lib/validation';
import { trackConversionEvent } from '../lib/analytics';
import { scrollToTargetSmooth } from '../lib/scrollLogic';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ProjectDetailModal } from '../components/ui/ProjectDetailModal';

const CATEGORY_ICON_MAP = {
  'Website Architecture': Globe,
  'Landing Pages & CRO': TrendingUp,
  'Performance Marketing': Target,
  'Analytics & Strategy': BarChart3,
} as const;

const PROJECT_PROCESS_STEPS = [
  {
    number: '01',
    title: 'Research',
    description:
      'Audit existing pages, search intent, industry context, competitor messaging, and what makes a visitor enquire in your specific market.',
    ringClass: 'border-[#C5A265] text-[#D4B57E]',
  },
  {
    number: '02',
    title: 'Planning',
    description:
      'Map information architecture, campaign segmentation, negative keyword guardrails, deliverables, and a clean measurement plan.',
    ringClass: 'border-[#18C4A8] text-[#18C4A8]',
  },
  {
    number: '03',
    title: 'Execution',
    description:
      'Build focused landing pages, structured Google Ads campaigns, accessible forms, and consent-aware GA4 + GTM triggers.',
    ringClass: 'border-[#C5A265] text-[#D4B57E]',
  },
  {
    number: '04',
    title: 'Measurement and Improvement',
    description:
      'Verify every conversion action, review real search terms and drop-offs, and refine bids, copy, and user flows over time.',
    ringClass: 'border-[#18C4A8] text-[#18C4A8]',
  },
];

export const Projects: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage
  );

  const meta = getRouteMetaByPath('/projects')!;

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    path: '/projects',
    structuredData: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/projects' },
    ]),
  });

  return (
    <div className="min-h-screen bg-[#0E0E0D] text-[#F6F4EF]">
      {/* 1. Dark Editorial Hero */}
      <section className="gp-charcoal-gradient border-b border-white/10 pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#C5A265]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                Project Gallery · Six Reference Architectures
              </span>
            </div>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-[#F6F4EF] sm:text-5xl lg:text-[3.75rem]">
              Search Architecture, Landing Pages &amp;{' '}
              <span className="italic text-[#D4B57E]">Measurement</span>{' '}
              Blueprints.
            </h1>

            <p className="max-w-[62ch] text-base leading-relaxed text-[#C5C0B5] sm:text-lg">
              Every project below is transparently labeled as a Demonstration
              Architecture, Concept Showcase, or Reference Blueprint—showing
              real system structure, deliverables, and tracking design without
              fabricated client results or revenue claims.
            </p>
          </div>

          {/* 2. Numbered Project Navigation */}
          <nav
            aria-label="Project sections"
            className="mt-10 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-6"
          >
            {projectsData.map((project, idx) => {
              const num = String(idx + 1).padStart(2, '0');
              return (
                <a
                  key={project.id}
                  href={`#${project.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTargetSmooth(project.id, {
                      offset: window.innerWidth < 1024 ? 92 : 84,
                      duration: 580,
                      reducedMotion,
                    });
                  }}
                  className="inline-flex min-h-[40px] items-center rounded-sm border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#C5C0B5] transition-colors hover:border-[#18C4A8]/70 hover:text-[#F6F4EF] sm:text-sm"
                >
                  <span className="mr-1.5 font-mono text-[#18C4A8]">{num}.</span>
                  <span className="truncate max-w-[210px]">{project.industry}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Gold Quick Principle Strip */}
      <section aria-label="Blueprint Transparency" className="gp-gold-gradient text-[#171614]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:divide-x lg:divide-[#171614]/15">
            <div className="flex items-center gap-2.5 lg:justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#111110]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                Clearly Labeled Blueprints
              </span>
            </div>
            <div className="flex items-center gap-2.5 lg:justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0F9B84]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                No Fabricated Metrics
              </span>
            </div>
            <div className="flex items-center gap-2.5 lg:justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#111110]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                Built for Real Tracking
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Individual Project Detail Panels (Two-Column Dark Architecture) */}
      <section className="bg-[#0E0E0D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {projectsData.map((project, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            const IconComponent = CATEGORY_ICON_MAP[project.category] || Layers;
            const isEven = idx % 2 === 0;
            const topAccent = isEven ? 'border-t-[#C5A265]' : 'border-t-[#18C4A8]';
            const labelAccent = isEven ? 'text-[#C5A265]' : 'text-[#18C4A8]';

            return (
              <article
                key={project.id}
                id={project.id}
                className={`scroll-mt-24 rounded-sm border border-white/10 border-t-[3px] bg-[#141413] p-6 sm:p-10 lg:p-12 transition-colors hover:border-white/20 ${topAccent}`}
              >
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                  {/* Left Column */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/12 bg-[#0E0E0D] text-[#18C4A8]">
                        <IconComponent className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className={`font-mono text-xs font-semibold uppercase tracking-[0.16em] ${labelAccent}`}>
                        Project {num}
                      </span>
                      <span className="rounded-sm border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C5C0B5]">
                        {project.statusLabel}
                      </span>
                    </div>

                    <h2 className="font-editorial text-2xl font-semibold leading-snug text-[#F6F4EF] sm:text-3xl">
                      {project.title}
                    </h2>

                    <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#989286]">
                      {project.industry} · {project.category}
                    </p>

                    <p className="max-w-[62ch] text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                      {project.summary}
                    </p>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-sm border border-white/10 bg-[#0E0E0D] p-4 space-y-1.5">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C5A265]">
                          Objective / Challenge
                        </p>
                        <p className="text-xs leading-relaxed text-[#C5C0B5] sm:text-sm">
                          {project.challenge}
                        </p>
                      </div>

                      <div className="rounded-sm border border-white/10 bg-[#0E0E0D] p-4 space-y-1.5">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#18C4A8]">
                          Work Performed
                        </p>
                        <p className="text-xs leading-relaxed text-[#C5C0B5] sm:text-sm">
                          {project.approach}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C5A265] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] transition-colors hover:bg-[#D4B57E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265]"
                      >
                        <span>Explore Blueprint</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <Link
                        to="/contact"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-white/20 bg-transparent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:border-[#18C4A8] hover:text-[#18C4A8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
                      >
                        <span>Discuss Similar Build</span>
                      </Link>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="lg:col-span-5 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 lg:border-t-0 lg:border-l lg:border-white/10 lg:pl-8 lg:pt-0">
                    <div>
                      <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#18C4A8]">
                        Services Provided
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {project.servicesDelivered.map((svc) => (
                          <span
                            key={svc}
                            className="rounded-sm border border-white/12 bg-[#0E0E0D] px-3 py-1.5 text-xs font-medium text-[#F6F4EF]/90"
                          >
                            {svc}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-5">
                      <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A265]">
                        Key Deliverables &amp; Scope
                      </h3>
                      <ul className="mt-3 space-y-2.5 text-sm text-[#F6F4EF]/90">
                        {project.keyFeatures.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#18C4A8]"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-white/10 pt-5">
                      <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#989286]">
                        Measurement &amp; Tools Plan
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-[#C5C0B5]">
                        {project.measurementPlan.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <Compass
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A265]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 rounded-sm border border-white/8 bg-[#0E0E0D] px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[#989286]">
                        Status: {project.statusLabel}. No client performance metrics or ROAS claims are fabricated for reference blueprints.
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Project Process Section */}
      <section className="gp-charcoal-gradient border-t border-white/10 py-20 text-[#F6F4EF] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#C5A265]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                  Project Process
                </span>
              </div>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#F6F4EF] sm:text-4xl">
                From Research &amp; Blueprint to Verified Measurement.
              </h2>
              <p className="text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                Every website, campaign, and tracking architecture moves through
                four disciplined stages before and after launch.
              </p>
            </div>

            <ol className="lg:col-span-7 divide-y divide-white/12 border-y border-white/12">
              {PROJECT_PROCESS_STEPS.map((step) => (
                <li key={step.number} className="flex items-start gap-5 py-7">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-semibold ${step.ringClass}`}
                  >
                    {step.number}
                  </span>
                  <div className="space-y-1.5 pt-0.5">
                    <h3 className="font-editorial text-2xl font-semibold text-[#F6F4EF]">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#C5C0B5]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 5. Final CTA */}
      <section className="gp-gold-gradient py-16 text-[#171614] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#171614]/75">
                Start a Project
              </p>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#171614] sm:text-4xl">
                Want a Similar System Built for Your Service Business?
              </h2>
              <p className="text-sm leading-relaxed text-[#171614]/82 sm:text-base">
                Share your industry, target locations, and website URL to
                discuss a tailored campaign, landing-page, and tracking setup.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:bg-[#262522]"
                >
                  <span>Discuss Your Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappDirectHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversionEvent('whatsapp_click', {
                      contact_method: 'whatsapp',
                      event_label: 'projects_cta_whatsapp',
                    })
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-[#171614]/40 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] transition-colors hover:bg-[#171614]/10"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
              {siteConfig.contact.phone && (
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  onClick={() =>
                    trackConversionEvent('phone_click', {
                      contact_method: 'phone',
                      event_label: 'projects_cta_phone',
                    })
                  }
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#171614]/85 underline underline-offset-4 hover:text-[#171614]"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Or call {siteConfig.contact.phone}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </div>
  );
};

export default Projects;
