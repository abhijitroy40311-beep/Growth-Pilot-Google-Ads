import React from 'react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getRouteMetaByPath } from '../lib/routeMeta';
import { siteConfig } from '../data/siteConfig';
import { EditorialEyebrow } from '../components/ui/EditorialPrimitives';

export const PrivacyPolicy: React.FC = () => {
  const meta = getRouteMetaByPath('/privacy-policy')!;

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    path: '/privacy-policy',
  });

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F4F5F7] py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <EditorialEyebrow label={`Legal & Governance // ${siteConfig.brandName}`} />
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#F4F5F7]">
          Privacy Policy
        </h1>
        <p className="mt-3 font-mono text-xs text-[#8890A0]">
          Last updated: December 29, 2026
        </p>

        <div className="mt-10 divide-y divide-white/10 border-t border-white/10 text-sm sm:text-base text-[#A6ADBB] leading-relaxed">
          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">1. Introduction</h2>
            <p className="max-w-[65ch]">
              This Privacy Policy explains how Abhijit Roy, operating under the GrowthPilot name (&ldquo;GrowthPilot&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; or &ldquo;our&rdquo;), collects, uses, stores and shares personal information when you visit our website, contact us or interact with our services.
            </p>
            <p className="max-w-[65ch]">
              GrowthPilot is an independent freelance Google Ads service based in Kolkata, West Bengal, India.
            </p>
            <p className="max-w-[65ch]">
              This Policy applies to information collected through the GrowthPilot website, contact forms, email, telephone, WhatsApp and related business communications. Additional terms may apply when GrowthPilot provides services to a Client.
            </p>
            <p className="max-w-[65ch]">
              For website visitors and prospective clients, GrowthPilot generally determines why and how enquiry information is used. When providing services involving a Client&apos;s customer or campaign data, GrowthPilot&apos;s role may be different and may be governed by the relevant client agreement or data-processing terms.
            </p>
          </section>

          <section className="py-6 space-y-4">
            <h2 className="text-xl font-bold text-[#F4F5F7]">2. Information We Collect</h2>
            <p className="max-w-[65ch]">
              The information we collect depends on how you interact with us.
            </p>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">2.1 Information you provide</h3>
              <p className="max-w-[65ch]">
                When you submit a contact or enquiry form, request a proposal or contact us directly, we may collect:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
                <li>Your name.</li>
                <li>Your business or organization name.</li>
                <li>Your email address.</li>
                <li>Your phone number, if provided.</li>
                <li>Your business website or landing-page URL.</li>
                <li>The service you are interested in.</li>
                <li>Your approximate advertising budget or selected budget range, if provided.</li>
                <li>Your business goals, questions and message content.</li>
                <li>Information you choose to provide during email, telephone or WhatsApp conversations.</li>
              </ul>
              <p className="max-w-[65ch]">
                Our contact form includes a required checkbox relating to consent for the form enquiry to be processed and responded to. This form consent is separate from your cookie and tracking preferences.
              </p>
              <p className="max-w-[65ch]">
                Please do not submit passwords, payment-card details, government identification numbers or other sensitive information through the website contact form.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">2.2 Technical and usage information</h3>
              <p className="max-w-[65ch]">
                When you visit the website, our hosting, delivery, security and analytics systems may process technical information such as:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
                <li>IP address and approximate location derived from it.</li>
                <li>Browser type, device type and operating system.</li>
                <li>Pages viewed and interactions with website features.</li>
                <li>Referring website or source.</li>
                <li>Date, time and technical request information.</li>
                <li>Diagnostic, security and performance information.</li>
              </ul>
              <p className="max-w-[65ch]">
                The exact information collected can depend on your browser, device, website configuration and the consent choices you make.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">2.3 Cookie and consent preference information</h3>
              <p className="max-w-[65ch]">
                Our website uses a consent-management system that allows you to choose whether optional analytics and advertising technologies may be used.
              </p>
              <p className="max-w-[65ch]">
                When you make a choice, we store a preference record in your browser&apos;s local storage so the website can remember your selection. This preference record is used to remember and apply your consent choice.
              </p>
            </div>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">3. How We Use Information</h2>
            <p className="max-w-[65ch]">We may use information for the following purposes:</p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>To respond to enquiries, messages and requests for proposals.</li>
              <li>To understand your business requirements and assess whether our services are suitable.</li>
              <li>To prepare quotations, proposals and service agreements.</li>
              <li>To provide and manage agreed Google Ads, PPC, lead-generation, conversion-tracking and analytics services.</li>
              <li>To communicate about an existing or potential engagement.</li>
              <li>To operate, maintain, troubleshoot and protect the website.</li>
              <li>To understand website usage and improve website content and performance, where the relevant optional consent has been given.</li>
              <li>To measure relevant advertising and conversion activity, where the relevant optional consent has been given.</li>
              <li>To maintain business records, resolve disputes and comply with legal obligations.</li>
            </ul>
            <p className="max-w-[65ch]">
              We do not use enquiry information to make decisions about you solely through automated processing that produce legal or similarly significant effects.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">4. Legal Grounds for Processing</h2>
            <p className="max-w-[65ch]">
              Depending on your location and the applicable privacy law, we may process personal information on one or more of the following grounds:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>
                <span className="font-semibold text-[#F4F5F7]">Consent:</span> where you have chosen to submit information or have agreed to optional analytics or advertising technologies, where consent is the required basis.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Steps requested by you:</span> where processing is necessary to respond to an enquiry, prepare a proposal or take steps at your request before entering a service agreement.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Contract:</span> where processing is necessary to provide services under an agreement.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Legitimate interests or permitted business purposes:</span> where applicable law allows processing for business administration, website security, service improvement, communication and protection of legal rights, provided those interests do not override your rights.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Legal obligations:</span> where information must be retained or disclosed to comply with applicable law or a lawful request.
              </li>
            </ul>
            <p className="max-w-[65ch]">
              The applicable basis depends on the type of information, the purpose of processing and the law that applies to the particular interaction.
            </p>
          </section>

          <section className="py-6 space-y-4">
            <h2 className="text-xl font-bold text-[#F4F5F7]">5. Cookies, Local Storage and Google Consent Mode</h2>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">5.1 How our consent choices work</h3>
              <p className="max-w-[65ch]">
                Our website uses a consent banner that provides the following choices:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
                <li>
                  <span className="font-semibold text-[#F4F5F7]">Accept all:</span> allows the optional analytics and advertising categories.
                </li>
                <li>
                  <span className="font-semibold text-[#F4F5F7]">Reject non-essential:</span> keeps optional analytics and advertising categories disabled.
                </li>
                <li>
                  <span className="font-semibold text-[#F4F5F7]">Customize preferences:</span> allows you to choose analytics and advertising separately.
                </li>
              </ul>
              <p className="max-w-[65ch]">
                Necessary storage used for core website functionality and remembering your consent choice remains enabled.
              </p>
              <p className="max-w-[65ch]">
                You can reopen the consent settings using the Cookie Settings option in the website footer and change or withdraw your preferences.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">5.2 Analytics technologies</h3>
              <p className="max-w-[65ch]">
                If you enable the analytics category, we may use Google Analytics and related Google technologies through Google Tag Manager to understand website usage, evaluate performance and measure interactions.
              </p>
              <p className="max-w-[65ch]">
                Analytics information may include page views, browser or device information, referral information and relevant website interaction events.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">5.3 Advertising technologies</h3>
              <p className="max-w-[65ch]">
                If you enable the advertising category, we may use Google Ads and related advertising or measurement technologies through Google Tag Manager to measure advertising performance, attribute relevant actions and support advertising-related measurement or personalization where configured and permitted.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">5.4 Google Consent Mode v2</h3>
              <p className="max-w-[65ch]">
                Our website uses Google Consent Mode v2 signals to communicate consent choices to supported Google tags and services. These signals include:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch] font-mono text-xs sm:text-sm">
                <li>analytics_storage</li>
                <li>ad_storage</li>
                <li>ad_user_data</li>
                <li>ad_personalization</li>
              </ul>
              <p className="max-w-[65ch]">
                Optional Google consent signals are set to denied by default on a first visit before a visitor has made a choice. Google Tag Manager is not requested on a first visit until a visitor has allowed at least one optional category.
              </p>
              <p className="max-w-[65ch]">
                When you choose analytics only, advertising-related consent signals remain denied. When you choose advertising only, analytics consent remains denied. When you reject non-essential technologies, all four signals remain denied.
              </p>
              <p className="max-w-[65ch]">
                The individual tags within Google Tag Manager must also be configured to respect the relevant consent signals. The information processed by a particular tag depends on the tag, its configuration and the consent state.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">5.5 Website interaction and conversion events</h3>
              <p className="max-w-[65ch]">
                Where the relevant optional consent has been provided, the website may use event information to measure interactions such as:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
                <li>
                  <code className="text-[#F4F5F7]">generate_lead</code> &mdash; a successful contact-form enquiry.
                </li>
                <li>
                  <code className="text-[#F4F5F7]">phone_click</code> &mdash; a click on a telephone contact link.
                </li>
                <li>
                  <code className="text-[#F4F5F7]">whatsapp_click</code> &mdash; a click on a WhatsApp contact link.
                </li>
                <li>
                  <code className="text-[#F4F5F7]">email_click</code> &mdash; a click on an email contact link.
                </li>
                <li>
                  <code className="text-[#F4F5F7]">appointment_inquiry_click</code> &mdash; a click on an appointment-related enquiry action, where available.
                </li>
              </ul>
              <p className="max-w-[65ch]">
                The website is configured not to send these conversion events through its Google event-tracking function before optional consent is given, and not to queue them for later transmission if consent is granted afterward.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#F4F5F7]">5.6 Remembering and withdrawing consent</h3>
              <p className="max-w-[65ch]">
                Your consent preference is stored in your browser&apos;s local storage so the website can remember your selection on a later visit.
              </p>
              <p className="max-w-[65ch]">
                You can change or withdraw your optional choices at any time through Cookie Settings. When optional consent is withdrawn, the website updates the relevant Google consent signals to denied and attempts to remove relevant Google analytics and advertising cookies stored by the browser.
              </p>
              <p className="max-w-[65ch]">
                Cookie removal is best-effort. Some cookies or storage controlled by third parties may require separate browser or service controls to remove completely.
              </p>
              <p className="max-w-[65ch]">
                You can also manage cookies through your browser settings. Blocking all storage may affect some website functionality.
              </p>
            </div>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">6. How We Share Information</h2>
            <p className="max-w-[65ch]">
              We may share information with the following categories of service providers or recipients when necessary for the purposes explained in this Policy:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>
                <span className="font-semibold text-[#F4F5F7]">Website hosting and infrastructure providers:</span> to host, deliver, maintain and protect the website.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Form and email delivery services:</span> including EmailJS, which is used to help process and deliver contact-form submissions.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Google services:</span> including Google Tag Manager and, where enabled and permitted by your consent choices, Google Analytics and Google Ads-related services.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Communication providers:</span> when you choose to contact us through email, telephone or WhatsApp.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Professional advisers:</span> such as accountants, legal advisers or other advisers where reasonably necessary.
              </li>
              <li>
                <span className="font-semibold text-[#F4F5F7]">Authorities or other parties:</span> where disclosure is required by law, legal process or to protect rights, safety or security.
              </li>
            </ul>
            <p className="max-w-[65ch]">
              We do not sell personal information for monetary payment. Some disclosures to advertising or measurement providers may be treated as &ldquo;sharing&rdquo; or targeted advertising under certain privacy laws, depending on the services used and the applicable legal definition. Where such laws apply, the relevant legal rights and controls will be respected.
            </p>
            <p className="max-w-[65ch]">
              We do not authorize service providers to use information we provide to them for purposes unrelated to the services they perform for us, except where permitted by law or their own independent role.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">7. International Data Transfers</h2>
            <p className="max-w-[65ch]">
              GrowthPilot is based in India, but some of the service providers used to host the website, deliver forms, communicate with visitors or provide analytics and advertising services may process information in other countries.
            </p>
            <p className="max-w-[65ch]">
              As a result, information may be transferred to or accessed from countries that have different data-protection rules from your country of residence.
            </p>
            <p className="max-w-[65ch]">
              Where applicable law requires safeguards for an international transfer, we will use appropriate safeguards or another lawful transfer mechanism.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">8. Data Retention</h2>
            <p className="max-w-[65ch]">
              We keep personal information only for as long as reasonably necessary for the purposes described in this Policy, including responding to enquiries, managing client relationships, maintaining business records, resolving disputes, protecting our rights and meeting legal obligations.
            </p>
            <p className="max-w-[65ch]">Retention periods may vary depending on:</p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>The nature and sensitivity of the information.</li>
              <li>Whether an enquiry becomes a client engagement.</li>
              <li>The duration of a client relationship.</li>
              <li>Applicable legal, tax and record-keeping requirements.</li>
              <li>Whether information is needed to establish, exercise or defend a legal claim.</li>
            </ul>
            <p className="max-w-[65ch]">
              Consent preferences remain in your browser until they are changed, cleared or replaced, subject to browser and device behavior.
            </p>
            <p className="max-w-[65ch]">
              When information is no longer required, we will take reasonable steps to delete it or otherwise handle it in accordance with applicable law and our operational requirements. Copies retained in secure backups may remain until they are overwritten or removed through normal backup processes.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">9. Security</h2>
            <p className="max-w-[65ch]">
              We use reasonable technical and organizational measures intended to protect information from unauthorized access, loss, misuse, alteration or disclosure.
            </p>
            <p className="max-w-[65ch]">
              No website, internet transmission, email service or electronic storage system can be guaranteed to be completely secure. You should avoid sending sensitive information through ordinary contact forms or email.
            </p>
            <p className="max-w-[65ch]">
              If you believe that information you have submitted to us has been misused or accessed without authorization, contact us using the details in Section 15.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">10. Your Privacy Rights</h2>
            <p className="max-w-[65ch]">
              Depending on your location and the laws that apply, you may have rights to:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 max-w-[65ch]">
              <li>Request access to personal information we hold about you.</li>
              <li>Request correction of inaccurate or incomplete information.</li>
              <li>Request deletion of personal information, subject to lawful retention exceptions.</li>
              <li>Withdraw consent where processing is based on consent.</li>
              <li>Object to or request restriction of certain processing.</li>
              <li>Request a copy of information in a portable format where that right applies.</li>
              <li>Opt out of certain forms of targeted advertising, sale or sharing where applicable.</li>
              <li>Complain to a relevant data-protection or privacy regulator.</li>
            </ul>
            <p className="max-w-[65ch]">
              You may change your cookie preferences at any time through the website&apos;s Cookie Settings control.
            </p>
            <p className="max-w-[65ch]">
              To make a privacy request, email us at{' '}
              <a
                href="mailto:growthpilot.agency.global@gmail.com"
                className="text-[#18C4A8] underline underline-offset-4 hover:text-[#F4F5F7] transition-colors"
              >
                growthpilot.agency.global@gmail.com
              </a>
              . We may need to verify your identity and clarify the request before responding. We will handle requests within the time and manner required by applicable law.
            </p>
            <p className="max-w-[65ch]">
              Some rights may be limited by legal obligations, exemptions or the need to retain certain information.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">11. Region-Specific Information</h2>
            <p className="max-w-[65ch]">
              Privacy rights and obligations vary by jurisdiction. Depending on the visitor, the nature of the processing and legal applicability, relevant laws may include India&apos;s Digital Personal Data Protection Act and Rules, the UK GDPR and Privacy and Electronic Communications Regulations, the EU GDPR and applicable ePrivacy requirements, and applicable United States state privacy laws.
            </p>
            <p className="max-w-[65ch]">
              Where applicable, individuals in the European Economic Area or United Kingdom may have rights to access, correct, delete, restrict or object to certain processing, request data portability and complain to a supervisory authority.
            </p>
            <p className="max-w-[65ch]">
              Where applicable, individuals in certain United States states may have rights to know, access, correct or delete personal information and to opt out of certain targeted advertising, sale or sharing activities.
            </p>
            <p className="max-w-[65ch]">
              The rights available to you depend on the law that applies to your circumstances. This section does not claim that every listed law applies to every visitor or every GrowthPilot activity.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">12. Third-Party Websites and Services</h2>
            <p className="max-w-[65ch]">
              Our website may link to external websites or services. We do not control those websites and are not responsible for their content, security, privacy notices or practices.
            </p>
            <p className="max-w-[65ch]">
              When you follow an external link or use a third-party communication or advertising platform, that provider&apos;s own terms and privacy policy may apply.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">13. Children&apos;s Privacy</h2>
            <p className="max-w-[65ch]">
              The GrowthPilot website and services are intended for businesses and adults seeking professional advertising or marketing services. We do not knowingly seek to collect personal information from children.
            </p>
            <p className="max-w-[65ch]">
              If you believe a child has submitted personal information to us, contact us so that we can review the matter and take appropriate steps where required by law.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">14. Changes to This Privacy Policy</h2>
            <p className="max-w-[65ch]">
              We may update this Privacy Policy to reflect changes in our website, service providers, tracking technologies, business practices or legal requirements.
            </p>
            <p className="max-w-[65ch]">
              When we make changes, we will update the &ldquo;Last updated&rdquo; date at the top of this page. If a change materially affects how personal information is used, we will provide any additional notice or choice required by applicable law.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F4F5F7]">15. Contact Us</h2>
            <p className="max-w-[65ch]">
              For privacy questions, requests or concerns, contact:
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

export default PrivacyPolicy;
