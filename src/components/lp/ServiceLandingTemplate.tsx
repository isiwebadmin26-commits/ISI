// src/components/lp/ServiceLandingTemplate.tsx
// Conversion-optimized standalone service landing page template for ISI Security.
// Strictly preserves existing Header, Footer, colors, Inter typography, branding,
// and reuses existing ISI components (Layout, SEO, HomeCustomers, HomeStats, Certifications).

import React, { useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  MessageCircle,
  Quote,
  Star,
  ShieldCheck,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { HomeCustomers } from '@/components/HomeCustomers';
import { HomeStats } from '@/components/HomeStats';
import { Certifications } from '@/components/Certifications';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useContentProtection } from '@/hooks/useContentProtection';
import { QuickEnquiryForm } from '@/components/lp/QuickEnquiryForm';
import { type ServiceLandingPageConfig } from '@/components/lp/landingPagesData';
import { tracker } from '@/utils/marketingTracker';

interface ServiceLandingTemplateProps {
  config: ServiceLandingPageConfig;
}

const WHATSAPP_NUMBER = '917708887878';
const HOTLINE_TEL = '+917708887878';
const HOTLINE_DISPLAY = '+91 77088 87878';

export const ServiceLandingTemplate: React.FC<ServiceLandingTemplateProps> = ({ config }) => {
  useContentProtection();

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(config.whatsappPrefill)}`;

  // Track landing page view & tag Microsoft Clarity / GA4 session context
  useEffect(() => {
    tracker.track('page_view', {
      pagePath: config.slug,
      pageTitle: config.seo.title,
      leadType: 'service_landing',
      metadata: {
        service_category: config.serviceCategory,
        landing_page_name: config.landingPageName,
        phase: config.phase,
      },
    });
  }, [config.slug, config.seo.title, config.serviceCategory, config.landingPageName, config.phase]);

  // Structured Data: Service (with OfferCatalog) + FAQPage
  const structuredData = useMemo(() => {
    const canonicalUrl = `https://www.isisecurity.in${config.slug}`;
    const serviceSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: config.landingPageName,
      serviceType: config.seo.serviceType,
      description: config.seo.description,
      url: canonicalUrl,
      provider: {
        '@id': 'https://www.isisecurity.in/#organization',
      },
      areaServed: {
        '@type': 'Country',
        name: 'India',
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `${config.landingPageName} Capabilities`,
        itemListElement: config.services.map((svc, idx) => ({
          '@type': 'Offer',
          position: idx + 1,
          itemOffered: {
            '@type': 'Service',
            name: svc.title,
            description: svc.description,
          },
        })),
      },
    };

    const faqSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };

    return [serviceSchema, faqSchema];
  }, [config]);

  const scrollToForm = (ctaLocation: string) => {
    tracker.track('cta_click', {
      leadType: 'service_landing',
      metadata: {
        cta_label: config.ctaText,
        cta_location: ctaLocation,
        service_category: config.serviceCategory,
        landing_page_name: config.landingPageName,
      },
    });
    const el = document.getElementById('quick-enquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        const nameInput = document.getElementById('lp-full-name') as HTMLInputElement | null;
        nameInput?.focus({ preventScroll: true });
      }, 450);
    }
  };

  const trackWhatsAppClick = (location: string) => {
    tracker.track('whatsapp_click', {
      leadType: 'service_landing',
      metadata: {
        location,
        service_category: config.serviceCategory,
        landing_page_name: config.landingPageName,
      },
    });
  };

  const trackPhoneClick = (location: string) => {
    tracker.track('phone_click', {
      leadType: 'service_landing',
      metadata: {
        location,
        phone: HOTLINE_TEL,
        service_category: config.serviceCategory,
        landing_page_name: config.landingPageName,
      },
    });
  };

  return (
    <Layout noPadding={true}>
      <SEO
        title={config.seo.title}
        description={config.seo.description}
        keywords={config.seo.keywords}
        canonicalPath={config.slug}
        schema={structuredData}
      />

      {/* ═══════════════════════════════════════════════════════════════════════
          1. HERO SECTION + PROMINENT QUICK ENQUIRY FORM
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#081736] via-[#0e2a62] to-[#1855c2] text-white">
        {/* Background Atmospheric Image & Grid Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity pointer-events-none"
          style={{ backgroundImage: `url(${config.heroImage})` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#081736]/95 via-[#0c2352]/85 to-[#0e2a62]/75 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.28) 1px, transparent 0)',
            backgroundSize: '36px 36px',
          }}
          aria-hidden="true"
        />

        <div className="container mx-auto px-4 lg:px-8 py-12 md:py-16 lg:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Value Proposition, Proof Points, Metrics & Direct Contact */}
            <div className="lg:col-span-7 space-y-6 lg:pt-4">
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs sm:text-sm font-semibold text-blue-100">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{config.eyebrow}</span>
              </div>

              {/* Service-Specific Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight text-white">
                {config.headline}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-blue-200 to-white">
                  {config.headlineHighlight}
                </span>
              </h1>

              {/* Business Value Proposition */}
              <p className="text-base sm:text-lg text-blue-100/90 leading-relaxed max-w-2xl">
                {config.valueProposition}
              </p>

              {/* Key Value Bullets */}
              <ul className="space-y-3 pt-1">
                {config.heroBullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-white/95">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Direct Action Buttons (WhatsApp + Click-to-Call + Mobile Jump to Form) */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToForm('hero_primary_cta')}
                  className="lg:hidden min-h-[48px] px-6 py-3 bg-white text-[#0e2a62] hover:bg-blue-50 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 text-sm transition-all cursor-pointer"
                >
                  <span>{config.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('hero_whatsapp')}
                  className="min-h-[48px] px-6 py-3 bg-[#25D366] hover:bg-[#1da851] text-white font-bold rounded-xl shadow-lg shadow-green-950/30 flex items-center justify-center gap-2 text-sm transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Specialist</span>
                </a>

                <a
                  href={`tel:${HOTLINE_TEL}`}
                  onClick={() => trackPhoneClick('hero_call')}
                  className="min-h-[48px] px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold rounded-xl backdrop-blur-sm flex items-center justify-center gap-2 text-sm transition-all"
                >
                  <PhoneCall className="w-4 h-4 text-sky-300" />
                  <span>Call {HOTLINE_DISPLAY}</span>
                </a>
              </div>

              {/* Hero Quantified Metrics Strip */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-4 max-w-xl">
                {config.heroMetrics.map((metric, idx) => (
                  <div
                    key={idx}
                    className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3.5 sm:p-4"
                  >
                    <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                      {metric.value}
                    </div>
                    <div className="text-[11px] sm:text-xs text-blue-100/85 mt-1 leading-snug">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Verified Credentials Bar */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-blue-100/80 font-medium">
                <span>ISO 9001:2015 Certified</span>
                <span className="w-1 h-1 rounded-full bg-blue-300/60" />
                <span>PSARA Licensed Pan-India</span>
                <span className="w-1 h-1 rounded-full bg-blue-300/60" />
                <span>Trusted Shield Since 1985</span>
              </div>
            </div>

            {/* Right Column: Dedicated Single-Column Quick Enquiry Form */}
            <div className="lg:col-span-5 w-full">
              <QuickEnquiryForm config={config} />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. TRUSTED ENTERPRISE CLIENTS MARQUEE (REUSED EXISTING COMPONENT)
         ═══════════════════════════════════════════════════════════════════════ */}
      <HomeCustomers />

      {/* ═══════════════════════════════════════════════════════════════════════
          3. SERVICE DESCRIPTIONS & VISUAL CAPABILITY SHOWCASE
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-24 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-16">
            <span className="inline-block px-4 py-1.5 text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 rounded-full mb-4">
              {config.serviceCategory}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
              {config.servicesHeading}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              {config.servicesSubheading}
            </p>
          </div>

          {/* 6 Service Offerings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {config.services.map((service, idx) => {
              const Icon = service.icon;
              return (
                <div
                  key={idx}
                  className="group bg-card border border-border/60 rounded-2xl p-6 sm:p-7 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2.5 group-hover:text-primary transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-grow">
                    {service.description}
                  </p>
                  <ul className="space-y-2 pt-4 border-t border-border/50">
                    {service.deliverables.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs sm:text-sm text-foreground/85"
                      >
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Visual Operational Showcase Banner */}
          <div className="mt-14 lg:mt-16 rounded-2xl overflow-hidden border border-border/70 bg-secondary/40 grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 h-64 sm:h-80 lg:h-full overflow-hidden">
              <img
                src={config.showcaseImage}
                alt={config.showcaseImageAlt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-7 sm:p-10 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                Operational Excellence in Action
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-foreground leading-snug">
                {config.showcaseCaption}
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Every ISI engagement begins with a structured site risk review, clearly defined
                post orders or engineering SLAs, and transparent digital reporting tailored to your
                executive team.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Button
                  size="lg"
                  onClick={() => scrollToForm('services_showcase_cta')}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl gap-2 cursor-pointer"
                >
                  <span>{config.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <a
                  href={`tel:${HOTLINE_TEL}`}
                  onClick={() => trackPhoneClick('services_showcase_call')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:border-primary/40 text-foreground font-semibold text-sm transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-primary" />
                  <span>{HOTLINE_DISPLAY}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. ISI ENTERPRISE SCALE STATS (REUSED EXISTING COMPONENT)
         ═══════════════════════════════════════════════════════════════════════ */}
      <HomeStats hideCTA={true} />

      {/* ═══════════════════════════════════════════════════════════════════════
          5. INDUSTRY-SPECIFIC USE CASES
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-24 bg-secondary/40 border-y border-border/50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-16">
            <span className="inline-block px-4 py-1.5 text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 rounded-full mb-4">
              Industry Applications
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
              {config.useCasesHeading}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              {config.useCasesSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {config.useCases.map((useCase, idx) => {
              const Icon = useCase.icon;
              return (
                <div
                  key={idx}
                  className="bg-card border border-border/60 rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-lg hover:border-primary/40 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3.5 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-bold text-foreground">{useCase.industry}</h3>
                    </div>

                    <div className="space-y-3.5 text-sm">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                          Operational Challenge
                        </span>
                        <p className="text-muted-foreground leading-relaxed">{useCase.challenge}</p>
                      </div>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-primary block mb-1">
                          ISI Solution
                        </span>
                        <p className="text-foreground/90 leading-relaxed">{useCase.solution}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border/50 flex items-start gap-2.5 bg-primary/5 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 px-6 py-4 sm:px-8 rounded-b-2xl">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm font-semibold text-foreground">
                      <span className="text-primary">Business Outcome: </span>
                      {useCase.outcome}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          6. WHY CHOOSE ISI SECTION
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-16">
            <span className="inline-block px-4 py-1.5 text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 rounded-full mb-4">
              Why Choose ISI Security
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
              {config.whyChooseHeading}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              {config.whyChooseSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {config.whyChooseItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-card border border-border/60 rounded-2xl p-6 hover:border-primary/40 hover:shadow-md transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          7. VERIFIED CREDENTIALS & CERTIFICATIONS (REUSED EXISTING COMPONENT)
         ═══════════════════════════════════════════════════════════════════════ */}
      <Certifications />

      {/* ═══════════════════════════════════════════════════════════════════════
          8. CUSTOMER TESTIMONIALS (SERVICE-SPECIFIC)
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-24 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="inline-block px-4 py-1.5 text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 rounded-full mb-4">
              Verified Client Outcomes
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {config.testimonialsHeading}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              Trusted by enterprise leaders across manufacturing, IT/GCCs, BFSI, healthcare, and
              critical infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {config.testimonials.map((t, idx) => (
              <div
                key={idx}
                className="relative bg-card border border-border/60 rounded-2xl p-7 pt-10 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="absolute -top-5 left-7 w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
                  <Quote className="w-5 h-5" />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                      ))}
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {t.highlightMetric}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-muted-foreground italic leading-relaxed mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-5 border-t border-border/50 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-foreground">{t.author}</div>
                    <div className="text-xs text-muted-foreground">{t.company}</div>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 text-[11px] font-semibold bg-primary/10 text-primary rounded-full">
                    {t.sector}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          9. FREQUENTLY ASKED QUESTIONS (MATCHES JSON-LD FAQPage SCHEMA)
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-secondary/40 border-t border-border/50">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 rounded-full mb-4">
              <HelpCircle className="w-3.5 h-3.5" />
              Common Questions
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Frequently Asked Questions
            </h2>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {config.faqs.map((faq, idx) => (
              <AccordionItem
                key={idx}
                value={`faq-${idx}`}
                className="bg-card border border-border/70 rounded-xl px-5 sm:px-6 data-[state=open]:border-primary/40 transition-colors"
              >
                <AccordionTrigger className="text-left text-sm sm:text-base font-semibold text-foreground hover:no-underline py-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          10. STRONG FINAL CONVERSION CTA BAND
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-24 pb-24 md:pb-24 relative overflow-hidden bg-slate-900 text-white">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 2px 2px, rgba(59, 130, 246, 0.35) 1px, transparent 0)',
            backgroundSize: '40px 40px',
          }}
          aria-hidden="true"
        />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-5 leading-tight">
              {config.finalCtaHeading}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                {config.finalCtaHighlight}
              </span>
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-slate-300 mb-10 leading-relaxed">
              {config.finalCtaDescription}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 mb-8">
              <Button
                size="lg"
                onClick={() => scrollToForm('final_cta_primary')}
                className="min-h-[54px] px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base rounded-full shadow-xl shadow-primary/30 hover:scale-[1.02] transition-all gap-2 cursor-pointer"
              >
                <span>{config.ctaText}</span>
                <ArrowRight className="w-5 h-5" />
              </Button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick('final_cta_whatsapp')}
                className="min-h-[54px] px-7 bg-[#25D366] hover:bg-[#1da851] text-white font-bold text-base rounded-full shadow-lg flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                <span>WhatsApp Now</span>
              </a>

              <a
                href={`tel:${HOTLINE_TEL}`}
                onClick={() => trackPhoneClick('final_cta_call')}
                className="min-h-[54px] px-7 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-base rounded-full flex items-center justify-center gap-2 transition-all"
              >
                <PhoneCall className="w-5 h-5" />
                <span>{HOTLINE_DISPLAY}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm font-medium text-slate-400">
              <span>No obligation</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
              <span>100% Confidential B2B Assessment</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
              <span>Pan-India Deployment Across 28+ States</span>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ServiceLandingTemplate;
