// src/data/landing-pages-data.ts
// Complete content, conversion architecture, testimonials, FAQs, and SEO metadata
// for ISI Security's 8 dedicated service landing pages (Phases 1, 2 & 3).

import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  Wrench,
  Sparkles,
  Zap,
  Leaf,
  ClipboardCheck,
  Camera,
  Eye,
  Cpu,
  Radar,
  BellRing,
  MonitorDot,
  Shield,
  Factory,
  Lock,
  Radio,
  Truck,
  HardHat,
  Fingerprint,
  KeyRound,
  ScanFace,
  DoorClosed,
  Network,
  Server,
  Flame,
  Siren,
  ShieldAlert,
  Activity,
  HeartPulse,
  FileCheck2,
  Users,
  UserCheck,
  BadgeCheck,
  Clock,
  MapPin,
  Briefcase,
  SearchCheck,
  FileSearch,
  Scale,
  Database,
  ShieldCheck,
  Globe,
  GraduationCap,
  BookOpen,
  Award,
  Target,
  Layers,
  Headphones,
  Warehouse,
  Landmark,
  Hospital,
  ShoppingBag,
  Cpu as ChipIcon,
} from 'lucide-react';

// Verified local assets bundled by Vite
import verticalsFacilityImg from '@/assets/verticals-facility.webp';
import verticalsSurveillanceImg from '@/assets/verticals-surveillance.webp';
import heroAiDrivenImg from '@/assets/hero-ai-driven.webp';
import heroIntegrationImg from '@/assets/hero-integration.webp';
import heroSocImg from '@/assets/hero-soc.webp';
import heroVerifyImg from '@/assets/hero-verify.webp';
import aboutHeroImg from '@/assets/about-hero-bg.webp';
import aboutContentImg from '@/assets/about-content.webp';
import commandCenter1Img from '@/assets/command_center_1.webp';
import commandCenter2Img from '@/assets/command_center_2.webp';
import commandCenter3Img from '@/assets/command_center_3.webp';
import commandCenter4Img from '@/assets/command_center_4.webp';
import schoolSafety3Img from '@/assets/school_safety_3.webp';
import schoolSafety4Img from '@/assets/school_safety_4.webp';
import academyHeroImg from '@/assets/academy_hero_tech_security.jpg';
import academyWorkforceImg from '@/assets/academy_enterprise_workforce.jpg';
import solGuardingImg from '@/assets/COMPREHENSIVE SOLUTIONS/solution-img-1.png';
import solVerifyImg from '@/assets/COMPREHENSIVE SOLUTIONS/solution-img-6.png';
import solFacilityImg from '@/assets/COMPREHENSIVE SOLUTIONS/solution-img-7.png';
import solCorporateImg from '@/assets/COMPREHENSIVE SOLUTIONS/solution-img-9.png';
import solElectronicImg from '@/assets/COMPREHENSIVE SOLUTIONS/solution-img-10.png';

export type LandingPageKey =
  | 'facility-management'
  | 'cctv-video-analytics'
  | 'corporate-industrial-security'
  | 'electronic-security-access-control'
  | 'fire-safety-emergency-response'
  | 'manpower-guarding-security'
  | 'background-verification-investigation'
  | 'security-training-academy';

export interface ServiceOfferingItem {
  icon: LucideIcon;
  title: string;
  description: string;
  deliverables: string[];
}

export interface IndustryUseCaseItem {
  icon: LucideIcon;
  industry: string;
  challenge: string;
  solution: string;
  outcome: string;
}

export interface WhyChooseItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  company: string;
  sector: string;
  highlightMetric: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface ServiceLandingPageConfig {
  key: LandingPageKey;
  phase: 1 | 2 | 3;
  slug: string;
  landingPageName: string;
  serviceCategory: string;
  ctaText: string;
  eyebrow: string;
  headline: string;
  headlineHighlight: string;
  valueProposition: string;
  heroBullets: string[];
  heroMetrics: { value: string; label: string }[];
  heroImage: string;
  heroImageAlt: string;
  showcaseImage: string;
  showcaseImageAlt: string;
  showcaseCaption: string;
  formHeading: string;
  formSubheading: string;
  requirementPlaceholder: string;
  whatsappPrefill: string;
  servicesHeading: string;
  servicesSubheading: string;
  services: ServiceOfferingItem[];
  useCasesHeading: string;
  useCasesSubheading: string;
  useCases: IndustryUseCaseItem[];
  whyChooseHeading: string;
  whyChooseSubheading: string;
  whyChooseItems: WhyChooseItem[];
  testimonialsHeading: string;
  testimonials: TestimonialItem[];
  faqs: FAQItem[];
  finalCtaHeading: string;
  finalCtaHighlight: string;
  finalCtaDescription: string;
  seo: {
    title: string;
    description: string;
    keywords: string;
    serviceType: string;
  };
}

export const ALL_SERVICE_CATEGORIES: string[] = [
  'Facility Management',
  'CCTV & Digital Security Video Analytics',
  'Corporate & Industrial Security Services',
  'Electronic Security & Access Control Systems',
  'Fire Safety & Emergency Response Services',
  'Manpower, Guarding & Security Personnel',
  'Background Verification & Investigation Services',
  'Security Training & Skill Development Academy',
];

