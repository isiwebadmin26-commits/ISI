// src/components/lp/QuickEnquiryForm.tsx
// Dedicated Single-Column Quick Enquiry Form for ISI Security Service Landing Pages
// Captures all 8 required/optional fields + auto-captured metadata, real-time validation,
// multi-layer spam protection, duplicate submission prevention, and GA4/Clarity event tracking.

import React, { useState, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  ArrowRight,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  ALL_SERVICE_CATEGORIES,
  type ServiceLandingPageConfig,
} from '@/components/lp/landingPagesData';
import {
  submitLandingPageLead,
  validateLandingBusinessEmail,
  validateLandingMobile,
  type LandingLeadSubmissionResult,
} from '@/services/landingLeadService';
import { tracker } from '@/utils/marketingTracker';

interface QuickEnquiryFormProps {
  config: ServiceLandingPageConfig;
  className?: string;
}

interface FormState {
  fullName: string;
  email: string;
  mobile: string;
  company: string;
  designation: string;
  location: string;
  serviceRequired: string;
  requirementDescription: string;
  website_hp: string; // Honeypot trap field
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  mobile?: string;
  company?: string;
  location?: string;
}

export const QuickEnquiryForm: React.FC<QuickEnquiryFormProps> = ({ config, className }) => {
  const [formData, setFormData] = useState<FormState>({
    fullName: '',
    email: '',
    mobile: '',
    company: '',
    designation: '',
    location: '',
    serviceRequired: config.serviceCategory,
    requirementDescription: '',
    website_hp: '',
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<LandingLeadSubmissionResult | null>(null);

  // Refs for synchronous double-click guard, spam fill-duration timer, and one-time form_start tracking
  const submittingRef = useRef(false);
  const mountedAtRef = useRef<number>(Date.now());
  const formStartedRef = useRef<boolean>(false);

  // Sync preselected service when navigating between different landing pages
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      serviceRequired: config.serviceCategory,
    }));
    setSubmitResult(null);
    setErrors({});
    setTouched({});
    mountedAtRef.current = Date.now();
    formStartedRef.current = false;
  }, [config.key, config.serviceCategory]);

  const trackFormStartOnce = (firstField: string) => {
    if (formStartedRef.current) return;
    formStartedRef.current = true;
    tracker.track('form_start', {
      leadType: 'service_landing',
      metadata: {
        service_category: config.serviceCategory,
        landing_page_name: config.landingPageName,
        landing_page_slug: config.slug,
        first_field: firstField,
      },
    });
  };

  const validateSingleField = (field: keyof FieldErrors, value: string): string => {
    const trimmed = value.trim();
    switch (field) {
      case 'fullName':
        if (!trimmed) return 'Full name is required.';
        if (trimmed.length < 2) return 'Please enter at least 2 characters.';
        return '';
      case 'email': {
        const res = validateLandingBusinessEmail(value);
        return res.isValid ? '' : res.message;
      }
      case 'mobile': {
        const res = validateLandingMobile(value);
        return res.isValid ? '' : res.message;
      }
      case 'company':
        if (!trimmed) return 'Company / Organisation name is required.';
        if (trimmed.length < 2) return 'Please enter a valid company or organisation name.';
        return '';
      case 'location':
        if (!trimmed) return 'Location / City is required.';
        if (trimmed.length < 2) return 'Please enter your city or site location.';
        return '';
      default:
        return '';
    }
  };

  const handleFieldChange = (field: keyof FormState, value: string) => {
    trackFormStartOnce(field);
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Real-time validation for Business Email ID & Mobile Number as the user types,
    // and live error clearing for other required fields once touched
    if (field === 'email' || field === 'mobile') {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const err = validateSingleField(field, value);
      setErrors((prev) => ({ ...prev, [field]: err || undefined }));
    } else if (
      (field === 'fullName' || field === 'company' || field === 'location') &&
      (touched[field] || errors[field])
    ) {
      const err = validateSingleField(field, value);
      setErrors((prev) => ({ ...prev, [field]: err || undefined }));
    }
  };

  const handleFieldBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateSingleField(field, formData[field]);
    setErrors((prev) => ({ ...prev, [field]: err || undefined }));
  };

  const emailIsValid = Boolean(formData.email.trim()) && !validateSingleField('email', formData.email);
  const mobileIsValid = Boolean(formData.mobile.trim()) && !validateSingleField('mobile', formData.mobile);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Synchronous guard to prevent duplicate rapid double-clicks
    if (submittingRef.current || isSubmitting) return;

    tracker.track('cta_click', {
      leadType: 'service_landing',
      metadata: {
        cta_label: config.ctaText,
        cta_location: 'quick_enquiry_form_submit',
        service_category: config.serviceCategory,
        landing_page_name: config.landingPageName,
      },
    });

    // Silent honeypot trap
    if (formData.website_hp.trim()) {
      return;
    }

    // Validate all required fields
    const newErrors: FieldErrors = {};
    const requiredFields: (keyof FieldErrors)[] = [
      'fullName',
      'email',
      'mobile',
      'company',
      'location',
    ];

    for (const f of requiredFields) {
      const msg = validateSingleField(f, formData[f]);
      if (msg) newErrors[f] = msg;
    }

    setTouched({
      fullName: true,
      email: true,
      mobile: true,
      company: true,
      location: true,
    });
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error('Please complete the highlighted fields', {
        description: Object.values(newErrors)[0],
      });
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const formFillDurationMs = Date.now() - mountedAtRef.current;

      const result = await submitLandingPageLead({
        fullName: formData.fullName,
        email: formData.email,
        mobile: formData.mobile,
        company: formData.company,
        designation: formData.designation,
        location: formData.location,
        serviceRequired: formData.serviceRequired || config.serviceCategory,
        serviceCategory: config.serviceCategory,
        requirementDescription: formData.requirementDescription,
        landingPageName: config.landingPageName,
        landingPageSlug: config.slug,
        website_hp: formData.website_hp,
        formFillDurationMs,
      });

      if (!result.success) {
        if (result.field === 'email' || result.field === 'mobile' || result.field === 'company' || result.field === 'location') {
          setErrors((prev) => ({
            ...prev,
            [result.field as keyof FieldErrors]: result.error || result.message,
          }));
        }
        toast.error('Unable to Submit Enquiry', {
          description: result.error || result.message,
        });
        return;
      }

      setSubmitResult(result);

      // Fire GA4 + GTM + Clarity + Internal Analytics conversion events
      if (!result.duplicate) {
        tracker.track('form_submit', {
          leadType: 'service_landing',
          leadId: result.leadId,
          metadata: {
            service_category: config.serviceCategory,
            landing_page_name: config.landingPageName,
            landing_page_slug: config.slug,
            lead_source: result.leadSource,
            city: formData.location.trim(),
          },
        });

        tracker.track('lead_generated', {
          leadType: 'service_landing',
          leadId: result.leadId,
          value: 1,
          currency: 'INR',
          metadata: {
            service_category: config.serviceCategory,
            landing_page_name: config.landingPageName,
            landing_page_slug: config.slug,
            lead_source: result.leadSource,
            company: formData.company.trim(),
            city: formData.location.trim(),
            jira_key: result.jiraKey || '',
          },
        });
      }

      toast.success(
        result.duplicate ? 'Enquiry Already Registered' : 'Enquiry Submitted Successfully!',
        {
          description: `Lead ID: ${result.leadId}. Our ${config.serviceCategory} specialist will connect shortly.`,
        }
      );
    } catch (err) {
      console.error('[QuickEnquiryForm Error]', err);
      toast.error('Submission Error', {
        description: 'Please retry or call our 24/7 desk at +91 77088 87878.',
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitResult(null);
    setFormData({
      fullName: '',
      email: '',
      mobile: '',
      company: '',
      designation: '',
      location: '',
      serviceRequired: config.serviceCategory,
      requirementDescription: '',
      website_hp: '',
    });
    setTouched({});
    setErrors({});
    mountedAtRef.current = Date.now();
    formStartedRef.current = false;
  };

  const inputBaseClass =
    'w-full min-h-[44px] px-3.5 py-2.5 bg-background border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all';

  return (
    <div
      id="quick-enquiry"
      className={cn(
        'bg-card text-card-foreground border border-border/80 rounded-2xl shadow-2xl shadow-slate-950/25 overflow-hidden scroll-mt-24',
        className
      )}
    >
      {/* Form Card Header */}
      <div className="px-6 py-5 bg-gradient-to-r from-[#0d2754] via-[#133b84] to-[#1855c2] text-white">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-white border border-white/20">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            Quick Enquiry
          </span>
          <span className="text-[11px] font-medium text-blue-100">
            Response SLA: &lt; 2 Business Hours
          </span>
        </div>
        <h2 className="text-xl font-bold leading-snug text-white">{config.formHeading}</h2>
        <p className="text-xs text-blue-100/90 mt-1 leading-relaxed">{config.formSubheading}</p>
      </div>

      {/* Form Body / Confirmation View */}
      <div className="p-5 sm:p-6">
        {submitResult ? (
          <div className="py-4 text-center space-y-5" role="status" aria-live="polite">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground">
                {submitResult.duplicate
                  ? 'Enquiry Already Registered'
                  : 'Thank You! Enquiry Received'}
              </h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                {submitResult.message}
              </p>
            </div>

            {/* Lead Reference Details Box */}
            <div className="bg-muted/50 border border-border rounded-xl p-4 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground font-medium">Lead Reference ID</span>
                <span className="font-mono font-bold text-primary text-sm">
                  {submitResult.leadId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground font-medium">Service Category</span>
                <span className="font-semibold text-foreground text-right">
                  {submitResult.serviceCategory}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground font-medium">Enquiry Date &amp; Time</span>
                <span className="text-foreground">{submitResult.enquiryDateTime}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground font-medium">Lead Status</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> {submitResult.leadStatus}
                </span>
              </div>
              {submitResult.jiraKey && (
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border/60">
                  <span className="text-muted-foreground font-medium">Follow-up Ticket</span>
                  <span className="font-mono font-semibold text-foreground">
                    {submitResult.jiraKey}
                  </span>
                </div>
              )}
            </div>

            {/* Immediate Escalation Actions */}
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={submitResult.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  tracker.track('whatsapp_click', {
                    leadType: 'service_landing',
                    leadId: submitResult.leadId,
                    metadata: {
                      location: 'form_success_whatsapp',
                      service_category: config.serviceCategory,
                      landing_page_name: config.landingPageName,
                    },
                  })
                }
                className="w-full min-h-[46px] px-4 py-2.5 bg-[#25D366] hover:bg-[#1da851] text-white font-semibold rounded-xl flex items-center justify-center gap-2 text-sm shadow-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Connect Instantly on WhatsApp
              </a>

              <a
                href="tel:+917708887878"
                onClick={() =>
                  tracker.track('phone_click', {
                    leadType: 'service_landing',
                    leadId: submitResult.leadId,
                    metadata: {
                      location: 'form_success_call',
                      service_category: config.serviceCategory,
                      landing_page_name: config.landingPageName,
                    },
                  })
                }
                className="w-full min-h-[44px] px-4 py-2 bg-primary/10 hover:bg-primary/15 text-primary font-semibold rounded-xl flex items-center justify-center gap-2 text-sm border border-primary/20 transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                Call 24/7 Desk: +91 77088 87878
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary pt-1 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Submit another enquiry
              </button>
            </div>
          </div>
        ) : (
          <form
            id={`quick-enquiry-form-${config.key}`}
            data-name={`LP_${config.key}`}
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col space-y-3.5"
          >
            {/* Invisible Honeypot Spam Protection Field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor={`website-hp-${config.key}`}>Company Website</label>
              <input
                id={`website-hp-${config.key}`}
                name="website_hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={formData.website_hp}
                onChange={(e) => setFormData((prev) => ({ ...prev, website_hp: e.target.value }))}
              />
            </div>

            {/* 1. Full Name – Required */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="lp-full-name"
                className="text-xs font-semibold text-foreground flex items-center justify-between"
              >
                <span>
                  Full Name <span className="text-destructive">*</span>
                </span>
              </label>
              <input
                id="lp-full-name"
                name="fullName"
                type="text"
                required
                autoComplete="name"
                placeholder="e.g. Rajesh Kumar"
                value={formData.fullName}
                onFocus={() => trackFormStartOnce('fullName')}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                onBlur={() => handleFieldBlur('fullName')}
                aria-invalid={Boolean(errors.fullName)}
                className={cn(
                  inputBaseClass,
                  errors.fullName ? 'border-destructive focus:border-destructive' : 'border-input focus:border-primary'
                )}
              />
              {errors.fullName && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* 2. Business Email ID – Required (Real-time Validation) */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="lp-business-email"
                className="text-xs font-semibold text-foreground flex items-center justify-between"
              >
                <span>
                  Business Email ID <span className="text-destructive">*</span>
                </span>
                {emailIsValid && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Valid work email
                  </span>
                )}
              </label>
              <input
                id="lp-business-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="e.g. rajesh@company.com"
                value={formData.email}
                onFocus={() => trackFormStartOnce('email')}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                onBlur={() => handleFieldBlur('email')}
                aria-invalid={Boolean(errors.email)}
                className={cn(
                  inputBaseClass,
                  errors.email
                    ? 'border-destructive focus:border-destructive'
                    : emailIsValid
                      ? 'border-emerald-500 focus:border-emerald-600'
                      : 'border-input focus:border-primary'
                )}
              />
              {errors.email && (
                <p className="text-xs text-destructive flex items-start gap-1 mt-0.5 leading-snug">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* 3. Mobile Number – Required (Real-time Validation) */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="lp-mobile-number"
                className="text-xs font-semibold text-foreground flex items-center justify-between"
              >
                <span>
                  Mobile Number <span className="text-destructive">*</span>
                </span>
                {mobileIsValid && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Valid number
                  </span>
                )}
              </label>
              <input
                id="lp-mobile-number"
                name="mobile"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                placeholder="e.g. +91 98765 43210"
                value={formData.mobile}
                onFocus={() => trackFormStartOnce('mobile')}
                onChange={(e) => handleFieldChange('mobile', e.target.value)}
                onBlur={() => handleFieldBlur('mobile')}
                aria-invalid={Boolean(errors.mobile)}
                className={cn(
                  inputBaseClass,
                  errors.mobile
                    ? 'border-destructive focus:border-destructive'
                    : mobileIsValid
                      ? 'border-emerald-500 focus:border-emerald-600'
                      : 'border-input focus:border-primary'
                )}
              />
              {errors.mobile && (
                <p className="text-xs text-destructive flex items-start gap-1 mt-0.5 leading-snug">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{errors.mobile}</span>
                </p>
              )}
            </div>

            {/* 4. Company / Organisation Name – Required */}
            <div className="flex flex-col gap-1">
              <label htmlFor="lp-company" className="text-xs font-semibold text-foreground">
                Company / Organisation Name <span className="text-destructive">*</span>
              </label>
              <input
                id="lp-company"
                name="company"
                type="text"
                required
                autoComplete="organization"
                placeholder="e.g. Acme Manufacturing India Pvt. Ltd."
                value={formData.company}
                onFocus={() => trackFormStartOnce('company')}
                onChange={(e) => handleFieldChange('company', e.target.value)}
                onBlur={() => handleFieldBlur('company')}
                aria-invalid={Boolean(errors.company)}
                className={cn(
                  inputBaseClass,
                  errors.company ? 'border-destructive focus:border-destructive' : 'border-input focus:border-primary'
                )}
              />
              {errors.company && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.company}
                </p>
              )}
            </div>

            {/* 5. Designation – Optional */}
            <div className="flex flex-col gap-1">
              <label htmlFor="lp-designation" className="text-xs font-semibold text-foreground">
                Designation <span className="text-muted-foreground font-normal">(Optional)</span>
              </label>
              <input
                id="lp-designation"
                name="designation"
                type="text"
                autoComplete="organization-title"
                placeholder="e.g. Admin Head / Facility Manager / CISO"
                value={formData.designation}
                onFocus={() => trackFormStartOnce('designation')}
                onChange={(e) => handleFieldChange('designation', e.target.value)}
                className={cn(inputBaseClass, 'border-input focus:border-primary')}
              />
            </div>

            {/* 6. Location / City – Required */}
            <div className="flex flex-col gap-1">
              <label htmlFor="lp-location" className="text-xs font-semibold text-foreground">
                Location / City <span className="text-destructive">*</span>
              </label>
              <input
                id="lp-location"
                name="location"
                type="text"
                required
                autoComplete="address-level2"
                placeholder="e.g. Chennai, Bengaluru, Hyderabad, Mumbai, Delhi NCR"
                value={formData.location}
                onFocus={() => trackFormStartOnce('location')}
                onChange={(e) => handleFieldChange('location', e.target.value)}
                onBlur={() => handleFieldBlur('location')}
                aria-invalid={Boolean(errors.location)}
                className={cn(
                  inputBaseClass,
                  errors.location ? 'border-destructive focus:border-destructive' : 'border-input focus:border-primary'
                )}
              />
              {errors.location && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.location}
                </p>
              )}
            </div>

            {/* 7. Service Required – Automatically Preselected */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="lp-service-required"
                className="text-xs font-semibold text-foreground flex items-center justify-between"
              >
                <span>
                  Service Required <span className="text-destructive">*</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wide text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  Preselected
                </span>
              </label>
              <select
                id="lp-service-required"
                name="serviceRequired"
                required
                value={formData.serviceRequired}
                onFocus={() => trackFormStartOnce('serviceRequired')}
                onChange={(e) => handleFieldChange('serviceRequired', e.target.value)}
                className={cn(inputBaseClass, 'border-input focus:border-primary bg-muted/30 font-medium')}
              >
                {ALL_SERVICE_CATEGORIES.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            {/* 8. Requirement Description – Optional */}
            <div className="flex flex-col gap-1">
              <label htmlFor="lp-requirement" className="text-xs font-semibold text-foreground">
                Requirement Description{' '}
                <span className="text-muted-foreground font-normal">(Optional)</span>
              </label>
              <textarea
                id="lp-requirement"
                name="requirementDescription"
                rows={3}
                placeholder={config.requirementPlaceholder}
                value={formData.requirementDescription}
                onFocus={() => trackFormStartOnce('requirementDescription')}
                onChange={(e) => handleFieldChange('requirementDescription', e.target.value)}
                className={cn(
                  'w-full px-3.5 py-2.5 bg-background border border-input focus:border-primary rounded-lg text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-y'
                )}
              />
            </div>

            {/* Service-Specific Submit CTA Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] py-3 mt-1 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/35 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Your Enquiry...</span>
                </>
              ) : (
                <>
                  <span>{config.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>

            {/* Trust & Privacy Microcopy */}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground pt-0.5 text-center">
              <Lock className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>100% Confidential B2B Enquiry • ISO 9001:2015 Certified Process</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default QuickEnquiryForm;
