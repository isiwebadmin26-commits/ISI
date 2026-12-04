// src/services/landingLeadService.ts
// Unified client-side lead service for all 8 dedicated service landing pages.
// Calls the central /api/landing-lead orchestrator (Google Sheets + Email + WhatsApp + JIRA + DB)
// with client-side real-time validation, duplicate prevention, and automatic metadata capture.

import { getUtmParams } from '@/utils/utm';
import { generateLeadNumber, normalizeLeadSource } from '@/utils/leadNumber';
import { validateWorkEmail } from '@/utils/validation';
import { sendToSheet } from '@/services/formService';

export interface LandingLeadSubmissionInput {
  fullName: string;
  email: string;
  mobile: string;
  company: string;
  designation?: string;
  location: string;
  serviceRequired: string;
  serviceCategory: string;
  requirementDescription?: string;
  landingPageName: string;
  landingPageSlug: string;
  website_hp?: string;
  formFillDurationMs?: number;
}

export interface LandingLeadSubmissionResult {
  success: boolean;
  duplicate?: boolean;
  leadId: string;
  enquiryDateTime: string;
  landingPageName: string;
  landingPageUrl: string;
  serviceCategory: string;
  leadSource: string;
  leadStatus: string;
  jiraKey?: string;
  whatsappUrl: string;
  integrations?: {
    googleSheets: string;
    email: string;
    whatsapp: string;
    jira: string;
  };
  message: string;
  error?: string;
  field?: string;
}

const CLIENT_DEDUP_KEY = 'isi_lp_recent_submissions';
const CLIENT_DEDUP_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

export function getISTDateTimeString(): string {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffset);
  const dd = String(ist.getUTCDate()).padStart(2, '0');
  const mon = ist.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const yyyy = ist.getUTCFullYear();
  const hh = String(ist.getUTCHours()).padStart(2, '0');
  const mm = String(ist.getUTCMinutes()).padStart(2, '0');
  const ss = String(ist.getUTCSeconds()).padStart(2, '0');
  return `${dd}-${mon}-${yyyy} ${hh}:${mm}:${ss} IST`;
}

/**
 * Real-time mobile number validation tailored for Indian & international business numbers.
 */
export function validateLandingMobile(raw: string): { isValid: boolean; message: string } {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { isValid: false, message: 'Mobile number is required.' };
  }

  const normalized = trimmed.replace(/[+\-()\s]/g, '');
  const digits = normalized.replace(/\D/g, '');
  const hasInvalidChars = /[^0-9]/.test(normalized);

  if (hasInvalidChars) {
    return { isValid: false, message: 'Enter digits only (optional +, spaces, or hyphens).' };
  }
  if (digits.length < 10) {
    return { isValid: false, message: 'Enter at least 10 digits (e.g., +91 98765 43210).' };
  }
  if (digits.length > 15) {
    return { isValid: false, message: 'Mobile number cannot exceed 15 digits.' };
  }
  if (/^(\d)\1{9,}$/.test(digits)) {
    return { isValid: false, message: 'Please enter a valid active mobile number.' };
  }
  if (digits.length === 10 && !/^[6-9]/.test(digits)) {
    return { isValid: false, message: 'Indian 10-digit mobile numbers must start with 6, 7, 8, or 9.' };
  }
  if (digits.length === 12 && digits.startsWith('91') && !/^91[6-9]/.test(digits)) {
    return { isValid: false, message: 'Please enter a valid +91 mobile number.' };
  }

  return { isValid: true, message: '' };
}

/**
 * Real-time business email validation.
 */
export function validateLandingBusinessEmail(raw: string): { isValid: boolean; message: string } {
  return validateWorkEmail(raw);
}

/**
 * Builds a pre-filled WhatsApp click-to-chat escalation URL for immediate sales connect.
 */
