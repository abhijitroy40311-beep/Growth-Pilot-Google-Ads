/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/layout/Footer';
import { ScrollProgressIndicator } from './components/animation/ScrollProgressIndicator';
import { BackToTopButton } from './components/animation/BackToTopButton';
import { WhatsAppFloatingButton } from './components/ui/WhatsAppFloatingButton';
import { CookieConsentBanner } from './components/ui/CookieConsentBanner';
import { PageTransition } from './components/animation/PageTransition';

import Home from './pages/Home';
import { Services } from './pages/Services';
import { ServiceDetail } from './pages/ServiceDetail';
import { About } from './pages/About';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetail';
import { Contact } from './pages/Contact';
import ThankYou from './pages/ThankYou';
import { FAQ } from './pages/FAQ';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { TermsAndConditions } from './pages/TermsAndConditions';
import { NotFound } from './pages/NotFound';

export function AppRoutes() {
  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[#090A0D] text-[#F4F5F7]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-[#F4F5F7] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#090A0D] focus:outline-2 focus:outline-offset-2 focus:outline-[#18C4A8]"
        >
          Skip to main content
        </a>
        <ScrollProgressIndicator />
        <Navbar />
        <main id="main-content" className="flex-1 overflow-x-clip">
          <PageTransition>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/about-us" element={<Navigate to="/about" replace />} />
              <Route path="/work" element={<Navigate to="/projects" replace />} />
              <Route path="/projects" element={<Projects />} />
              <Route
                path="/projects/apex-precision-engineering"
                element={<ProjectDetail routeSlug="apex-precision-engineering" />}
              />
              <Route
                path="/projects/veridian-specialist-clinic"
                element={<ProjectDetail routeSlug="veridian-specialist-clinic" />}
              />
              <Route
                path="/projects/northstar-commercial"
                element={<ProjectDetail routeSlug="northstar-commercial" />}
              />
              <Route
                path="/projects/solaris-commercial"
                element={<ProjectDetail routeSlug="solaris-commercial" />}
              />
              <Route
                path="/projects/vanguard-advisory"
                element={<ProjectDetail routeSlug="vanguard-advisory" />}
              />
              <Route
                path="/projects/atelier-architectural-systems"
                element={<ProjectDetail routeSlug="atelier-architectural-systems" />}
              />
              <Route path="/services" element={<Services />} />
              <Route
                path="/services/website-design-development"
                element={<ServiceDetail slug="website-design-development" />}
              />
              <Route
                path="/services/google-ads"
                element={<ServiceDetail slug="google-ads" />}
              />
              <Route
                path="/services/conversion-optimization"
                element={<ServiceDetail slug="conversion-optimization" />}
              />
              <Route
                path="/services/analytics-tracking"
                element={<ServiceDetail slug="analytics-tracking" />}
              />
              <Route
                path="/services/digital-strategy"
                element={<ServiceDetail slug="digital-strategy" />}
              />
              <Route
                path="/dental-implant-marketing"
                element={<Navigate to="/services" replace />}
              />
              <Route
                path="/dental-implant-marketing/"
                element={<Navigate to="/services" replace />}
              />
              <Route path="/contact" element={<Contact />} />
              <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
              <Route path="/thank-you" element={<ThankYou />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/faqs" element={<Navigate to="/faq" replace />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
        </main>
        <Footer />
        <BackToTopButton />
        <WhatsAppFloatingButton />
        <CookieConsentBanner />
      </div>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

// nb