import React from 'react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getRouteMetaByPath } from '../lib/routeMeta';
import { siteConfig } from '../data/siteConfig';
import { EditorialEyebrow } from '../components/ui/EditorialPrimitives';

export const TermsAndConditions: React.FC = () => {
  const meta = getRouteMetaByPath('/terms-and-conditions')!;

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    path: '/terms-and-conditions',
  });

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F4F5F7] py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <EditorialEyebrow label={`Legal & Governance // ${siteConfig.brandName}`} />
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#F4F5F7]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 font-mono text-xs text-[#8890A0]">
          Last updated: December 29, 2026 &middot; Effective Year: {new Date().getFullYear()}
        </p>

        <div className="mt-10 divide-y divide-white/10 border-t border-white/10 text-sm sm:text-base text-[#A6ADBB] leading-relaxed">
          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">1. About GrowthPilot</h2>
            <p className="max-w-[65ch]">
              These Terms &amp; Conditions apply to your use of the GrowthPilot website and, where applicable, the services discussed or provided through it.
            </p>
            <p className="max-w-[65ch]">
              GrowthPilot is the name used by Abhijit Roy, an independent freelance Google Ads specialist based in Kolkata, West Bengal, India. GrowthPilot is not affiliated with, endorsed by, or an official partner of Google.
            </p>
            <p className="max-w-[65ch]">
              In these Terms, &ldquo;GrowthPilot&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; refer to Abhijit Roy operating under the GrowthPilot name. &ldquo;You&rdquo; and &ldquo;Client&rdquo; refer to a visitor, prospective customer or person or business engaging our services.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">2. Website Use</h2>
            <p className="max-w-[65ch]">
              You may use this website to learn about our services, contact us, request information and access the resources we make available.
            </p>
            <p className="max-w-[65ch]">You agree not to:</p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>Use the website for unlawful, fraudulent or misleading purposes.</li>
              <li>Attempt to disrupt, damage or gain unauthorized access to the website or its systems.</li>
              <li>Submit information that you know is false, misleading, malicious or harmful.</li>
              <li>Copy, reproduce or commercially exploit website content without permission, except where permitted by law.</li>
            </ul>
            <p className="max-w-[65ch]">
              We may update, suspend or remove website content or functionality when reasonably necessary. Website content is provided for general information and does not, by itself, constitute a binding offer to provide services.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">3. Services and Scope of Work</h2>
            <p className="max-w-[65ch]">GrowthPilot may provide services including:</p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>Google Ads campaign planning, setup and management.</li>
              <li>Pay-per-click (PPC) campaign optimization.</li>
              <li>Keyword, audience and search-term research.</li>
              <li>Lead-generation campaign support.</li>
              <li>Conversion tracking and measurement setup.</li>
              <li>Google Tag Manager and Google Analytics 4 implementation or support.</li>
              <li>Campaign performance monitoring, reporting and recommendations.</li>
            </ul>
            <p className="max-w-[65ch]">
              The exact services, deliverables, responsibilities, timelines, fees and payment arrangements for a client engagement will be described in a separate written proposal, quotation, statement of work or service agreement (&ldquo;Scope of Work&rdquo; or &ldquo;SOW&rdquo;).
            </p>
            <p className="max-w-[65ch]">
              An enquiry, discovery call, website form submission or informal discussion does not create a binding service agreement. A client engagement begins only when the relevant terms have been accepted in writing by both parties.
            </p>
            <p className="max-w-[65ch]">
              If these website Terms conflict with a signed SOW, the SOW will control for that specific engagement to the extent of the conflict.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">4. Independent Contractor Relationship</h2>
            <p className="max-w-[65ch]">
              GrowthPilot provides services as an independent service provider. Nothing in these Terms creates an employment relationship, partnership, joint venture, franchise or general agency relationship between GrowthPilot and a Client.
            </p>
            <p className="max-w-[65ch]">
              GrowthPilot does not become the Client&apos;s legal representative and cannot bind the Client to obligations with Google or any other third party.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">5. Client Responsibilities</h2>
            <p className="max-w-[65ch]">To enable the services to be performed, the Client agrees to:</p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>Provide accurate, complete and reasonably up-to-date business information.</li>
              <li>Provide timely access to relevant advertising accounts, analytics platforms, websites and other systems where required.</li>
              <li>Maintain ownership and control of its business accounts and billing arrangements unless otherwise agreed in writing.</li>
              <li>Ensure that supplied advertising claims, landing pages, offers, prices, images, testimonials and business materials are accurate and lawful.</li>
              <li>Obtain the permissions, licences and consents required for materials and personal data supplied to GrowthPilot.</li>
              <li>Review and approve campaign materials, budgets, landing pages and important recommendations when approval is requested.</li>
              <li>Respond within reasonable timeframes when information or decisions are needed.</li>
            </ul>
            <p className="max-w-[65ch]">
              GrowthPilot may rely on information supplied by the Client. Delays, inaccurate information, missing access, late approvals or changes requested by the Client may affect campaign delivery and results.
            </p>
            <p className="max-w-[65ch]">
              The Client remains responsible for its products, services, fulfilment, customer support, website content, business practices and compliance with laws and advertising-platform policies applicable to its business.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">6. Advertising Budgets and Third-Party Platforms</h2>
            <p className="max-w-[65ch]">
              Google Ads advertising spend is separate from GrowthPilot&apos;s management or service fees.
            </p>
            <p className="max-w-[65ch]">
              Where supported by the relevant platform and agreed for the engagement, the Client will pay advertising spend directly to Google or the applicable advertising platform through the Client&apos;s own billing account.
            </p>
            <p className="max-w-[65ch]">The Client is responsible for:</p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>Setting and approving its advertising budget.</li>
              <li>Paying advertising charges, taxes and other platform-billed amounts.</li>
              <li>Keeping valid billing details and payment methods on its advertising accounts.</li>
              <li>Monitoring charges made directly by third-party platforms.</li>
            </ul>
            <p className="max-w-[65ch]">
              GrowthPilot does not control Google&apos;s auctions, advertising inventory, billing systems, platform policies, account reviews, automated systems or product availability.
            </p>
            <p className="max-w-[65ch]">
              Google and other third-party services are governed by their own terms, policies and privacy practices. GrowthPilot is not responsible for changes, interruptions, suspensions, decisions or failures caused by third-party platforms, although we may provide reasonable assistance within the agreed scope.
            </p>
          </section>

          <section className="py-6 space-y-4">
            <h2 className="text-xl font-bold text-[#F4F5F7]">7. Fees, Payments, Cancellations and Refunds</h2>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">7.1 Service fees</h3>
              <p className="max-w-[65ch]">
                Management fees, project fees, milestone payments, invoicing arrangements, payment deadlines and applicable taxes will be stated in the relevant written proposal, quotation, SOW or service agreement.
              </p>
              <p className="max-w-[65ch]">
                Unless expressly included in writing, GrowthPilot&apos;s fees do not include advertising spend, third-party software, hosting, domain registration, creative production, external consultants or other third-party charges.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">7.2 Payment and overdue amounts</h3>
              <p className="max-w-[65ch]">
                The Client agrees to pay invoices in accordance with the payment terms agreed in writing.
              </p>
              <p className="max-w-[65ch]">
                If an undisputed amount remains unpaid after its agreed due date, GrowthPilot may give written notice and may pause work or account-related services until the overdue amount is resolved, subject to the applicable agreement and law.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">7.3 Cancellation and termination by the Client</h3>
              <p className="max-w-[65ch]">
                Any agreed minimum term, notice period or cancellation procedure will be stated in the applicable SOW or service agreement.
              </p>
              <p className="max-w-[65ch]">
                Where no notice period has been agreed in writing, either party may end an ongoing engagement by giving written notice. The Client remains responsible for service fees earned up to the effective termination date and any previously approved, non-cancellable third-party costs or commitments.
              </p>
              <p className="max-w-[65ch]">
                The Client should ensure that advertising budgets, account access and third-party subscriptions are reviewed when an engagement ends.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">7.4 Refunds</h3>
              <p className="max-w-[65ch]">
                Refund requests will be considered individually, taking into account the written agreement, work completed, payments already made, third-party costs and applicable law.
              </p>
              <p className="max-w-[65ch]">
                Unless required by law or expressly agreed in writing, fees for services already performed and third-party charges already incurred are not automatically refundable.
              </p>
              <p className="max-w-[65ch]">
                Nothing in these Terms removes any refund or other right that cannot lawfully be excluded.
              </p>
            </div>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">8. Advertising Results and No Guarantees</h2>
            <p className="max-w-[65ch]">
              GrowthPilot aims to improve campaign structure, measurement, targeting, efficiency and lead-generation opportunities through professional campaign management and optimization.
            </p>
            <p className="max-w-[65ch]">However, we do not guarantee:</p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>A specific number of leads, calls, enquiries, bookings or sales.</li>
              <li>A particular cost per lead, conversion rate or return on ad spend (ROAS).</li>
              <li>A particular revenue amount, profit level or business outcome.</li>
              <li>A specific advertising position, impression volume or amount of traffic.</li>
              <li>Approval, uninterrupted delivery or continued availability of any advertising account or campaign.</li>
            </ul>
            <p className="max-w-[65ch]">
              Advertising performance can be affected by factors outside our control, including competition, auction prices, market demand, seasonality, budgets, landing-page experience, website functionality, pricing, sales processes, customer response times, tracking limitations, platform changes and business conditions.
            </p>
            <p className="max-w-[65ch]">
              Any estimates, forecasts, examples or projections are illustrative and are not guarantees of future performance.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">9. Account Access, Ownership and Measurement</h2>
            <p className="max-w-[65ch]">
              Unless agreed otherwise in writing, advertising accounts, websites, analytics properties and business assets created or owned by the Client remain the Client&apos;s property.
            </p>
            <p className="max-w-[65ch]">
              GrowthPilot may receive limited access to relevant accounts and systems to perform the agreed work. The Client should provide access using appropriate platform permissions and should not share passwords where user-level access is available.
            </p>
            <p className="max-w-[65ch]">
              Conversion tracking, analytics reports and advertising-platform measurements may differ because of attribution settings, consent choices, browser restrictions, ad blockers, technical limitations, platform reporting methods and other factors. Reporting data should not be treated as a guarantee of complete or exact measurement.
            </p>
            <p className="max-w-[65ch]">
              When an engagement ends, the parties should cooperate to remove or adjust access that is no longer required, subject to any outstanding obligations.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">10. Intellectual Property</h2>
            <p className="max-w-[65ch]">
              The GrowthPilot name, website design, original website copy, branding, graphics, templates, processes and other materials created independently by GrowthPilot remain owned by GrowthPilot or the relevant rights holder, unless otherwise agreed in writing.
            </p>
            <p className="max-w-[65ch]">
              The Client retains ownership of materials, trademarks, logos, data and content supplied by the Client.
            </p>
            <p className="max-w-[65ch]">
              Ownership or permitted use of client-specific campaign deliverables, reports, creative assets and other work product will be governed by the applicable SOW. Unless otherwise agreed, any final deliverable specifically created for and paid for by the Client may be used by the Client for its business purposes. GrowthPilot retains ownership of its pre-existing tools, templates, methods, know-how and reusable materials incorporated into that work.
            </p>
            <p className="max-w-[65ch]">
              Neither party may use the other party&apos;s confidential branding or materials beyond the permissions given.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">11. Confidentiality</h2>
            <p className="max-w-[65ch]">
              Each party may receive non-public business, financial, technical or operational information from the other party during an engagement.
            </p>
            <p className="max-w-[65ch]">
              The receiving party agrees to use such information only for the relevant engagement, protect it using reasonable care and not disclose it to unauthorized persons, except where disclosure is necessary to approved service providers, professional advisers or required by law.
            </p>
            <p className="max-w-[65ch]">
              Information that is already public, independently developed or lawfully received from another source without a confidentiality restriction is not treated as confidential under this section.
            </p>
            <p className="max-w-[65ch]">
              Any additional confidentiality or data-processing requirements may be set out in a separate written agreement.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">12. Third-Party Services and External Links</h2>
            <p className="max-w-[65ch]">
              The website or services may use or refer to third-party products and services, including advertising platforms, analytics tools, website infrastructure, form-delivery services and communication platforms.
            </p>
            <p className="max-w-[65ch]">
              Third-party services are not controlled by GrowthPilot and may have their own terms, availability, charges, privacy notices and security practices.
            </p>
            <p className="max-w-[65ch]">
              Links to external websites are provided for convenience. GrowthPilot does not guarantee the accuracy, safety, availability or content of external websites.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">13. Limitation of Liability</h2>
            <p className="max-w-[65ch]">
              To the fullest extent permitted by applicable law, GrowthPilot will not be liable for indirect, incidental, special, exemplary or consequential loss, including loss of profits, revenue, anticipated savings, business opportunity, goodwill or data, arising from or related to the website or services.
            </p>
            <p className="max-w-[65ch]">
              To the fullest extent permitted by law, GrowthPilot&apos;s total aggregate liability arising out of a particular engagement will not exceed the management or service fees paid or payable to GrowthPilot under the relevant SOW during the three months immediately before the event giving rise to the claim. Advertising spend and third-party platform charges are excluded from this calculation.
            </p>
            <p className="max-w-[65ch]">
              This section does not exclude or limit liability where doing so is prohibited by law, including liability that cannot legally be excluded or limited.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">14. Indemnity</h2>
            <p className="max-w-[65ch]">
              To the extent permitted by law, the Client is responsible for claims, losses and reasonable costs arising from materials, advertising claims, products, services, instructions or business practices supplied or controlled by the Client, including claims that those materials or practices infringe third-party rights or violate applicable law.
            </p>
            <p className="max-w-[65ch]">
              This does not apply to the extent a claim is caused by GrowthPilot&apos;s own breach, negligence or misconduct.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">15. Termination and Suspension</h2>
            <p className="max-w-[65ch]">
              Either party may terminate a service engagement in accordance with the cancellation provisions in the relevant SOW or, where none are specified, by written notice as described in Section 7.
            </p>
            <p className="max-w-[65ch]">
              GrowthPilot may suspend affected services where reasonably necessary to address non-payment, unlawful or misleading content, security risks, unauthorized account activity, material breach of the agreement or a third-party platform restriction.
            </p>
            <p className="max-w-[65ch]">
              On termination, the Client must pay amounts properly due for completed work and approved non-cancellable commitments. Provisions that by their nature should continue after termination, including confidentiality, intellectual property, payment obligations and liability limitations, will continue to apply.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">16. Governing Law and Disputes</h2>
            <p className="max-w-[65ch]">
              These website Terms are governed by the laws of India, subject to any mandatory consumer or data-protection rights that apply to you under the laws of your location.
            </p>
            <p className="max-w-[65ch]">
              Subject to mandatory applicable law, courts having jurisdiction in Kolkata, West Bengal, India will have jurisdiction over disputes arising from these website Terms.
            </p>
            <p className="max-w-[65ch]">
              A separate written SOW or service agreement may contain additional dispute-resolution terms for a particular engagement.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">17. Changes to These Terms</h2>
            <p className="max-w-[65ch]">
              We may revise these Terms to reflect changes in our website, services, business practices or legal requirements.
            </p>
            <p className="max-w-[65ch]">
              The revised version will be published on this page with an updated &ldquo;Last updated&rdquo; date. Your continued use of the website after a revision does not override any rights that cannot legally be waived.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">18. Contact</h2>
            <p className="max-w-[65ch]">
              For questions about these Terms or a GrowthPilot service engagement, contact:
            </p>
            <div className="space-y-1.5">
              <p className="font-semibold text-[#F4F5F7]">Abhijit Roy | GrowthPilot</p>
              <p>
                Email:{' '}
                <a
                  href="mailto:growthpilot.agency.global@gmail.com"
                  className="text-[#18C4A8] underline underline-offset-4 hover:text-[#F4F5F7] transition-colors"
                >
                  growthpilot.agency.global@gmail.com
                </a>
              </p>
              <p>
                Phone:{' '}
                <a
                  href="tel:+918777202487"
                  className="text-[#18C4A8] underline underline-offset-4 hover:text-[#F4F5F7] transition-colors"
                >
                  +91 8777202487
                </a>
              </p>
              <p>
                WhatsApp:{' '}
                <a
                  href="https://wa.me/918777202487"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#18C4A8] underline underline-offset-4 hover:text-[#F4F5F7] transition-colors"
                >
                  https://wa.me/918777202487
                </a>
              </p>
              <p>Location: Kolkata, West Bengal, India</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