export function buildDirectWhatsAppUrl(params: {
  leadId?: string;
  serviceCategory: string;
  fullName?: string;
  company?: string;
  location?: string;
  requirementDescription?: string;
}): string {
  const lines = [
    `Hello ISI Security Team,`,
    params.leadId
      ? `I just submitted an enquiry for *${params.serviceCategory}* (Lead ID: *${params.leadId}*).`
      : `I would like to enquire about *${params.serviceCategory}*.`,
    params.fullName ? `Name: ${params.fullName}` : null,
    params.company ? `Company: ${params.company}` : null,
    params.location ? `City: ${params.location}` : null,
    params.requirementDescription
      ? `Requirement: ${params.requirementDescription.slice(0, 200)}`
      : null,
  ].filter(Boolean);

  return `https://wa.me/917708887878?text=${encodeURIComponent(lines.join('\n'))}`;
}

interface StoredSubmission {
  fingerprint: string;
  leadId: string;
  enquiryDateTime: string;
  jiraKey?: string;
  whatsappUrl: string;
  timestamp: number;
}

function getClientFingerprint(email: string, mobile: string, serviceCategory: string): string {
  const e = email.trim().toLowerCase();
  const p = mobile.replace(/\D/g, '').slice(-10);
  const s = serviceCategory.trim().toLowerCase();
  return `${e}|${p}|${s}`;
}

function checkClientDuplicate(fingerprint: string): StoredSubmission | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(CLIENT_DEDUP_KEY);
    if (!raw) return null;
    const list: StoredSubmission[] = JSON.parse(raw);
    const now = Date.now();
    const valid = list.filter((item) => now - item.timestamp <= CLIENT_DEDUP_WINDOW_MS);
    sessionStorage.setItem(CLIENT_DEDUP_KEY, JSON.stringify(valid));
    return valid.find((item) => item.fingerprint === fingerprint) || null;
  } catch {
    return null;
  }
}

function recordClientSubmission(entry: StoredSubmission): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = sessionStorage.getItem(CLIENT_DEDUP_KEY);
    const list: StoredSubmission[] = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    const filtered = list.filter(
      (item) => now - item.timestamp <= CLIENT_DEDUP_WINDOW_MS && item.fingerprint !== entry.fingerprint
    );
    filtered.push(entry);
    sessionStorage.setItem(CLIENT_DEDUP_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage errors in private browsing modes
  }
}

/**
 * Submits a landing page enquiry through the centralized ISI Lead Management pipeline.
 */