export const SERVICE_LANDING_PAGES: Record<LandingPageKey, ServiceLandingPageConfig> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 1 — 1. FACILITY MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════════════
  'facility-management': {
    key: 'facility-management',
    phase: 1,
    slug: '/facility-management',
    landingPageName: 'Facility Management',
    serviceCategory: 'Facility Management',
    ctaText: 'Get a Free Quote',
    eyebrow: 'Integrated Facility Management (IFM) • Pan-India',
    headline: 'Enterprise Facility Management That Cuts Downtime &',
    headlineHighlight: 'Elevates Workplace Uptime',
    valueProposition:
      'Unify hard technical MEP engineering, mechanized soft services, energy governance, and statutory compliance under one SLA-driven partner trusted across 28+ Indian states since 1985.',
    heroBullets: [
      '24/7 Hard FM (HVAC, Electrical, DG, BMS) & Mechanized Soft Services',
      '100% Statutory Compliance (PF, ESI, Labour Laws & ISO 9001:2015 Audits)',
      'Digital CAFM Ticketing, Preventive Maintenance & Transparent SLA Reporting',
    ],
    heroMetrics: [
      { value: '99.6%', label: 'Critical Asset Uptime' },
      { value: '22%', label: 'Avg. OPEX Reduction' },
      { value: '28+', label: 'States Covered' },
    ],
    heroImage: verticalsFacilityImg,
    heroImageAlt: 'ISI Security integrated facility management engineering and commercial campus operations',
    showcaseImage: solFacilityImg,
    showcaseImageAlt: 'Modern commercial and industrial facility maintained by ISI Facility Management teams',
    showcaseCaption: 'Unified Hard & Soft FM Operations with Real-Time SLA Dashboards',
    formHeading: 'Request Your Custom FM Proposal',
    formSubheading: 'Receive a tailored site assessment and transparent monthly cost model within 24 hours.',
    requirementPlaceholder:
      'e.g. Need Hard & Soft FM for a 150,000 sq.ft IT campus in Chennai with 24/7 MEP technicians and housekeeping.',
    whatsappPrefill:
      'Hello ISI Security Team, I would like a free quote for Integrated Facility Management services.',
    servicesHeading: 'End-to-End Hard & Soft Facility Management Capabilities',
    servicesSubheading:
      'Purpose-built operational programs combining certified technical engineers, mechanized housekeeping fleets, and predictive maintenance governance.',
    services: [
      {
        icon: Wrench,
        title: 'Hard Facility Management (MEP Engineering)',
        description:
          'Preventive and breakdown maintenance for HVAC chillers, HT/LT electrical panels, DG sets, UPS systems, plumbing, and BMS automation.',
        deliverables: [
          'Certified electricians, HVAC & MEP engineers',
          'Preventive maintenance schedules & asset tagging',
          'Sub-15-minute critical fault escalation',
        ],
      },
      {
        icon: Sparkles,
        title: 'Mechanized Soft Services & Hygiene',
        description:
          'Hospital-grade mechanized housekeeping, facade cleaning, sanitization, pantry hospitality, and waste segregation programs.',
        deliverables: [
          'Industrial scrubber-dryers & eco-certified chemicals',
          'Daily hygiene audits & washroom checklists',
          'Uniformed, police-verified housekeeping staff',
        ],
      },
      {
        icon: Zap,
        title: 'Energy, Utilities & ESG Optimization',
        description:
          'Utility metering, chiller load balancing, power factor monitoring, and water recycling management to lower utility spend.',
        deliverables: [
          'Monthly energy & water consumption reports',
          'STP/WTP plant operations & compliance logs',
          'Green building & ESG audit readiness',
        ],
      },
      {
        icon: Building2,
        title: 'Workplace, Helpdesk & Mailroom Support',
        description:
          'Front-desk concierge, meeting room orchestration, vendor coordination, and digital CAFM helpdesk management.',
        deliverables: [
          'Single-window helpdesk with SLA closure tracking',
          'Asset inventory & consumables control',
          'Executive reception & guest experience teams',
        ],
      },
      {
        icon: Leaf,
        title: 'Landscaping, Pest Control & Grounds Care',
        description:
          'End-to-end horticulture, indoor greenery upkeep, and scheduled integrated pest management for clean, safe campuses.',
        deliverables: [
          'Seasonal garden & lawn maintenance schedules',
          'Odorless, food-safe certified pest treatments',
          'Stormwater drain & exterior upkeep',
        ],
      },
      {
        icon: ClipboardCheck,
        title: 'Audit, Statutory & Vendor Compliance',
        description:
          'Zero-liability workforce administration with digital attendance, timely statutory filings, and ISO audit documentation.',
        deliverables: [
          '100% PF, ESI, Minimum Wages & Bonus compliance',
          'Biometric attendance & shift handover logs',
          'Monthly executive KPI & SLA scorecards',
        ],
      },
    ],
    useCasesHeading: 'Facility Management Tailored to Your Industry',
    useCasesSubheading:
      'Proven site playbooks built for mission-critical commercial, industrial, healthcare, and institutional facilities across India.',
    useCases: [
      {
        icon: Building2,
        industry: 'IT Parks, GCCs & Corporate Campuses',
        challenge: 'Managing 24/7 multi-shift HVAC, UPS uptime, and world-class workplace hygiene across large Grade-A towers.',
        solution: 'Dedicated Site Facility Manager, certified MEP technicians, mechanized floor care, and CAFM SLA dashboards.',
        outcome: '99.6% critical MEP uptime and measurable energy savings across multi-tenant campuses.',
      },
      {
        icon: Factory,
        industry: 'Manufacturing Plants & Industrial Estates',
        challenge: 'Zero tolerance for utility downtime, shop-floor safety hazards, and multi-contractor compliance risks.',
        solution: 'Industrial-grade utility management, heavy cleaning fleets, EHS safety protocols, and unified statutory payroll.',
        outcome: 'Zero audit non-conformities and up to 22% reduction in unplanned maintenance costs.',
      },
      {
        icon: Hospital,
        industry: 'Hospitals & Healthcare Facilities',
        challenge: 'Strict NABH infection-control protocols, critical medical gas & HVAC stability, and round-the-clock sanitation.',
        solution: 'Trained healthcare housekeeping teams, color-coded sanitization zones, and zero-downtime backup engineering.',
        outcome: 'Audit-ready NABH compliance and elevated patient & visitor hygiene ratings.',
      },
      {
        icon: Warehouse,
        industry: 'Warehouses, Logistics & Retail Malls',
        challenge: 'High footfall, heavy MHE floor wear, loading-dock lighting, and strict fire-exit housekeeping compliance.',
        solution: 'Ride-on mechanized scrubbers, rapid electrical support, waste baling, and single-vendor multi-city governance.',
        outcome: 'Consistent brand-standard presentation across distributed pan-India hubs.',
      },
    ],
    whyChooseHeading: 'Why Leading Enterprises Choose ISI for Facility Management',
    whyChooseSubheading:
      'Combine four decades of operational discipline with single-point accountability across security and facility services.',
    whyChooseItems: [
      {
        icon: ShieldCheck,
        title: 'Single Partner for FM + Security',
        description:
          'Eliminate vendor silos by unifying facility maintenance, housekeeping, and PSARA security under one accountable leadership team.',
      },
      {
        icon: ClipboardCheck,
        title: '100% Statutory Zero-Liability',
        description:
          'Transparent monthly PF, ESI, CLRA, and minimum-wage compliance packs protecting your organization from contractor liabilities.',
      },
      {
        icon: Clock,
        title: 'Guaranteed SLA & Rapid Mobilization',
        description:
          'Defined turnaround times for every preventive and reactive ticket, backed by regional backup pools across 28+ states.',
      },
      {
        icon: Wrench,
        title: 'Certified Technical Talent Pipeline',
        description:
          'In-house ISI Academy trains and certifies MEP technicians, supervisors, and mechanized housekeeping operators before deployment.',
      },
      {
        icon: Activity,
        title: 'Digital Reporting & Transparency',
        description:
          'Daily checklists, biometric muster rolls, asset health logs, and monthly executive governance reviews.',
      },
      {
        icon: Award,
        title: '40+ Years Trusted Enterprise Legacy',
        description:
          'ISO 9001:2015 certified processes trusted by Bosch, TATA, Murugappa Group, Zoho, ITC, and 500+ enterprise sites.',
      },
    ],
    testimonialsHeading: 'Verified Results From Enterprise Facility Leaders',
    testimonials: [
      {
        quote:
          'Consolidating our hard MEP maintenance and mechanized housekeeping with ISI cut our vendor management effort in half and delivered 99.7% chiller and power uptime all year.',
        author: 'Head of Administration & Facilities',
        company: 'Global Automotive & Engineering GCC',
        sector: 'Corporate / IT Park',
        highlightMetric: '99.7% Uptime',
      },
      {
        quote:
          'ISI’s statutory documentation and daily preventive maintenance checklists made our ISO and customer factory audits completely effortless across three Tamil Nadu plants.',
        author: 'Plant Operations Director',
        company: 'Tier-1 Industrial Manufacturing Group',
        sector: 'Manufacturing',
        highlightMetric: '100% Audit Score',
      },
      {
        quote:
          'From day-one mobilization to mechanized sanitation and STP upkeep, their site supervisors run our multi-specialty campus with remarkable professionalism.',
        author: 'VP – Operations',
        company: 'Leading Multi-Specialty Hospital Chain',
        sector: 'Healthcare',
        highlightMetric: '24/7 SLA Delivery',
      },
    ],
    faqs: [
      {
        question: 'Can ISI manage both Hard FM (MEP) and Soft FM (Housekeeping) under one contract?',
        answer:
          'Yes. ISI provides fully integrated facility management combining electrical, HVAC, DG, plumbing, and BMS engineering with mechanized housekeeping, pantry, landscaping, pest control, and helpdesk services under a single consolidated SLA.',
      },
      {
        question: 'How quickly can ISI mobilize a facility management team at our site?',
        answer:
          'Depending on site square footage and technical headcount, ISI conducts a technical site audit within 48 hours and completes structured mobilization—including uniformed, background-verified staff and machinery—within 7 to 15 days.',
      },
      {
        question: 'Do you provide full statutory compliance documentation every month?',
        answer:
          'Absolutely. Every monthly invoice is accompanied by verified PF challans, ESI returns, wage registers, biometric attendance summaries, and CLRA compliance records.',
      },
      {
        question: 'Which cities and states does ISI Facility Management cover?',
        answer:
          'ISI operates pan-India across 28+ states and all major Tier-1, Tier-2, and industrial corridors including Chennai, Bengaluru, Hyderabad, Mumbai, Pune, Delhi NCR, Kolkata, Coimbatore, Madurai, and Ahmedabad.',
      },
    ],
    finalCtaHeading: 'Ready to Streamline Your',
    finalCtaHighlight: 'Facility Operations?',
    finalCtaDescription:
      'Get a comprehensive site audit and customized Integrated Facility Management quote tailored to your square footage, shift pattern, and SLA targets.',
    seo: {
      title: 'Integrated Facility Management Services India | Hard & Soft FM | ISI Security',
      description:
        'Enterprise Integrated Facility Management (IFM) services across India. 24/7 MEP engineering, mechanized housekeeping, energy governance, and 100% statutory compliance by ISI Security.',
      keywords:
        'Facility Management Services India, Integrated Facility Management, Hard FM MEP Maintenance, Soft FM Housekeeping, Commercial Facility Management, Industrial Facility Management, ISI Security',
      serviceType: 'Integrated Facility Management Services',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 1 — 2. CCTV & DIGITAL SECURITY VIDEO ANALYTICS
  // ═══════════════════════════════════════════════════════════════════════════
  'cctv-video-analytics': {
    key: 'cctv-video-analytics',
    phase: 1,
    slug: '/cctv-video-analytics',
    landingPageName: 'CCTV & Digital Security Video Analytics',
    serviceCategory: 'CCTV & Digital Security Video Analytics',
    ctaText: 'Book a Live Demo',
    eyebrow: 'AI Video Analytics & 24/7 Remote Monitoring • C4i SOC',
    headline: 'Turn Passive CCTV Into',
    headlineHighlight: 'Proactive AI Threat Intelligence',
    valueProposition:
      'Upgrade existing or new IP camera networks with edge AI video analytics, ANPR, perimeter intrusion detection, PPE compliance alerts, and 24/7 C4i Command Center verification.',
    heroBullets: [
      'Real-Time AI Detection: Intrusion, Loitering, ANPR, Crowd, Fire & PPE Safety',
      '24/7 Live Remote Monitoring From ISI’s C4i Security Operations Center',
      'Works With Existing ONVIF IP Cameras or Turnkey Enterprise CCTV Rollouts',
    ],
    heroMetrics: [
      { value: '<60s', label: 'Verified Alert Response' },
      { value: '78%', label: 'Fewer False Alarms' },
      { value: '24/7', label: 'C4i SOC Monitoring' },
    ],
    heroImage: heroAiDrivenImg,
    heroImageAlt: 'AI-powered CCTV surveillance and digital security video analytics dashboard by ISI Security',
    showcaseImage: commandCenter1Img,
    showcaseImageAlt: 'ISI Security 24/7 C4i Security Operations Center monitoring live enterprise CCTV feeds',
    showcaseCaption: 'ISI 24/7 C4i Command Center — Real-Time Video Wall & AI Incident Triaging',
    formHeading: 'Book Your Live AI Video Analytics Demo',
    formSubheading: 'See live intrusion detection, ANPR, and C4i monitoring tailored to your facility cameras.',
    requirementPlaceholder:
      'e.g. 64 IP cameras across 2 warehouses in Hyderabad needing perimeter intrusion AI, ANPR gate logs, and night monitoring.',
    whatsappPrefill:
      'Hello ISI Security Team, I would like to book a live demo for CCTV & AI Video Analytics.',
    servicesHeading: 'Intelligent CCTV & Video Analytics Capabilities',
    servicesSubheading:
      'Move beyond post-incident footage playback with automated real-time threat detection, multi-site VMS dashboards, and remote SOC intervention.',
    services: [
      {
        icon: Eye,
        title: 'AI Perimeter Intrusion & Line Crossing',
        description:
          'Automated virtual tripwires, sterile-zone detection, loitering alerts, and anti-tailgating analytics with human/vehicle classification.',
        deliverables: [
          'Zero-blind-spot boundary & fence analytics',
          'Instant mobile, SOC & siren triggers',
          'Drastic false-alarm filtering (weather/animals)',
        ],
      },
      {
        icon: Camera,
        title: 'ANPR & Smart Vehicle Intelligence',
        description:
          'High-accuracy Automatic Number Plate Recognition for Indian license plates, automated boom barrier integration, and blacklist alerts.',
        deliverables: [
          'Entry/exit timestamps & dwell-time logs',
          'Whitelist/VIP & unauthorized vehicle alerting',
          'Integration with weighbridges & gate ERP',
        ],
      },
      {
        icon: MonitorDot,
        title: '24/7 C4i Remote Monitoring & Audio Deterrence',
        description:
          'Trained ISI SOC analysts verify AI alerts in real time, issue live two-way audio warnings, and dispatch QRT/local police.',
        deliverables: [
          'Round-the-clock human-verified alert triage',
          'Live PA horn voice-down deterrence',
          'Multi-site central command visibility',
        ],
      },
      {
        icon: Cpu,
        title: 'Workplace Safety, PPE & Compliance AI',
        description:
          'Computer-vision checks for helmet/vest PPE compliance, smoke/flame early detection, restricted-zone entry, and slip/fall events.',
        deliverables: [
          'Automated EHS safety violation snapshots',
          'Heatmaps & occupancy threshold monitoring',
          'Audit-ready daily safety compliance digests',
        ],
      },
      {
        icon: Server,
        title: 'Enterprise VMS, Cloud & Hybrid Storage',
        description:
          'Scalable Video Management Systems with encrypted NVR/SAN retention, camera health heartbeat monitoring, and role-based access.',
        deliverables: [
          'Automated camera offline & tamper alerts',
          '30/90/180-day compliant retention architecture',
          'Multi-branch single-pane-of-glass viewing',
        ],
      },
      {
        icon: Radar,
        title: 'Thermal, Low-Light & Drone Surveillance Integration',
        description:
          'Long-range thermal perimeter cameras and DGCA-approved aerial surveillance feeds unified inside one command interface.',
        deliverables: [
          'Zero-light thermal perimeter detection',
          'PTZ auto-tracking of detected intrusions',
          'Unified incident timeline & evidence export',
        ],
      },
    ],
    useCasesHeading: 'Where AI Video Analytics Delivers Immediate ROI',
    useCasesSubheading:
      'Engineered to reduce shrinkage, lower overnight guarding spend, and accelerate verified incident response across high-value environments.',
    useCases: [
      {
        icon: Warehouse,
        industry: 'Warehouses, Dark Stores & Supply Chains',
        challenge: 'High night-time shrinkage, dock pilferage, and multi-acre blind spots across distributed logistics hubs.',
        solution: 'AI dock analytics, ANPR truck verification, thermal perimeter tripwires, and 24/7 C4i live remote guarding.',
        outcome: 'Up to 35% security cost optimization and verifiable chain-of-custody video logs.',
      },
      {
        icon: Landmark,
        industry: 'BFSI Branches, ATMs & Currency Chests',
        challenge: 'Strict RBI surveillance uptime mandates, ATM tampering risks, and multi-branch video audit burdens.',
        solution: 'Camera health monitoring, vault/lobby loitering AI, panic-button video pop-ups, and central SOC escalation.',
        outcome: '99.8% camera uptime compliance and sub-60-second anomaly escalation.',
      },
      {
        icon: Factory,
        industry: 'Manufacturing Plants & Refineries',
        challenge: 'Ensuring shop-floor PPE compliance, hazardous-zone isolation, and perimeter safety across vast plant acreage.',
        solution: 'Edge AI PPE detection, early smoke/flame vision alerts, and integrated thermal perimeter monitoring.',
        outcome: 'Proactive EHS hazard prevention and automated daily safety reports for plant heads.',
      },
      {
        icon: ShoppingBag,
        industry: 'Retail Chains, Campuses & Corporate Parks',
        challenge: 'Tracking visitor flow, parking security, tailgating, and after-hours intrusion across dozens of locations.',
        solution: 'Unified multi-site VMS, footfall analytics, ANPR parking automation, and mobile executive dashboards.',
        outcome: 'Centralized oversight across all branches from a single pane of glass.',
      },
    ],
    whyChooseHeading: 'Why Enterprises Deploy CCTV & Video Analytics With ISI',
    whyChooseSubheading:
      'Software alerts alone cannot stop an incident—ISI fuses cutting-edge AI analytics with live C4i analysts and pan-India ground response.',
    whyChooseItems: [
      {
        icon: MonitorDot,
        title: 'Backed by Live 24/7 C4i Command Center',
        description:
          'Every critical AI trigger is verified by trained ISI SOC operators—eliminating alert fatigue for your internal teams.',
      },
      {
        icon: Cpu,
        title: 'Retrofit Your Existing IP Cameras',
        description:
          'Activate AI video analytics on your current ONVIF-compatible cameras via edge appliances—no rip-and-replace required.',
      },
      {
        icon: ShieldCheck,
        title: 'Privacy-First & DPDP Compliant',
        description:
          'On-premise edge processing, encrypted streams, role-based access control, and configurable auto-retention policies.',
      },
      {
        icon: BellRing,
        title: 'Sub-60-Second Incident Escalation',
        description:
          'Automated alerts trigger live audio deterrence, on-ground patrol dispatch, and structured incident reports with video clips.',
      },
      {
        icon: Layers,
        title: 'Vendor-Agnostic Systems Integration',
        description:
          'Seamless integration with Hikvision, Axis, Bosch, Dahua, Honeywell, Milestone, and enterprise access control platforms.',
      },
      {
        icon: Wrench,
        title: 'Comprehensive Pan-India AMC & Uptime SLA',
        description:
          'Proactive camera health heartbeat alerts and nationwide field engineering teams ensuring uninterrupted surveillance.',
      },
    ],
    testimonialsHeading: 'Trusted by CISOs & Security Heads Across India',
    testimonials: [
      {
        quote:
          'ISI connected 400+ cameras across our regional branches into their C4i SOC with live health monitoring and intrusion AI. False alerts dropped overnight and compliance audits became instant.',
        author: 'Chief Security Officer',
        company: 'Leading Private Sector Bank',
        sector: 'BFSI',
        highlightMetric: '99.8% Camera Uptime',
      },
      {
        quote:
          'Deploying ISI’s ANPR and perimeter video analytics across our logistics parks gave us complete gate auditability and cut unauthorized overnight access incidents to zero.',
        author: 'VP – Supply Chain Security',
        company: 'Pan-India Warehousing & 3PL Leader',
        sector: 'Logistics',
        highlightMetric: 'Zero Breaches',
      },
      {
        quote:
          'The live PPE and restricted-zone video analytics dashboard transformed our factory EHS reviews. We now catch safety deviations in seconds rather than after an incident.',
        author: 'Head of Safety & Security',
        company: 'Precision Automotive Manufacturer',
        sector: 'Manufacturing',
        highlightMetric: '78% Faster Alerts',
      },
    ],
    faqs: [
      {
        question: 'Can ISI add AI video analytics to our existing CCTV cameras?',
        answer:
          'Yes. Our edge AI appliances and cloud/hybrid VMS integrate with virtually any ONVIF/RTSP IP camera brand, letting you enable intrusion detection, ANPR, crowd, and PPE analytics without replacing functional hardware.',
      },
      {
        question: 'What happens when an AI alert is triggered at night?',
        answer:
          'Alerts immediately pop up inside ISI’s 24/7 C4i Command Center. A trained SOC analyst visually verifies the feed within seconds, activates live audio deterrence if configured, notifies your escalation contacts, and dispatches QRT or local authorities.',
      },
      {
        question: 'How accurate is ISI’s ANPR for Indian vehicle license plates?',
        answer:
          'Our ANPR engines are specifically tuned for Indian HSRP and standard commercial/private plates under day, night, headlight-glare, and monsoon conditions, integrating directly with boom barriers and visitor logs.',
      },
      {
        question: 'What will be covered during the Live Demo?',
        answer:
          'Our solution architect conducts a 30-minute live walkthrough of real-time intrusion detection, ANPR logging, PPE safety alerts, multi-site VMS health monitoring, and a live look at our C4i monitoring workflows.',
      },
    ],
    finalCtaHeading: 'Experience Real-Time',
    finalCtaHighlight: 'AI Video Intelligence Live',
    finalCtaDescription:
      'Schedule a personalized live demo with our Surveillance Solutions Architect and see how AI analytics can modernize your existing or new CCTV network.',
    seo: {
      title: 'CCTV & AI Video Analytics Solutions India | 24/7 Remote Monitoring | ISI Security',
      description:
        'Transform enterprise CCTV with AI video analytics, ANPR, perimeter intrusion detection, PPE safety monitoring, and 24/7 C4i Command Center verification by ISI Security.',
      keywords:
        'CCTV Video Analytics India, AI Surveillance System, ANPR Camera Solutions, Remote CCTV Monitoring SOC, Enterprise Video Management System, Perimeter Intrusion Analytics, ISI Security',
      serviceType: 'CCTV & Digital Security Video Analytics',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 1 — 3. CORPORATE & INDUSTRIAL SECURITY SERVICES
  // ═══════════════════════════════════════════════════════════════════════════
  'corporate-industrial-security': {
    key: 'corporate-industrial-security',
    phase: 1,
    slug: '/corporate-industrial-security',
    landingPageName: 'Corporate & Industrial Security Services',
    serviceCategory: 'Corporate & Industrial Security Services',
    ctaText: 'Request Security Assessment',
    eyebrow: 'Corporate & Industrial Protection • PSARA Tier-1 Certified',
    headline: 'End-to-End Corporate & Industrial Security Built for',
    headlineHighlight: 'Zero Operational Disruption',
    valueProposition:
      'Safeguard corporate headquarters, GCCs, manufacturing plants, SEZs, and critical infrastructure with intelligence-led threat assessments, disciplined guarding forces, and tech-enabled perimeter control.',
    heroBullets: [
      'Comprehensive Site Vulnerability Audits & Custom Security Blueprints',
      'PSARA-Licensed Corporate & Industrial Guarding + Command Center Oversight',
      'Strict Gate Control, Material Movement Auditing & Executive Protection',
    ],
    heroMetrics: [
      { value: '40+', label: 'Years Protecting Industry' },
      { value: '500+', label: 'Enterprise Clients' },
      { value: '100%', label: 'PSARA & Statutory Compliant' },
    ],
    heroImage: aboutHeroImg,
    heroImageAlt: 'ISI Security corporate and industrial facility protection operations across India',
    showcaseImage: solCorporateImg,
    showcaseImageAlt: 'Integrated multi-site corporate campus and industrial plant security integration by ISI',
    showcaseCaption: 'Unified Physical Guarding, Material Control & Command Oversight for Enterprises',
    formHeading: 'Request a Site Security Assessment',
    formSubheading: 'Our senior risk specialist will evaluate your premises and deliver a structured protection roadmap.',
    requirementPlaceholder:
      'e.g. Need corporate campus security and material gate control for our manufacturing unit in Sriperumbudur (3 shifts).',
    whatsappPrefill:
      'Hello ISI Security Team, I would like to request a Corporate & Industrial Security Assessment.',
    servicesHeading: 'Comprehensive Corporate & Industrial Security Programs',
    servicesSubheading:
      'Structured multi-layer defense designed to protect personnel, intellectual property, inventory, and uninterrupted business continuity.',
    services: [
      {
        icon: Shield,
        title: 'Corporate Campus & HQ Security',
        description:
          'Polished front-desk security officers, executive floor protection, digital visitor management, and women-safety escort protocols.',
        deliverables: [
          'Soft-skills trained corporate security executives',
          'Reception & VIP access coordination',
          '24/7 incident logging & shift handovers',
        ],
      },
      {
        icon: Factory,
        title: 'Industrial Plant & Perimeter Defense',
        description:
          'Multi-tier industrial guarding for factories, refineries, SEZs, and power plants with strict shift-change and boundary patrols.',
        deliverables: [
          'GPS-verified guard tour patrol monitoring',
          'Perimeter watchtowers & mobile QRT patrols',
          'Hazardous-zone & EHS access enforcement',
        ],
      },
      {
        icon: Truck,
        title: 'Material Gate Control & Anti-Pilferage',
        description:
          'Rigorous inward/outward consignment verification, weighbridge checks, seal inspection, and vehicle frisking to eliminate shrinkage.',
        deliverables: [
          'Digital gate-pass & GRN cross-verification',
          'Inbound/outbound truck & scrap audits',
          'Zero-leakage inventory custody SOPs',
        ],
      },
      {
        icon: HardHat,
        title: 'Labour Unrest & Continuity Risk Management',
        description:
          'Proactive intelligence monitoring, de-escalation trained response teams, and authority-coordinated business continuity plans.',
        deliverables: [
          'Strike & perimeter contingency planning',
          'Local police & district liaison readiness',
          'Rapid reserve force mobilization',
        ],
      },
      {
        icon: Radio,
        title: 'Integrated Security Operations & QRT',
        description:
          'Convergence of on-site guards, CCTV/access control rooms, and regional Quick Response Teams under unified KPIs.',
        deliverables: [
          'Dedicated site command room operators',
          'Quarterly surprise night checks & mock drills',
          'Real-time escalation to ISI regional hubs',
        ],
      },
      {
        icon: ClipboardCheck,
        title: 'Threat Vulnerability & Compliance Audits',
        description:
          'End-to-end physical risk assessments aligned with ISO 27001, C-TPAT, TAPA, AEO, and corporate governance standards.',
        deliverables: [
          'Color-coded risk matrix & blind-spot report',
          'Post-order optimization & cost modeling',
          'Audit readiness for global buyer inspections',
        ],
      },
    ],
    useCasesHeading: 'Proven Industrial & Corporate Security Deployments',
    useCasesSubheading:
      'Specialized SOPs built around the unique threat profiles of India’s core economic sectors.',
    useCases: [
      {
        icon: Factory,
        industry: 'Automotive, Heavy Engineering & Pharma Plants',
        challenge: 'Protecting high-value raw materials, tooling, cleanrooms, and thousands of contract workers across 3 shifts.',
        solution: 'Strict gate-pass auditing, biometric contractor screening, GPS perimeter tours, and night-shift QRT oversight.',
        outcome: 'Measurable drop in material pilferage and seamless C-TPAT / global buyer audit clearance.',
      },
      {
        icon: Building2,
        industry: 'GCCs, IT Parks & Corporate Towers',
        challenge: 'Delivering warm corporate hospitality alongside strict tailgating prevention, ISO 27001 physical controls, and night-shift employee safety.',
        solution: 'Articulate corporate security officers, visitor badge verification, control-room monitoring, and safe-escort SOPs.',
        outcome: 'High employee safety satisfaction and zero unauthorized floor access incidents.',
      },
      {
        icon: Warehouse,
        industry: 'SEZs, Ports & Industrial Logistics Parks',
        challenge: 'Controlling hundreds of daily commercial vehicles, container seals, and vast open perimeters.',
        solution: 'Dedicated vehicle-bay inspection teams, ANPR gate logs, and hybrid physical + electronic perimeter defense.',
        outcome: 'Faster lawful vehicle turnaround paired with airtight cargo accountability.',
      },
      {
        icon: Landmark,
        industry: 'Energy, Utilities & Critical Infrastructure',
        challenge: '24/7 protection of remote substations, solar/wind parks, and telecom/data facilities against sabotage and copper theft.',
        solution: 'Ex-servicemen supervised guarding units, remote C4i surveillance backup, and rapid mobile patrol sweeps.',
        outcome: 'Uninterrupted operational continuity across remote multi-state sites.',
      },
    ],
    whyChooseHeading: 'Why Fortune 500 & Indian Conglomerates Trust ISI',
    whyChooseSubheading:
      'Four decades of industrial protection leadership backed by disciplined leadership, ex-defense supervision, and ironclad governance.',
    whyChooseItems: [
      {
        icon: Award,
        title: '40+ Years of Industrial Pedigree',
        description:
          'Founded in 1985 to protect India’s largest industrial groups—deep institutional expertise in complex plant environments.',
      },
      {
        icon: BadgeCheck,
        title: 'Ex-Defense & Veteran Field Leadership',
        description:
          'Operations overseen by experienced ex-armed forces and police officers enforcing military-grade discipline and SOP rigor.',
      },
      {
        icon: ShieldCheck,
        title: 'Multi-State PSARA & ISO 9001:2015',
        description:
          'Full pan-India licensing and zero-default statutory compliance across PF, ESI, bonus, gratuity, and labor regulations.',
      },
      {
        icon: Globe,
        title: 'Pan-India Footprint Across 28+ States',
        description:
          'Standardize your security posture across every factory, regional office, and warehouse under one central national account team.',
      },
      {
        icon: Activity,
        title: 'Tech-Augmented Accountability',
        description:
          'Digital biometric muster, GPS patrol verification, mobile incident reporting, and surprise night-audit logs.',
      },
      {
        icon: Clock,
        title: 'Rapid Surge & Contingency Readiness',
        description:
          'Immediate reserve manpower and QRT mobilization during plant turnarounds, VIP visits, AGMs, or heightened risk periods.',
      },
    ],
    testimonialsHeading: 'Trusted by India’s Premier Corporate & Industrial Groups',
    testimonials: [
      {
        quote:
          'ISI has secured our manufacturing plants and material gates for years. Their discipline during shift changes and thorough inward/outward checks significantly reduced shrinkage.',
        author: 'VP – Manufacturing & Plant Head',
        company: 'Leading Diversified Industrial Conglomerate',
        sector: 'Manufacturing',
        highlightMetric: 'Multi-Year Partner',
      },
      {
        quote:
          'Their corporate security team strikes the exact balance between courteous executive hospitality and strict ISO 27001 physical access compliance across our tech campus.',
        author: 'Director – Workplace & Security',
        company: 'Fortune 500 Global Capability Center',
        sector: 'GCC / IT Park',
        highlightMetric: '100% ISO Compliance',
      },
      {
        quote:
          'When we expanded into three new states, ISI’s national operations team conducted thorough threat assessments and mobilized compliant teams ahead of plant commissioning.',
        author: 'Head of Corporate Security',
        company: 'Major FMCG & Packaging Enterprise',
        sector: 'Industrial',
        highlightMetric: 'Pan-India Scale',
      },
    ],
    faqs: [
      {
        question: 'What is included in ISI’s Corporate & Industrial Security Assessment?',
        answer:
          'Our senior security auditor reviews your perimeter vulnerabilities, entry/exit gates, material movement flow, lighting and CCTV blind spots, emergency protocols, and post-deployment efficiency, delivering an actionable risk blueprint.',
      },
      {
        question: 'Can ISI secure multiple plants and corporate offices across different Indian states?',
        answer:
          'Yes. With active presence across 28+ states and regional command offices, ISI manages national multi-site contracts with unified SLA reporting and a single key account director.',
      },
      {
        question: 'How does ISI ensure zero material pilferage at industrial gates?',
        answer:
          'We combine strict SOPs—blind-count verification, vehicle cab/undercarriage checks, seal integrity logs, and supervisor cross-checks—with optional digital gate-pass and ANPR camera integration.',
      },
      {
        question: 'Are your security officers compliant with C-TPAT, ISO 27001, and PSARA norms?',
        answer:
          'Yes. All personnel are police-verified, trained under PSARA standards, and briefed on site-specific ISO 27001, C-TPAT, TAPA, and EHS requirements prior to deployment.',
      },
    ],
    finalCtaHeading: 'Strengthen Your Corporate &',
    finalCtaHighlight: 'Industrial Risk Posture',
    finalCtaDescription:
      'Request an on-site security vulnerability assessment from ISI’s senior risk leadership and receive a customized deployment blueprint.',
    seo: {
      title: 'Corporate & Industrial Security Services India | PSARA Certified | ISI Security',
      description:
        'Enterprise corporate campus and industrial plant security across 28+ Indian states. Site risk assessments, material gate control, PSARA-certified guarding, and 24/7 command oversight by ISI Security.',
      keywords:
        'Corporate Security Services India, Industrial Security Services, Factory Security Agency, Plant Perimeter Security, Material Gate Control, PSARA Security Company, ISI Security',
      serviceType: 'Corporate & Industrial Security Services',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 2 — 4. ELECTRONIC SECURITY & ACCESS CONTROL SYSTEMS
  // ═══════════════════════════════════════════════════════════════════════════
  'electronic-security-access-control': {
    key: 'electronic-security-access-control',
    phase: 2,
    slug: '/electronic-security-access-control',
    landingPageName: 'Electronic Security & Access Control Systems',
    serviceCategory: 'Electronic Security & Access Control Systems',
    ctaText: 'Get a Consultation',
    eyebrow: 'Electronic Security & Integrated Access Control • Enterprise Turnkey',
    headline: 'Precision Electronic Security &',
    headlineHighlight: 'Zero-Trust Physical Access Control',
    valueProposition:
      'Design, integrate, and maintain enterprise biometric access control, turnstiles, boom barriers, perimeter intrusion sensors, and unified PSIM/BMS platforms with nationwide AMC support.',
    heroBullets: [
      'Biometric, Facial Recognition, RFID & Mobile Credential Access Control',
      'Flap Barriers, Tripod Turnstiles, Boom Barriers, UVSS & Bollards',
      'End-to-End Turnkey Design, Installation, IT/HRMS Integration & AMC',
    ],
    heroMetrics: [
      { value: '100%', label: 'Zero-Tailgating Control' },
      { value: '24/7', label: 'Pan-India AMC Support' },
      { value: 'ISO 27001', label: 'Audit-Ready Logs' },
    ],
    heroImage: heroIntegrationImg,
    heroImageAlt: 'Electronic security systems integration and biometric access control by ISI Security',
    showcaseImage: solElectronicImg,
    showcaseImageAlt: 'Integrated AI electronic security sensors, access barriers, and command platform',
    showcaseCaption: 'Unified Electronic Security Architecture — From Perimeter Barriers to Server Room Biometrics',
    formHeading: 'Get an Electronic Security Consultation',
    formSubheading: 'Speak with our systems integration engineers for BOQ design, architecture, and turnkey pricing.',
    requirementPlaceholder:
      'e.g. Need facial recognition access control for 18 doors, 4 flap barriers, visitor management, and HRMS sync in Bengaluru.',
    whatsappPrefill:
      'Hello ISI Security Team, I would like a consultation on Electronic Security & Access Control Systems.',
    servicesHeading: 'Turnkey Electronic Security & Access Control Portfolio',
    servicesSubheading:
      'Architected, installed, and supported by certified ISI systems engineers for seamless convergence with your enterprise IT and HR infrastructure.',
    services: [
      {
        icon: ScanFace,
        title: 'Biometric, Facial & Mobile Access Control',
        description:
          'Touchless facial recognition, multi-factor smart cards, encrypted RFID, and mobile NFC credentials for high-security doors and server rooms.',
        deliverables: [
          'Anti-passback & multi-zone role permissions',
          'Direct integration with HRMS & payroll attendance',
          'Real-time muster & fire-alarm fail-safe release',
        ],
      },
      {
        icon: DoorClosed,
        title: 'Turnstiles, Flap Barriers & Visitor Management',
        description:
          'High-throughput optical flap barriers, full-height industrial turnstiles, and QR-based digital visitor registration kiosks.',
        deliverables: [
          'Tailgating detection & lobby speed-gates',
          'Pre-approved QR visitor passes with host alerts',
          'Contractor validity & safety-induction gating',
        ],
      },
      {
        icon: Lock,
        title: 'Vehicle Access: Boom Barriers, Bollards & UVSS',
        description:
          'Heavy-duty electro-mechanical boom barriers, hydraulic crash-rated bollards, tyre killers, RFID FASTag readers, and Under-Vehicle Surveillance Systems.',
        deliverables: [
          'ANPR + RFID automated barrier opening',
          'High-security anti-ram perimeter defenses',
          'Baggage X-ray scanners & DFMD/HHMD screening',
        ],
      },
      {
        icon: ShieldAlert,
        title: 'Perimeter Intrusion & Burglar Alarm Systems',
        description:
          'Active infrared beams, fiber-optic fence sensors, microwave radars, glass-break detectors, and CMS-linked intrusion panels.',
        deliverables: [
          'Zone-wise pinpoint intrusion mapping',
          'Automated CCTV preset zoom on alarm trigger',
          '24/7 C4i central station alarm monitoring',
        ],
      },
      {
        icon: Network,
        title: 'Unified PSIM & Enterprise Systems Integration',
        description:
          'Single-interface convergence of Access Control, CCTV, Fire Alarm, PA, and BMS platforms for unified command and forensic reporting.',
        deliverables: [
          'Multi-site central credential provisioning',
          'Automated alarm correlation & SOP workflows',
          'Compliance audit trails for ISO 27001 / SOC 2',
        ],
      },
      {
        icon: Wrench,
        title: 'Preventive Maintenance & Pan-India AMC',
        description:
          'Dedicated SLA-backed Annual Maintenance Contracts covering firmware patching, hardware replacements, and 24/7 field support.',
        deliverables: [
          'Quarterly preventive diagnostics & calibration',
          'Critical spare-parts stocking & rapid swap',
          'Multi-OEM certified engineering teams',
        ],
      },
    ],
    useCasesHeading: 'Industry-Specific Access & Electronic Security Deployments',
    useCasesSubheading:
      'Engineered to satisfy stringent compliance, throughput, and asset-protection demands across India’s top sectors.',
    useCases: [
      {
        icon: ChipIcon,
        industry: 'Data Centers, IT Parks & Telecom Hubs',
        challenge: 'Enforcing multi-factor mantrap security, rack-level biometric logs, and strict SOC 2 / ISO 27001 physical audit trails.',
        solution: 'Dual-factor facial + encrypted smartcard access, optical flap barriers, mantrap interlocks, and centralized audit logs.',
        outcome: '100% physical access audit readiness and zero tailgating breaches.',
      },
      {
        icon: Factory,
        industry: 'Manufacturing, Pharma & Cleanroom Facilities',
        challenge: 'Managing thousands of shift workers, GMP restricted zones, and rapid gate throughput during peak shift changes.',
        solution: 'Full-height turnstiles, touchless biometric readers linked to HRMS, interlock door controls, and vehicle RFID barriers.',
        outcome: '50% faster shift-change clearance with accurate contractor attendance reconciliation.',
      },
      {
        icon: Landmark,
        industry: 'Banks, Vaults & High-Security Institutions',
        challenge: 'Protecting strong rooms, server zones, and executive offices with dual-custody access and silent duress alerting.',
        solution: 'Dual-authentication biometric locks, CMS-connected intrusion sensors, X-ray baggage screening, and DFMD portals.',
        outcome: 'RBI-aligned electronic defense with instant central station escalation.',
      },
      {
        icon: Hospital,
        industry: 'Hospitals, Universities & Residential Townships',
        challenge: 'Restricting ICU, pharmacy, lab, and hostel entry while keeping visitor and emergency flows frictionless.',
        solution: 'Zone-based RFID/mobile access, visitor kiosk passes, ANPR boom barriers, and fire-alarm integrated emergency egress.',
        outcome: 'Safer restricted zones and streamlined visitor traceability.',
      },
    ],
    whyChooseHeading: 'Why Choose ISI for Electronic Security Integration',
    whyChooseSubheading:
      'We combine enterprise OEM partnerships with deep in-house engineering and nationwide lifecycle support.',
    whyChooseItems: [
      {
        icon: Layers,
        title: 'OEM-Agnostic Best-of-Breed Engineering',
        description:
          'Certified integration across leading global access, barrier, and intrusion brands—engineered to fit your budget and IT stack.',
      },
      {
        icon: Server,
        title: 'Seamless IT, HRMS & Fire-Safety Sync',
        description:
          'Native API integration with SAP, Workday, Zoho People, Active Directory, and fire alarm fail-safe release relays.',
      },
      {
        icon: ShieldCheck,
        title: 'Cyber-Hardened Physical Security',
        description:
          'Encrypted OSDP/TLS reader-to-controller communication, VLAN segmentation guidance, and role-based audit governance.',
      },
      {
        icon: ClipboardCheck,
        title: 'Single-Source Turnkey Delivery',
        description:
          'Site survey, CAD design, cabling, commissioning, user training, and multi-year AMC handled under one contract.',
      },
      {
        icon: MonitorDot,
        title: 'Connected to 24/7 ISI C4i Command',
        description:
          'Optional real-time intrusion and door-forced-open alarm monitoring directly from ISI’s national SOC.',
      },
      {
        icon: Globe,
        title: 'Nationwide Commissioning & Support',
        description:
          'Consistent installation standards and local field service engineers across all major Indian metros and industrial belts.',
      },
    ],
    testimonialsHeading: 'Client Outcomes in Electronic Security Integration',
    testimonials: [
      {
        quote:
          'ISI engineered and deployed facial recognition access control, 8 optical flap barriers, and visitor kiosks across our corporate campus with zero downtime during cutover.',
        author: 'Head of IT & Physical Security',
        company: 'Enterprise SaaS & Technology Hub',
        sector: 'IT / Corporate',
        highlightMetric: 'Zero Cutover Downtime',
      },
      {
        quote:
          'Integrating our industrial turnstiles, RFID boom barriers, and HRMS attendance eliminated proxy punching and automated contractor gate compliance.',
        author: 'General Manager – Admin',
        company: 'Major Pharmaceutical Manufacturing Unit',
        sector: 'Pharma / Industrial',
        highlightMetric: '100% Attendance Accuracy',
      },
      {
        quote:
          'Their unified intrusion alarm and biometric strong-room architecture passed our statutory security audit on the very first inspection.',
        author: 'Chief Risk Officer',
        company: 'Multi-State Financial Services Institution',
        sector: 'BFSI',
        highlightMetric: 'First-Pass Audit',
      },
    ],
    faqs: [
      {
        question: 'Can your access control system integrate with our existing HRMS and payroll software?',
        answer:
          'Yes. Our biometric and smartcard access platforms support real-time API and database sync with SAP, Workday, Darwinbox, Zoho People, Keka, and custom ERP/HRMS platforms.',
      },
      {
        question: 'Are access-controlled doors configured to unlock automatically during a fire emergency?',
        answer:
          'Absolutely. All magnetic locks, turnstiles, and flap barriers are wired with fail-safe fire alarm interface relays and break-glass manual overrides in full compliance with NBC life-safety norms.',
      },
      {
        question: 'Can you upgrade or maintain our existing multi-brand electronic security hardware?',
        answer:
          'Yes. Our systems engineers conduct a comprehensive health audit of existing controllers, readers, and barriers and provide retrofit modernization or consolidated multi-brand AMC coverage.',
      },
      {
        question: 'Do you handle civil work, cabling, commissioning, and post-installation AMC?',
        answer:
          'Yes. ISI delivers end-to-end turnkey execution—from site drawings and structured cabling to barrier mounting, software configuration, operator training, and SLA-backed AMC.',
      },
    ],
    finalCtaHeading: 'Modernize Your Physical Access &',
    finalCtaHighlight: 'Electronic Security Stack',
    finalCtaDescription:
      'Consult with ISI’s Systems Integration Architects for a site survey, security architecture blueprint, and transparent turnkey BOQ.',
    seo: {
      title: 'Electronic Security & Access Control Systems India | Biometric, Barriers & Intrusion | ISI',
      description:
        'Enterprise electronic security and access control integration in India. Biometric & facial access, flap barriers, boom barriers, perimeter intrusion detection, and pan-India AMC by ISI Security.',
      keywords:
        'Electronic Security Systems India, Access Control System, Biometric Access Control, Turnstiles Flap Barriers, Boom Barriers UVSS, Perimeter Intrusion Detection, Security Systems Integrator, ISI Security',
      serviceType: 'Electronic Security & Access Control Systems',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 2 — 5. FIRE SAFETY & EMERGENCY RESPONSE SERVICES
  // ═══════════════════════════════════════════════════════════════════════════
  'fire-safety-emergency-response': {
    key: 'fire-safety-emergency-response',
    phase: 2,
    slug: '/fire-safety-emergency-response',
    landingPageName: 'Fire Safety & Emergency Response Services',
    serviceCategory: 'Fire Safety & Emergency Response Services',
    ctaText: 'Request Safety Assessment',
    eyebrow: 'Fire Safety, NBC Compliance & Emergency Response • 24/7 Readiness',
    headline: 'Protect Lives, Assets & Continuity With',
    headlineHighlight: 'Proactive Fire Safety & Rapid Response',
    valueProposition:
      'Achieve 100% NBC 2016 and fire-NOC compliance with comprehensive fire risk audits, trained on-site fire wardens, detection & suppression AMC, and structured emergency evacuation readiness.',
    heroBullets: [
      'NBC 2016 & Statutory Fire Safety Audits, Gap Reports & NOC Readiness',
      'Trained On-Site Fire Officers, Firemen & 24/7 Emergency Response Teams (ERT)',
      'Fire Detection, Hydrant, Sprinkler & Suppression Inspection + Mock Drills',
    ],
    heroMetrics: [
      { value: '100%', label: 'NBC 2016 Alignment' },
      { value: '24/7', label: 'Trained Fire Marshals' },
      { value: '<3 min', label: 'On-Site Drill Response' },
    ],
    heroImage: heroSocImg,
    heroImageAlt: 'Fire safety operations, emergency command center monitoring, and rapid crisis response by ISI Security',
    showcaseImage: schoolSafety3Img,
    showcaseImageAlt: 'Emergency response preparedness, evacuation coordination, and fire safety training by ISI',
    showcaseCaption: 'Trained Fire Marshals, Compliant Detection Systems & Rehearsed Evacuation Protocols',
    formHeading: 'Request a Fire & Safety Assessment',
    formSubheading: 'Identify compliance gaps, equipment risks, and emergency readiness improvements across your facility.',
    requirementPlaceholder:
      'e.g. Need NBC fire safety audit, 24/7 fire marshals, hydrant inspection, and quarterly evacuation drills for our plant in Pune.',
    whatsappPrefill:
      'Hello ISI Security Team, I would like to request a Fire Safety & Emergency Response Assessment.',
    servicesHeading: 'Complete Fire Safety & Emergency Preparedness Services',
    servicesSubheading:
      'Combining certified fire safety specialists, compliant detection and suppression upkeep, and rehearsed crisis management protocols.',
    services: [
      {
        icon: ClipboardCheck,
        title: 'Fire Risk Audits & Statutory NOC Readiness',
        description:
          'Thorough hazard identification, exit-route geometry checks, electrical load thermography, and NBC 2016 / State Fire Service compliance reports.',
        deliverables: [
          'Detailed fire-gap & risk-mitigation report',
          'Fire NOC renewal documentation support',
          'Insurance & corporate EHS audit preparation',
        ],
      },
      {
        icon: Flame,
        title: 'Dedicated Fire Officers & On-Site Fire Squads',
        description:
          'Trained, uniformed Fire Safety Officers and firemen deployed 24/7 to inspect systems, manage hot-work permits, and lead first-response containment.',
        deliverables: [
          'Daily pump-room, hydrant & extinguisher checks',
          'Hot-work & hazardous-material permit oversight',
          'Immediate first-aid firefighting intervention',
        ],
      },
      {
        icon: Siren,
        title: 'Fire Detection, Alarm & Suppression Systems',
        description:
          'Integration, testing, and preventive AMC of addressable fire alarm panels, smoke/heat detectors, sprinklers, hydrants, and clean-agent gas suppression.',
        deliverables: [
          'Addressable FACP, PA & voice-evacuation upkeep',
          'Hydrant pressure testing & jockey-pump checks',
          'FM-200 / Novec server-room suppression audits',
        ],
      },
      {
        icon: ShieldAlert,
        title: 'Emergency Response Team (ERT) & Evacuation Drills',
        description:
          'Custom site Emergency Response Plans (ERP), floor-warden certification, quarterly live evacuation mock drills, and muster-point timing audits.',
        deliverables: [
          'Site-specific fire, chemical & seismic ERPs',
          'Hands-on extinguisher & rescue training for staff',
          'Post-drill debriefs & evacuation time logs',
        ],
      },
      {
        icon: HeartPulse,
        title: 'First Aid, Medical Crisis & Rescue Coordination',
        description:
          'CPR, AED, trauma stabilization, and pre-mapped coordination with local fire brigades, ambulance networks, and disaster authorities.',
        deliverables: [
          'CPR & Basic Life Support trained responders',
          'Pre-linked municipal fire & hospital escalation',
          'Emergency assembly & headcount SOPs',
        ],
      },
      {
        icon: MonitorDot,
        title: '24/7 Remote Fire Panel & C4i Escalation',
        description:
          'Real-time fire panel fault and alarm telemetry routed into ISI’s 24/7 C4i Command Center for dual-layer life-safety monitoring.',
        deliverables: [
          'Zero-missed fire or pump-fault alerts',
          'Automated multi-channel crisis broadcast',
          'Timestamped regulatory compliance audit trail',
        ],
      },
    ],
    useCasesHeading: 'Sector-Specific Fire & Life-Safety Solutions',
    useCasesSubheading:
      'Designed around high-occupancy, hazardous-process, and mission-critical fire-safety obligations.',
    useCases: [
      {
        icon: Factory,
        industry: 'Chemical, Pharma & Manufacturing Units',
        challenge: 'Flammable solvents, high-voltage lines, hot-work contractors, and stringent DISH / Factory Act fire mandates.',
        solution: '24/7 on-site firemen, strict hot-work permit enforcement, foam/hydrant readiness checks, and hazmat ERT drills.',
        outcome: 'Zero major fire incidents and full statutory & insurer safety audit compliance.',
      },
      {
        icon: Building2,
        industry: 'High-Rise Commercial Towers & IT Parks',
        challenge: 'Evacuating thousands of occupants rapidly while keeping refuge areas, smoke extraction, and PA alarms 100% functional.',
        solution: 'Certified building fire officers, quarterly full-building evacuation drills, and addressable FACP / sprinkler AMC.',
        outcome: 'Verified sub-5-minute floor evacuation benchmarks and seamless Fire NOC renewals.',
      },
      {
        icon: Hospital,
        industry: 'Hospitals, Hotels & Educational Campuses',
        challenge: 'Protecting non-ambulatory patients, guests, or students with gentle, zero-panic horizontal evacuation SOPs.',
        solution: 'Specialized hospital/school evacuation playbooks, NABH/CBSE fire compliance audits, and trained floor marshals.',
        outcome: 'Confident staff readiness and complete compliance with institutional safety norms.',
      },
      {
        icon: Warehouse,
        industry: 'High-Bay Warehouses, Cold Storage & Data Centers',
        challenge: 'Protecting high-density racked inventory or Tier-III/IV server halls where water damage is catastrophic.',
        solution: 'VESDA early smoke detection oversight, clean-agent suppression audits, and 24/7 C4i remote panel monitoring.',
        outcome: 'Early incipient-stage detection protecting crores in critical inventory and IT uptime.',
      },
    ],
    whyChooseHeading: 'Why Organizations Trust ISI for Fire Safety & Emergency Response',
    whyChooseSubheading:
      'Operational fire readiness demands trained people, maintained systems, and disciplined drills—not paper checklists.',
    whyChooseItems: [
      {
        icon: FileCheck2,
        title: 'NBC 2016 & Local Fire Authority Aligned',
        description:
          'Every audit, SOP, and inspection log aligns with National Building Code (Part IV), IS standards, and state fire department rules.',
      },
      {
        icon: GraduationCap,
        title: 'Certified Fire Officers & Trained Marshals',
        description:
          'Fire safety personnel undergo practical firefighting, BA-set, rescue, and first-aid training through ISI’s dedicated academy.',
      },
      {
        icon: Wrench,
        title: 'Integrated Systems + Manpower Accountability',
        description:
          'We verify both the hardware (pumps, hydrants, alarms) and the human response team so nothing fails during a real emergency.',
      },
      {
        icon: Clock,
        title: '24/7 Crisis Command Escalation',
        description:
          'Backstopped by ISI’s national C4i operations center and regional emergency liaison officers across 28+ states.',
      },
      {
        icon: Activity,
        title: 'Measurable Drill & Inspection Documentation',
        description:
          'Digital fire-register logs, pump-run metrics, extinguisher expiry tracking, and timestamped mock drill reports.',
      },
      {
        icon: Award,
        title: '40+ Years of High-Risk Industrial Safety',
        description:
          'Trusted by manufacturing plants, hospitals, banks, and corporate campuses where life safety cannot be compromised.',
      },
    ],
    testimonialsHeading: 'Verified Impact in Fire & Emergency Preparedness',
    testimonials: [
      {
        quote:
          'ISI’s fire safety audit uncovered critical hydrant pressure drops and panel faults ahead of our insurer inspection. Their on-site fire squad now keeps our plant 100% audit-ready.',
        author: 'EHS Head',
        company: 'Specialty Chemicals & Industrial Manufacturer',
        sector: 'Industrial / EHS',
        highlightMetric: 'Zero Audit Gaps',
      },
      {
        quote:
          'Our quarterly evacuation drills for 3,000+ employees went from chaotic to textbook precision. ISI’s fire marshals trained every floor warden with practical hands-on sessions.',
        author: 'VP – Workplace Operations',
        company: 'Multi-Tower IT & Business Park',
        sector: 'Commercial Real Estate',
        highlightMetric: '42% Faster Evacuation',
      },
      {
        quote:
          'Having certified ISI fire officers managing our hospital’s 24/7 fire control room and NABH safety documentation gives our clinical leadership complete peace of mind.',
        author: 'Medical Superintendent',
        company: 'Leading Tertiary Healthcare Network',
        sector: 'Healthcare',
        highlightMetric: '100% NABH Ready',
      },
    ],
    faqs: [
      {
        question: 'What does ISI’s Fire Safety Assessment cover?',
        answer:
          'Our fire safety audit inspects fire detection and alarm panels, hydrant and sprinkler pressure, extinguisher types and expiry, electrical panel hotspots, escape signage, refuge areas, and staff emergency readiness against NBC 2016 norms.',
      },
      {
        question: 'Can ISI deploy dedicated 24/7 Fire Safety Officers and Firemen at our site?',
        answer:
          'Yes. We deploy certified Fire Safety Officers, Fire Supervisors, and trained Firemen on 24/7 shift rosters for industrial plants, high-rise IT parks, hospitals, malls, and warehouses.',
      },
      {
        question: 'Do you conduct practical fire evacuation drills and employee training?',
        answer:
          'Yes. We plan, execute, and document quarterly or semi-annual live evacuation mock drills, fire-extinguisher demonstrations, and ERT warden certification workshops with full photographic and timing reports.',
      },
      {
        question: 'Will your assessment help us prepare for Fire NOC renewal and insurance audits?',
        answer:
          'Yes. Our comprehensive gap-analysis report prioritizes corrective actions aligned with State Fire Department NOC criteria and industrial fire-insurance underwriting requirements.',
      },
    ],
    finalCtaHeading: 'Ensure Zero-Compromise',
    finalCtaHighlight: 'Fire & Life Safety Readiness',
    finalCtaDescription:
      'Schedule a Fire Safety & Emergency Response Assessment to verify NBC 2016 compliance, equipment readiness, and rapid-response staffing.',
    seo: {
      title: 'Fire Safety & Emergency Response Services India | NBC Audits & Fire Marshals | ISI',
      description:
        'Enterprise fire safety audits, NBC 2016 compliance, trained 24/7 on-site fire marshals, fire alarm & hydrant upkeep, and emergency response drills across India by ISI Security.',
      keywords:
        'Fire Safety Services India, Fire Safety Audit NBC 2016, On-site Fire Marshals, Emergency Response Team ERT, Fire NOC Compliance, Fire Detection Suppression AMC, ISI Security',
      serviceType: 'Fire Safety & Emergency Response Services',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 2 — 6. MANPOWER, GUARDING & SECURITY PERSONNEL
  // ═══════════════════════════════════════════════════════════════════════════
  'manpower-guarding-security': {
    key: 'manpower-guarding-security',
    phase: 2,
    slug: '/manpower-guarding-security',
    landingPageName: 'Manpower, Guarding & Security Personnel',
    serviceCategory: 'Manpower, Guarding & Security Personnel',
    ctaText: 'Hire Security Personnel',
    eyebrow: 'PSARA-Certified Manned Guarding & Security Manpower • 10,000+ Force',
    headline: 'Deploy Disciplined, Verified &',
    headlineHighlight: 'PSARA-Trained Security Personnel',
    valueProposition:
      'Hire police-verified, academy-trained security guards, armed guards, lady security officers, supervisors, and specialized protection personnel with 100% statutory compliance and digital attendance across 28+ states.',
    heroBullets: [
      '100% Police-Verified, Background-Screened & Academy-Trained Guards',
      'Unarmed, Armed (Ex-Servicemen), Lady Guards, Supervisors & Executive Protection',
      'GPS Patrol Verification, Biometric Attendance & Zero Statutory Liability',
    ],
    heroMetrics: [
      { value: '10,000+', label: 'Active Security Force' },
      { value: '100%', label: 'Police-Verified & PSARA' },
      { value: '28+', label: 'States Mobilization' },
    ],
    heroImage: solGuardingImg,
    heroImageAlt: 'Uniformed PSARA-certified ISI Security guards and manned guarding personnel on duty',
    showcaseImage: schoolSafety4Img,
    showcaseImageAlt: 'Disciplined ISI security officers providing professional access management and patrolling',
    showcaseCaption: 'Uniformed, Academy-Trained & Digitally Supervised Security Manpower Nationwide',
    formHeading: 'Hire Verified Security Personnel',
    formSubheading: 'Share your headcount, shift structure, and location for an immediate rate card and deployment plan.',
    requirementPlaceholder:
      'e.g. Need 24 unarmed guards, 3 shift supervisors, and 2 lady security officers for a corporate campus in Chennai.',
    whatsappPrefill:
      'Hello ISI Security Team, I would like to hire PSARA-certified Security Personnel for my facility.',
    servicesHeading: 'Specialized Guarding & Security Manpower Categories',
    servicesSubheading:
      'Every officer is selected against strict physical, behavioral, and background benchmarks and trained at ISI’s PSARA-compliant training centers.',
    services: [
      {
        icon: UserCheck,
        title: 'Commercial & Industrial Manned Guarding',
        description:
          'Smartly uniformed, alert security guards trained in access control, visitor etiquette, gate registers, frisking, and perimeter vigilance.',
        deliverables: [
          '8-hour or 12-hour compliant shift rosters',
          'Full police verification & Aadhaar KYC',
          'Weekly supervisor inspections & night checks',
        ],
      },
      {
        icon: Shield,
        title: 'Armed Guards & Ex-Servicemen Detachments',
        description:
          'Licensed armed security personnel and military veterans for banks, currency chests, bullion vaults, high-risk industrial gates, and secure transit.',
        deliverables: [
          'Verified valid All-India / State arms licenses',
          'Ex-Army, Navy & paramilitary trained staff',
          'Strict weapon-safety & RBI-compliant SOPs',
        ],
      },
      {
        icon: Users,
        title: 'Lady Security Officers & Front-Desk Executives',
        description:
          'Courteous, bilingual women security officers trained for corporate receptions, IT parks, schools, hospitals, and POSH-sensitive environments.',
        deliverables: [
          'Soft-skills, hospitality & visitor screening training',
          'Child-safe & women-employee escort protocols',
          'Emergency first-aid & crowd de-escalation',
        ],
      },
      {
        icon: BadgeCheck,
        title: 'Security Supervisors, Field Officers & Site Commanders',
        description:
          'Experienced leadership tier overseeing post discipline, shift briefings, KPI compliance, client coordination, and incident documentation.',
        deliverables: [
          'Daily post-order parades & uniform checks',
          'Biometric attendance & reliever bench management',
          'Monthly KPI governance with client admin heads',
        ],
      },
      {
        icon: Briefcase,
        title: 'Executive Protection, VIP & Event Security',
        description:
          'Discreet Close Protection Officers (CPOs), convoy escorts, and crowd-management marshals for CXOs, visiting delegates, and large corporate events.',
        deliverables: [
          'Advance route & venue reconnaissance',
          'Discreet plain-clothes or formal executive attire',
          'Access-zone & VIP credential control',
        ],
      },
      {
        icon: MapPin,
        title: 'Mobile Patrols & Quick Response Teams (QRT)',
        description:
          'GPS-tracked roving patrol vehicles conducting surprise site audits, alarm response, and rapid backup reinforcement.',
        deliverables: [
          'Geo-fenced patrol checkpoints & photo proof',
          '<15-minute regional emergency dispatch',
          'Unannounced night-vigilance audit reports',
        ],
      },
    ],
    useCasesHeading: 'Manned Guarding Deployments Across Key Sectors',
    useCasesSubheading:
      'Workforce profiles, uniforms, and post instructions customized to your exact operational culture.',
    useCases: [
      {
        icon: Building2,
        industry: 'IT Parks, Corporate Offices & Co-Working Spaces',
        challenge: 'Maintaining a warm, brand-aligned lobby presence without compromising visitor verification and after-hours security.',
        solution: 'English-speaking corporate security executives, lady security officers, and digital visitor-desk supervision.',
        outcome: 'High occupant trust, professional first impression, and zero unauthorized tailgating.',
      },
      {
        icon: Factory,
        industry: 'Factories, Warehouses & Construction Projects',
        challenge: 'High guard attrition, sleeping-on-duty risks, and unverified contractor manpower at remote industrial sites.',
        solution: 'Disciplined guarding detachments, guaranteed reserve relievers, GPS guard-tour tags, and surprise night audits.',
        outcome: '99%+ shift fill rate and consistent round-the-clock perimeter alertness.',
      },
      {
        icon: Landmark,
        industry: 'Banks, ATMs, Jewellery & High-Value Retail',
        challenge: 'High robbery/shrinkage risk requiring armed deterrence, calm crisis behavior, and strict opening/closing drills.',
        solution: 'Ex-servicemen armed guards, RBI-empanelled SOPs, and synchronized C4i command escalation.',
        outcome: 'Visible high-discipline deterrence and zero security compliance defaults.',
      },
      {
        icon: Hospital,
        industry: 'Schools, Universities, Hospitals & Townships',
        challenge: 'Managing emotional visitors, student safety, parking congestion, and sensitive access zones with empathy and firmness.',
        solution: 'Child-safe and hospital-de-escalation trained guards, minimum 40% women officers where required, and 24/7 patrol logs.',
        outcome: 'Safer, calmer community environments with high resident and parent confidence.',
      },
    ],
    whyChooseHeading: 'Why Enterprises Hire Security Personnel From ISI',
    whyChooseSubheading:
      'We solve the industry’s biggest guarding pain points—attrition, compliance risk, and poor supervision—through institutional rigor.',
    whyChooseItems: [
      {
        icon: ShieldCheck,
        title: '100% Police & Background Verification',
        description:
          'Every guard undergoes address verification, police clearance, ID authentication, and medical fitness screening before posting.',
      },
      {
        icon: GraduationCap,
        title: 'Mandatory Pre-Deployment Academy Training',
        description:
          'PSARA-mandated classroom + field induction covering access control, fire safety, first aid, frisking, and customer courtesy.',
      },
      {
        icon: ClipboardCheck,
        title: 'Zero Statutory or Labour Liability',
        description:
          '100% timely wages, PF, ESI, Bonus, Gratuity, and state Minimum Wage adherence with transparent monthly compliance packs.',
      },
      {
        icon: Clock,
        title: '99%+ Shift Fill Rate & Reliever Bench',
        description:
          'Dedicated regional reserve pools ensure zero vacant posts across weekends, festivals, and multi-shift operations.',
      },
      {
        icon: Activity,
        title: 'Digital Attendance & Surprise Night Audits',
        description:
          'Real-time mobile/biometric muster verification paired with unannounced field-officer night inspections.',
      },
      {
        icon: Award,
        title: 'Low Attrition Through Guard Welfare',
        description:
          'On-time salary disbursement, career progression paths, and welfare programs keep trained guards longer on your site.',
      },
    ],
    testimonialsHeading: 'What Clients Say About ISI Security Personnel',
    testimonials: [
      {
        quote:
          'Unlike previous agencies, ISI maintained a 99.5% shift fill rate through peak festival months and delivered spotless PF/ESI compliance files every single month.',
        author: 'Senior Manager – Administration',
        company: 'Leading Engineering & Manufacturing Group',
        sector: 'Manufacturing',
        highlightMetric: '99.5% Shift Fill Rate',
      },
      {
        quote:
          'Their corporate front-desk officers and lady security staff are exceptionally courteous, well-groomed, and alert. Visitors consistently compliment our campus reception.',
        author: 'Facility Director',
        company: 'Grade-A IT & Technology Park',
        sector: 'Corporate / IT',
        highlightMetric: '98% Satisfaction',
      },
      {
        quote:
          'Deploying ISI’s ex-servicemen armed guards across our currency and high-value sites gave us immediate discipline and full regulatory audit peace of mind.',
        author: 'Regional Security Manager',
        company: 'Premier Banking & Financial Institution',
        sector: 'BFSI',
        highlightMetric: 'RBI-Aligned SOPs',
      },
    ],
    faqs: [
      {
        question: 'Are all ISI security guards PSARA-trained and police-verified?',
        answer:
          'Yes. ISI holds valid PSARA licenses and enforces mandatory pre-deployment induction training, identity KYC, address verification, and police verification for every deployed security guard and supervisor.',
      },
      {
        question: 'How fast can ISI deploy security manpower to our location?',
        answer:
          'For standard requirements (5–30 personnel), we mobilize within 48 to 96 hours across major cities. Large multi-site deployments (50–500+ guards) follow a structured 7–14 day transition and induction plan.',
      },
      {
        question: 'Do you provide armed guards, lady security officers, and bilingual corporate guards?',
        answer:
          'Yes. We supply unarmed guards, licensed ex-servicemen armed guards, lady security officers, bilingual front-desk executives, shift supervisors, and close protection officers.',
      },
      {
        question: 'How do you guarantee guards stay alert during night shifts?',
        answer:
          'We enforce GPS/QR patrol tour logging, digital muster check-ins, mandatory night-shift visits by roving ISI Field Officers, and optional remote monitoring from our 24/7 C4i Command Center.',
      },
    ],
    finalCtaHeading: 'Hire Reliable, Compliant',
    finalCtaHighlight: 'Security Personnel Today',
    finalCtaDescription:
      'Share your site location, shift count, and personnel category to receive a transparent statutory rate proposal and mobilization timeline.',
    seo: {
      title: 'Hire PSARA Security Guards & Manpower Services India | ISI Security',
      description:
        'Hire police-verified, PSARA-trained security guards, armed guards, lady security officers, and corporate guarding teams across 28+ Indian states with 100% statutory compliance by ISI Security.',
      keywords:
        'Hire Security Guards India, Security Manpower Agency, Manned Guarding Services, PSARA Security Guard Company, Armed Security Guards, Corporate Security Personnel, Lady Security Officers, ISI Security',
      serviceType: 'Manpower, Guarding & Security Personnel',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 3 — 7. BACKGROUND VERIFICATION & INVESTIGATION SERVICES
  // ═══════════════════════════════════════════════════════════════════════════
  'background-verification-investigation': {
    key: 'background-verification-investigation',
    phase: 3,
    slug: '/background-verification-investigation',
    landingPageName: 'Background Verification & Investigation Services',
    serviceCategory: 'Background Verification & Investigation Services',
    ctaText: 'Request Verification',
    eyebrow: 'Employee BGV, Due Diligence & Corporate Investigations • Pan-India',
    headline: 'Eliminate Hiring, Vendor & Fraud Risks With',
    headlineHighlight: 'Verified Intelligence',
    valueProposition:
      'Protect your brand and workforce with fast, compliant employee background verification, pan-India physical address checks, vendor due diligence, and confidential corporate investigations.',
    heroBullets: [
      'Comprehensive Employee Screening: ID, Criminal/Court, Employment, Education & Physical Address',
      'Confidential Corporate Investigations: Fraud, Asset Misappropriation & IP Leakage',
      'DPDP-Compliant Consent Workflows, API/HRIS Integration & Rapid Turnaround SLAs',
    ],
    heroMetrics: [
      { value: '40%', label: 'Hiring Risk Reduction' },
      { value: '99.4%', label: 'Verification Accuracy' },
      { value: '28+', label: 'States Field Network' },
    ],
    heroImage: heroVerifyImg,
    heroImageAlt: 'Background verification, identity screening, and corporate investigation analytics by ISI Security',
    showcaseImage: solVerifyImg,
    showcaseImageAlt: 'ISI Security background screening verification workflow and compliance engine',
    showcaseCaption: 'Pan-India Physical Field Verification Combined With Digital Court & Identity Intelligence',
    formHeading: 'Request Verification or Investigation',
    formSubheading: 'Confidential B2B screening packages and custom corporate investigation proposals.',
    requirementPlaceholder:
      'e.g. Need monthly pre-employment BGV (ID, criminal, employment, address) for 80 new hires/month across India.',
    whatsappPrefill:
      'Hello ISI Security Team, I would like to request Background Verification & Investigation Services.',
    servicesHeading: 'Comprehensive Verification & Investigation Suite',
    servicesSubheading:
      'Powered by our pan-India field verification network, legal court databases, and seasoned corporate investigators.',
    services: [
      {
        icon: SearchCheck,
        title: 'Pre-Employment Background Verification (BGV)',
        description:
          'End-to-end candidate screening covering identity, past employment, academic credentials, reference checks, and global watchlist screening.',
        deliverables: [
          'Aadhaar, PAN, Passport & Voter ID validation',
          'University degree & employer tenure verification',
          'Color-coded Red / Amber / Green executive reports',
        ],
      },
      {
        icon: Scale,
        title: 'Criminal, Court & Police Record Checks',
        description:
          'Comprehensive litigation screening across e-Courts, District/High/Supreme Court registries, and local police-station verifications.',
        deliverables: [
          'Pan-India civil & criminal court database sweep',
          'Jurisdictional police verification assistance',
          'Global sanctions, PEP & AML watchlist checks',
        ],
      },
      {
        icon: MapPin,
        title: 'Physical & Digital Address Verification',
        description:
          'Geo-tagged digital self-verification or physical on-ground visits by ISI’s nationwide field executives across urban and rural pin codes.',
        deliverables: [
          'GPS coordinates, timestamped photos & neighbor confirmation',
          '24–48 hour digital check & rapid physical TAT',
          'Covers Tier-1, Tier-2, Tier-3 & remote districts',
        ],
      },
      {
        icon: Users,
        title: 'Blue-Collar, Gig & Vendor Workforce Screening',
        description:
          'High-volume, rapid turnaround screening for drivers, delivery staff, security guards, facility workers, and third-party contractors.',
        deliverables: [
          'Instant digital ID & driving license verification',
          'Bulk onboarding dashboard & batch reporting',
          'Periodic re-verification for active fleets',
        ],
      },
      {
        icon: FileSearch,
        title: 'Vendor, Partner & M&A Due Diligence',
        description:
          'Corporate registry, MCA/GST/director cross-checks, site existence visits, financial distress flags, and reputational intelligence.',
        deliverables: [
          'Entity legitimacy & shell-company detection',
          'Conflict-of-interest & related-party screening',
          'Physical office & warehouse existence verification',
        ],
      },
      {
        icon: ShieldAlert,
        title: 'Confidential Corporate Investigations',
        description:
          'Discreet fact-finding inquiries into internal fraud, procurement kickbacks, inventory pilferage, moonlighting, and IP theft.',
        deliverables: [
          'Court-admissible documentary evidence dossiers',
          'NDA-bound senior investigators (ex-law enforcement)',
          'Actionable remediation & internal-control advice',
        ],
      },
    ],
    useCasesHeading: 'Where ISI Verification Protects Your Enterprise',
    useCasesSubheading:
      'Tailored verification tiers designed for speed, regulatory defensibility, and zero insider threats.',
    useCases: [
      {
        icon: ChipIcon,
        industry: 'IT Services, GCCs & Technology Firms',
        challenge: 'Eliminating fake experience letters, dual employment (moonlighting), and unverified remote hires.',
        solution: 'EPFO/employment cross-verification, academic checks, court record sweeps, and HRIS API integration.',
        outcome: '40% reduction in bad hires and rapid onboarding without delaying joining dates.',
      },
      {
        icon: Landmark,
        industry: 'BFSI, FinTech & Insurance',
        challenge: 'Meeting strict RBI/SEBI/IRDAI employee integrity mandates and preventing internal collusion or agent fraud.',
        solution: 'Multi-tier identity, criminal, credit/regulatory watchlist screening, and discreet fraud investigations.',
        outcome: '100% audit-ready screening files and proactive prevention of financial leakage.',
      },
      {
        icon: Truck,
        industry: 'Logistics, E-Commerce & Mobility Fleets',
        challenge: 'Screening thousands of drivers, warehouse loaders, and delivery partners quickly across hundreds of pin codes.',
        solution: 'Mobile-first KYC, DL/RC validation, criminal database sweeps, and pan-India physical address checks.',
        outcome: 'Safer last-mile operations and lower cargo theft and liability exposure.',
      },
      {
        icon: Factory,
        industry: 'Manufacturing, Healthcare & Education',
        challenge: 'Vetting plant contractors, hospital staff, school bus drivers, and suppliers accessing vulnerable spaces or high-value assets.',
        solution: 'Contract-workforce BGV packages, vendor existence audits, and periodic re-screening.',
        outcome: 'Protected campuses, vetted supply chains, and reduced regulatory liability.',
      },
    ],
    whyChooseHeading: 'Why Leading HR & Risk Teams Choose ISI for BGV',
    whyChooseSubheading:
      'True verification goes beyond automated APIs—ISI combines digital speed with boots-on-the-ground presence in 28+ states.',
    whyChooseItems: [
      {
        icon: Globe,
        title: 'Own Pan-India Field Verification Network',
        description:
          'Unlike pure aggregators, ISI leverages its own nationwide branch network for authentic, geo-tagged physical address and site checks.',
      },
      {
        icon: Lock,
        title: 'Strict NDA & DPDP Data Privacy',
        description:
          'Consent-first workflows, encrypted data transit, role-restricted access, and strict non-disclosure protocols on every case.',
      },
      {
        icon: Database,
        title: 'HRIS / ATS Integration & Portal Tracking',
        description:
          'Real-time case status visibility, automated candidate consent links, and seamless integration with enterprise HR workflows.',
      },
      {
        icon: Clock,
        title: 'Industry-Leading Turnaround Times',
        description:
          'Instant digital ID checks, 24–72 hour court and digital address results, and dedicated SLA managers for volume hiring.',
      },
      {
        icon: ShieldCheck,
        title: 'Seasoned Investigation Leadership',
        description:
          'Corporate investigations are led by veteran specialists experienced in forensic fact-finding and ethical evidence gathering.',
      },
      {
        icon: Award,
        title: 'ISO 9001:2015 Quality Governance',
        description:
          'Multi-level quality checks ensure every discrepancy report is independently verified before delivery to your HR or legal team.',
      },
    ],
    testimonialsHeading: 'Trusted by HR Directors, Legal & Risk Teams',
    testimonials: [
      {
        quote:
          'Their background verification system reduced our hiring risks by 40%. The seamless HRIS integration and transparent discrepancy reports cut our onboarding delays dramatically.',
        author: 'HR Director',
        company: 'Fortune 500 IT & Consulting Company',
        sector: 'Technology',
        highlightMetric: '40% Lower Hiring Risk',
      },
      {
        quote:
          'ISI’s own field network verified physical addresses across semi-urban districts where other vendors stalled for weeks. Their accuracy and turnaround are unmatched.',
        author: 'Head of Talent Operations',
        company: 'National Logistics & Supply Chain Enterprise',
        sector: 'Logistics',
        highlightMetric: 'Pan-India Coverage',
      },
      {
        quote:
          'During a sensitive supply-chain irregularity, ISI’s investigation team delivered a discreet, fact-backed dossier within ten days that helped us close major financial leakage.',
        author: 'Chief Legal & Risk Officer',
        company: 'Diversified Industrial Manufacturing Group',
        sector: 'Corporate Risk',
        highlightMetric: '100% Confidential',
      },
    ],
    faqs: [
      {
        question: 'What is the typical turnaround time (TAT) for Employee Background Verification?',
        answer:
          'Digital identity and court database checks complete within 24–48 hours. Physical address verification takes 3–5 business days across India, and full employment/education checks typically close within 5–10 business days depending on third-party university/employer response.',
      },
      {
        question: 'Is candidate consent captured in compliance with Indian DPDP privacy regulations?',
        answer:
          'Yes. Every verification case captures verifiable digital or signed candidate consent, enforces purpose limitation, and safeguards personal data under strict encryption and retention policies.',
      },
      {
        question: 'Can you handle both white-collar executive BGV and high-volume blue-collar screening?',
        answer:
          'Yes. We offer modular verification packages ranging from rapid blue-collar ID + criminal + address bundles to deep C-suite employment, global sanction, and reputational due diligence.',
      },
      {
        question: 'How is confidentiality maintained during corporate fraud or internal investigations?',
        answer:
          'All corporate investigation engagements are governed by strict mutual NDAs, assigned strictly to vetted senior investigators, and reported exclusively to authorized leadership or legal counsel.',
      },
    ],
    finalCtaHeading: 'Build a High-Trust Workforce &',
    finalCtaHighlight: 'Protect Enterprise Integrity',
    finalCtaDescription:
      'Request a tailored Background Verification package or confidential investigation consultation with ISI’s risk verification specialists.',
    seo: {
      title: 'Background Verification (BGV) & Corporate Investigation Services India | ISI Security',
      description:
        'Fast, DPDP-compliant employee background verification, pan-India physical address checks, criminal court screening, vendor due diligence, and confidential corporate investigations by ISI Security.',
      keywords:
        'Background Verification Services India, Employee BGV Company, Pre-Employment Screening, Criminal Record Check India, Physical Address Verification, Vendor Due Diligence, Corporate Investigation Agency, ISI Security',
      serviceType: 'Background Verification & Investigation Services',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // PHASE 3 — 8. SECURITY TRAINING & SKILL DEVELOPMENT ACADEMY
  // ═══════════════════════════════════════════════════════════════════════════
  'security-training-academy': {
    key: 'security-training-academy',
    phase: 3,
    slug: '/security-training-academy',
    landingPageName: 'Security Training & Skill Development Academy',
    serviceCategory: 'Security Training & Skill Development Academy',
    ctaText: 'Enquire Now',
    eyebrow: 'ISI Academy • PSARA, Facility Management & Tech Security Training',
    headline: 'Industry-Certified Security Training &',
    headlineHighlight: 'Skill Development Academy',
    valueProposition:
      'Upskill enterprise security teams, facility engineers, and next-gen professionals through practical, certification-backed programs across PSARA Guarding, C4i SOC Operations, Fire Safety, Hard/Soft FM, and Emerging Security Tech.',
    heroBullets: [
      'PSARA Statutory Guarding, Fire Safety, First Aid & VIP Protection Tracks',
      'C4i Command Center, CCTV/VMS Operations, Cyber-Physical & Drone Analytics Labs',
      'Custom Corporate Upskilling, Institutional Partnerships & Placement-Ready Programs',
    ],
    heroMetrics: [
      { value: '15+', label: 'Specialized Domains' },
      { value: '6', label: 'Dedicated Training Campuses' },
      { value: '100%', label: 'Hands-On Practical Labs' },
    ],
    heroImage: academyHeroImg,
    heroImageAlt: 'ISI Security Training and Skill Development Academy practical technology and security lab',
    showcaseImage: academyWorkforceImg,
    showcaseImageAlt: 'Enterprise workforce skill development and certified security training cohort at ISI Academy',
    showcaseCaption: 'Learn → Build → Deploy: Practical Labs, Live C4i Simulators & Real-World Field Training',
    formHeading: 'Enquire About Training Programs',
    formSubheading: 'Request course syllabi, corporate batch schedules, or institutional training partnerships.',
    requirementPlaceholder:
      'e.g. Looking to train 45 corporate security & fire safety staff in C4i VMS operations and NBC emergency response.',
    whatsappPrefill:
      'Hello ISI Security Academy Team, I would like to enquire about Security Training & Skill Development programs.',
    servicesHeading: 'Certified Training Tracks & Corporate Skill Programs',
    servicesSubheading:
      'Structured classroom, lab, and live-field curricula engineered by veteran security commanders and technology practitioners.',
    services: [
      {
        icon: ShieldCheck,
        title: 'PSARA Guarding & Tactical Security Training',
        description:
          'Mandatory statutory induction, gatehouse discipline, visitor frisking, access control, patrol drills, and incident reporting for security personnel.',
        deliverables: [
          'PSARA-aligned physical & classroom modules',
          'Soft-skills, hospitality & de-escalation training',
          'Practical drill evaluation & certification',
        ],
      },
      {
        icon: MonitorDot,
        title: 'C4i Command Center & VMS Operator Certification',
        description:
          'Hands-on console training on enterprise VMS walls, AI alert triaging, access-control dashboards, and multi-agency emergency escalation.',
        deliverables: [
          'Live SOC video-wall simulation exercises',
          'Incident logging & SLA dispatch mastery',
          'Electronic security troubleshooting fundamentals',
        ],
      },
      {
        icon: Flame,
        title: 'Fire Safety, Emergency & First-Aid Programs',
        description:
          'Practical firefighting, NBC 2016 evacuation management, extinguisher operation, CPR, Basic Life Support, and crisis coordination.',
        deliverables: [
          'Live fire-extinguisher & hydrant handling',
          'Corporate ERT & floor-warden certification',
          'Trauma first-aid & emergency drill simulations',
        ],
      },
      {
        icon: Wrench,
        title: 'Facility Management & Technical MEP Upskilling',
        description:
          'Applied technical training across HVAC chillers, electrical safety, BMS automation, mechanized housekeeping, and ISO 41001 FM governance.',
        deliverables: [
          'Safe HT/LT & MEP preventive maintenance labs',
          'Mechanized sanitation & ESG hygiene protocols',
          'Smart building energy auditing skills',
        ],
      },
      {
        icon: Cpu,
        title: 'Cyber Security, IoT, AI & Drone Analytics',
        description:
          'CDAC-aligned & industry-grade training in cyber ranges, SIEM operations, industrial IoT security, and DGCA-aligned drone analytics.',
        deliverables: [
          'Hands-on cyber-physical lab projects',
          '3-month industry residency pathways',
          'Enterprise IT/OT convergence readiness',
        ],
      },
      {
        icon: Briefcase,
        title: 'Custom Corporate & Institutional Workshops',
        description:
          'On-site or campus-hosted bespoke training for corporate security teams, school/hospital staff, women safety programs, and leadership drills.',
        deliverables: [
          'Custom curriculum mapped to your site SOPs',
          'Pre- and post-training competency scorecards',
          'Flexible weekend or batch-wise delivery',
        ],
      },
    ],
    useCasesHeading: 'Who Trains With ISI Security Academy',
    useCasesSubheading:
      'Empowering enterprise security teams, industrial workforces, institutions, and aspiring professionals nationwide.',
    useCases: [
      {
        icon: Building2,
        industry: 'Corporate Enterprises & IT Campuses',
        challenge: 'Upskilling internal security, admin, and ERT staff on modern access systems, fire drills, and workplace safety.',
        solution: 'Tailored on-site ERT workshops, C4i operator certification, and corporate hospitality-security bootcamps.',
        outcome: 'Higher emergency competence, verified audit training records, and safer workplaces.',
      },
      {
        icon: Factory,
        industry: 'Industrial Plants & Infrastructure Operators',
        challenge: 'Bridging skill gaps among plant guards, MEP technicians, and safety marshals across high-risk shifts.',
        solution: 'Practical fire-fighting, hot-work safety, industrial gate-control, and technical MEP certification cohorts.',
        outcome: 'Fewer workplace safety incidents and stronger statutory EHS compliance.',
      },
      {
        icon: Hospital,
        industry: 'Hospitals, Schools & Hospitality Groups',
        challenge: 'Preparing staff for trauma-informed de-escalation, child/patient safety, and zero-panic crisis evacuations.',
        solution: 'Dedicated campus and healthcare safety modules covering POSH, first aid, crowd control, and emergency drills.',
        outcome: 'Confident frontline personnel and elevated institutional trust.',
      },
      {
        icon: GraduationCap,
        industry: 'Colleges, Skill Missions & Career Aspirants',
        challenge: 'Equipping graduates and youth with employable, industry-verified security, FM, and cyber-physical technology skills.',
        solution: 'Structured Learn → Build → Deploy tracks with practical lab residencies and direct industry placement pathways.',
        outcome: 'Job-ready certified professionals entering high-growth security and infrastructure sectors.',
      },
    ],
    whyChooseHeading: 'Why Choose ISI Security Training & Skill Development Academy',
    whyChooseSubheading:
      'Built inside an active 10,000+ force enterprise security operator—our curriculum reflects real operational demands, not outdated theory.',
    whyChooseItems: [
      {
        icon: Target,
        title: 'Practitioner-Led Curriculum',
        description:
          'Courses designed and taught by veteran ex-defense officers, C4i SOC managers, certified fire specialists, and tech architects.',
      },
      {
        icon: BookOpen,
        title: 'Learn → Build → Deploy Methodology',
        description:
          'Every program combines structured theory with live lab simulations, physical drills, and real-world deployment exposure.',
      },
      {
        icon: Award,
        title: 'Recognized Industry & Statutory Certifications',
        description:
          'PSARA-compliant guarding credentials, NBC fire-safety readiness, ISO-aligned FM tracks, and recognized technology certifications.',
      },
      {
        icon: Globe,
        title: 'Multi-Campus + On-Site Corporate Delivery',
        description:
          'Train at our dedicated regional campuses or bring ISI mobile training teams directly to your plant or corporate facility.',
      },
      {
        icon: Users,
        title: 'Scalable Enterprise Batch Management',
        description:
          'Seamless training rollouts for cohorts of 15 to 1,000+ personnel with individual attendance and assessment scorecards.',
      },
      {
        icon: Headphones,
        title: 'Dedicated Academic & Corporate Advisors',
        description:
          'Personalized program counseling to match your workforce goals, compliance mandates, and training schedules.',
      },
    ],
    testimonialsHeading: 'Verified Feedback From Corporate & Institutional Partners',
    testimonials: [
      {
        quote:
          'ISI Academy trained 120 of our plant security and ERT personnel in live fire response and modern access SOPs. The hands-on drill quality far exceeded conventional classroom sessions.',
        author: 'Head of Learning & Safety',
        company: 'Leading Manufacturing & Engineering Group',
        sector: 'Industrial Training',
        highlightMetric: '120+ Staff Certified',
      },
      {
        quote:
          'Sending our control-room operators through ISI’s C4i VMS & Incident Triaging track cut alert-handling time in half and standardized shift handovers.',
        author: 'VP – Corporate Security',
        company: 'Multi-City IT Services Enterprise',
        sector: 'C4i / Tech Ops',
        highlightMetric: '50% Faster Triage',
      },
      {
        quote:
          'Our campus partnership with ISI Academy brought real industry labs, cyber-physical modules, and genuine employability pathways directly to our students.',
        author: 'Dean – Skill Development',
        company: 'Premier Engineering & Management Institution',
        sector: 'Education',
        highlightMetric: 'Placement-Ready Tracks',
      },
    ],
    faqs: [
      {
        question: 'Does ISI Academy offer customized on-site corporate security and fire training?',
        answer:
          'Yes. We design bespoke corporate training batches delivered either at your workplace or at ISI training campuses, covering PSARA security SOPs, C4i VMS operations, fire safety, ERT drills, and facility engineering.',
      },
      {
        question: 'Are certificates awarded upon course completion?',
        answer:
          'Yes. Every participant who completes practical evaluations and written assessments receives an official ISI Security Academy certification, along with statutory/PSARA or domain-specific completion records.',
      },
      {
        question: 'What is the duration of ISI Academy training programs?',
        answer:
          'Corporate ERT, fire safety, and refresher workshops run 1–5 days. PSARA statutory guarding inductions follow mandated multi-week schedules, while advanced technology and FM tracks range from 4 weeks to 3-month industry residencies.',
      },
      {
        question: 'Can organizations partner with ISI Academy for large workforce upskilling or CSR initiatives?',
        answer:
          'Yes. We actively partner with corporates, CSR foundations, industrial associations, and universities for large-scale skill development, certification, and placement initiatives.',
      },
    ],
    finalCtaHeading: 'Empower Your Workforce With',
    finalCtaHighlight: 'Certified Security Excellence',
    finalCtaDescription:
      'Enquire now to receive detailed course brochures, corporate batch schedules, and tailored training proposals from ISI Security Academy.',
    seo: {
      title: 'Security Training & Skill Development Academy India | PSARA, Fire & Tech | ISI',
      description:
        'Industry-certified security training and skill development in India. PSARA guarding, C4i SOC operations, fire safety ERT, facility management MEP, and security technology courses by ISI Academy.',
      keywords:
        'Security Training Academy India, PSARA Security Training, Corporate Fire Safety Training, C4i Command Center Training, Facility Management Skill Development, Security Guard Training Institute, ISI Academy',
      serviceType: 'Security Training & Skill Development Academy',
    },
  },
};

export const SERVICE_LANDING_PAGES_LIST: ServiceLandingPageConfig[] = [
  SERVICE_LANDING_PAGES['facility-management'],
  SERVICE_LANDING_PAGES['cctv-video-analytics'],
  SERVICE_LANDING_PAGES['corporate-industrial-security'],
  SERVICE_LANDING_PAGES['electronic-security-access-control'],
  SERVICE_LANDING_PAGES['fire-safety-emergency-response'],
  SERVICE_LANDING_PAGES['manpower-guarding-security'],
  SERVICE_LANDING_PAGES['background-verification-investigation'],
  SERVICE_LANDING_PAGES['security-training-academy'],
];