export async function submitLandingPageLead(
  input: LandingLeadSubmissionInput
): Promise<LandingLeadSubmissionResult> {
  const utm = getUtmParams();
  const landingPageUrl = typeof window !== 'undefined' ? window.location.href : `https://www.isisecurity.in${input.landingPageSlug}`;
  const referrer = typeof document !== 'undefined' ? document.referrer : '';
  const leadSource = normalizeLeadSource(utm.utmSource, referrer, landingPageUrl);

  // Client-side duplicate check (prevents accidental double submissions across refreshes)
  const fingerprint = getClientFingerprint(input.email, input.mobile, input.serviceCategory);
  const existing = checkClientDuplicate(fingerprint);
  if (existing) {
    return {
      success: true,
      duplicate: true,
      leadId: existing.leadId,
      enquiryDateTime: existing.enquiryDateTime,
      landingPageName: input.landingPageName,
      landingPageUrl,
      serviceCategory: input.serviceCategory,
      leadSource,
      leadStatus: 'New',
      jiraKey: existing.jiraKey,
      whatsappUrl: existing.whatsappUrl,
      message: `Your enquiry (${existing.leadId}) was already submitted. Our team has your details and will reach out shortly.`,
    };
  }

  const requestPayload = {
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    mobile: input.mobile.trim(),
    company: input.company.trim(),
    designation: (input.designation || '').trim(),
    location: input.location.trim(),
    serviceRequired: input.serviceRequired.trim(),
    serviceCategory: input.serviceCategory.trim(),
    requirementDescription: (input.requirementDescription || '').trim(),
    landingPageName: input.landingPageName,
    landingPageUrl,
    referrer,
    utmSource: utm.utmSource,
    utmMedium: utm.utmMedium,
    utmCampaign: utm.utmCampaign,
    utmTerm: utm.utmTerm,
    utmContent: utm.utmContent,
    website_hp: input.website_hp || '',
    formFillDurationMs: input.formFillDurationMs,
  };

  try {
    const response = await fetch('/api/landing-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestPayload),
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok || !data.success) {
        return {
          success: false,
          leadId: '',
          enquiryDateTime: getISTDateTimeString(),
          landingPageName: input.landingPageName,
          landingPageUrl,
          serviceCategory: input.serviceCategory,
          leadSource,
          leadStatus: 'Error',
          whatsappUrl: buildDirectWhatsAppUrl({
            serviceCategory: input.serviceCategory,
            fullName: input.fullName,
            company: input.company,
            location: input.location,
            requirementDescription: input.requirementDescription,
          }),
          message: data.error || 'Please verify your details and try again.',
          error: data.error,
          field: data.field,
        };
      }

      const whatsappUrl =
        data.whatsappUrl ||
        buildDirectWhatsAppUrl({
          leadId: data.leadId,
          serviceCategory: input.serviceCategory,
          fullName: input.fullName,
          company: input.company,
          location: input.location,
          requirementDescription: input.requirementDescription,
        });

      recordClientSubmission({
        fingerprint,
        leadId: data.leadId,
        enquiryDateTime: data.enquiryDateTime || getISTDateTimeString(),
        jiraKey: data.jiraKey,
        whatsappUrl,
        timestamp: Date.now(),
      });

      return {
        ...data,
        whatsappUrl,
      };
    }
  } catch (networkErr) {
    console.warn('[LandingLead API Fallback Triggered]', networkErr);
  }

  // Fallback path (e.g., local Vite preview without Express API server running)
  const fallbackRes = await sendToSheet('Landing_Page_Leads', {
    fullName: requestPayload.fullName,
    name: requestPayload.fullName,
    email: requestPayload.email,
    workEmail: requestPayload.email,
    phone: requestPayload.mobile,
    phoneNumber: requestPayload.mobile,
    company: requestPayload.company,
    companyName: requestPayload.company,
    designation: requestPayload.designation,
    location: requestPayload.location,
    city: requestPayload.location,
    serviceCategory: requestPayload.serviceCategory,
    serviceRequired: requestPayload.serviceRequired,
    serviceRequested: requestPayload.serviceCategory,
    requirementDescription: requestPayload.requirementDescription,
    message:
      requestPayload.requirementDescription ||
      `Enquiry from ${requestPayload.landingPageName} (${requestPayload.location})`,
    landingPageName: requestPayload.landingPageName,
    landingPageUrl,
    leadStatus: 'New',
    status: 'New',
    jobQuestion: 'No',
    leadType: 'sales',
  });

  if (!fallbackRes.success) {
    return {
      success: false,
      leadId: '',
      enquiryDateTime: getISTDateTimeString(),
      landingPageName: input.landingPageName,
      landingPageUrl,
      serviceCategory: input.serviceCategory,
      leadSource,
      leadStatus: 'Rejected',
      whatsappUrl: buildDirectWhatsAppUrl({ serviceCategory: input.serviceCategory }),
      message: fallbackRes.message || 'Validation failed. Please check your business email.',
      error: fallbackRes.message,
    };
  }

  const leadId = fallbackRes.leadNumber || generateLeadNumber();
  const enquiryDateTime = getISTDateTimeString();
  const whatsappUrl = buildDirectWhatsAppUrl({
    leadId,
    serviceCategory: input.serviceCategory,
    fullName: input.fullName,
    company: input.company,
    location: input.location,
    requirementDescription: input.requirementDescription,
  });

  recordClientSubmission({
    fingerprint,
    leadId,
    enquiryDateTime,
    jiraKey: fallbackRes.jiraKey,
    whatsappUrl,
    timestamp: Date.now(),
  });

  return {
    success: true,
    leadId,
    enquiryDateTime,
    landingPageName: input.landingPageName,
    landingPageUrl,
    serviceCategory: input.serviceCategory,
    leadSource,
    leadStatus: 'New',
    jiraKey: fallbackRes.jiraKey,
    whatsappUrl,
    integrations: {
      googleSheets: 'Synced',
      email: 'Queued',
      whatsapp: 'Link Ready',
      jira: fallbackRes.jiraKey ? 'Created' : 'Queued',
    },
    message: 'Thank you! Your enquiry has been registered and routed to our specialist team.',
  };
}
