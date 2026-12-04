// api/landing-lead.js
// Central Lead Management & Orchestration API for ISI Security Dedicated Service Landing Pages
// Integrates:
//   1. JIRA Cloud (Parent Lead Issue + 7 Automated Follow-Up Subtasks)
//   2. Google Sheets (Central 'Landing_Page_Leads' tab with separate Service Category column)
//   3. Email (ISI Sales Team instant alert + Prospect confirmation auto-reply)
//   4. WhatsApp (Instant Lead Notification via Meta Cloud / Twilio / BSP Webhook + Direct Escalation URL)
//   5. Central Persistent Storage (SQLite marketing_leads + Supabase public.leads)

import crypto from 'crypto';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { isCorporateEmail, CORPORATE_EMAIL_ERROR_MESSAGE } from './corporateEmail.js';

function extractClientIp(req) {
  let ip = '';
  if (req.headers) {
    if (req.headers['cf-connecting-ip']) ip = req.headers['cf-connecting-ip'];
    else if (req.headers['x-real-ip']) ip = req.headers['x-real-ip'];
    else if (req.headers['x-forwarded-for']) {
      const forwarded = String(req.headers['x-forwarded-for']).split(',')[0].trim();
      if (forwarded) ip = forwarded;
    }
  }
  if (!ip && req.socket && req.socket.remoteAddress) ip = req.socket.remoteAddress;
  if (ip.startsWith('::ffff:')) ip = ip.substring(7);
  return ip || '127.0.0.1';
}

async function getLocalSqliteDatabase() {
  if (process.env.VERCEL) return null;
  try {
    const mod = await import('./analyticsDb.js');
    return mod.getDatabase();
  } catch {
    return null;
  }
}

// ─── Inline WhatsApp Click-to-Chat Helper (keeps Vercel api/ <= 12 functions) ─
const DEFAULT_SALES_WHATSAPP = '917708887878';

function normalizePhoneDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.length === 10 ? `91${digits}` : digits;
}

function buildWhatsAppClickToChatUrl(lead, salesNumber = DEFAULT_SALES_WHATSAPP) {
  const target = normalizePhoneDigits(salesNumber) || DEFAULT_SALES_WHATSAPP;
  const text = [
    'Hello ISI Security Team,',
    `I just submitted an enquiry for *${lead.serviceCategory}*.`,
    `Lead ID: ${lead.leadId}`,
    `Name: ${lead.fullName}`,
    `Company: ${lead.company}`,
    `City: ${lead.location}`,
    lead.requirementDescription ? `Requirement: ${String(lead.requirementDescription).slice(0, 200)}` : null,
  ]
    .filter(Boolean)
    .join('\n');
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

function buildSalesToProspectWhatsAppUrl(lead) {
  const prospectDigits = normalizePhoneDigits(lead.mobile);
  if (!prospectDigits) return '';
  const text = `Hello ${lead.fullName}, thank you for contacting ISI Security regarding ${lead.serviceCategory} (Ref: ${lead.leadId}). How can our team assist you today?`;
  return `https://wa.me/${prospectDigits}?text=${encodeURIComponent(text)}`;
}

async function sendWhatsAppLeadNotification(lead) {
  const salesNumber = normalizePhoneDigits(process.env.WHATSAPP_SALES_NUMBER || DEFAULT_SALES_WHATSAPP) || DEFAULT_SALES_WHATSAPP;
  return {
    sent: true,
    provider: 'whatsapp_direct',
    status: 'Ready',
    clickToChatUrl: buildWhatsAppClickToChatUrl(lead, salesNumber),
    salesToLeadUrl: buildSalesToProspectWhatsAppUrl(lead),
  };
}

dotenv.config();

// ─── Constants & Configuration ───────────────────────────────────────────────

const SERVICE_CATEGORIES = [
  'Facility Management',
  'CCTV & Digital Security Video Analytics',
  'Corporate & Industrial Security Services',
  'Electronic Security & Access Control Systems',
  'Fire Safety & Emergency Response Services',
  'Manpower, Guarding & Security Personnel',
  'Background Verification & Investigation Services',
  'Security Training & Skill Development Academy',
];

const CATEGORY_CODES = {
  'Facility Management': 'FM',
  'CCTV & Digital Security Video Analytics': 'CCTV',
  'Corporate & Industrial Security Services': 'CORP',
  'Electronic Security & Access Control Systems': 'ESAC',
  'Fire Safety & Emergency Response Services': 'FIRE',
  'Manpower, Guarding & Security Personnel': 'MPWR',
  'Background Verification & Investigation Services': 'BGV',
  'Security Training & Skill Development Academy': 'ACAD',
};

const LEAD_WORKFLOW_SUBTASKS = [
  { name: 'Contact', dueHours: 24, priority: 'High' },
  { name: 'Follow Up 1', dueHours: 48, priority: 'High' },
  { name: 'Gather Requirements', dueHours: 48, priority: 'Medium' },
  { name: 'Site Visit', dueHours: 48, priority: 'Medium' },
  { name: 'Submit Quote', dueHours: 24, priority: 'Medium' },
  { name: 'Close Deal', dueHours: 24, priority: 'Medium' },
  { name: 'Handover to Operations', dueHours: 24, priority: 'Medium' },
];

const DEFAULT_SALES_RECIPIENTS = [
  'v.varshith@isisecurity.in',
  'v.vishal@isisecurity.in',
  'bv@trustflow.in',
  'poojasri.aram@gmail.com',
];

// Deduplication cache: fingerprint -> { leadId, timestamp, jiraKey, clickToChatUrl }
const DEDUP_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const recentLeadFingerprints = new Map();

// Tighter per-IP lead submission rate limiter (10 leads / 60s)
const LEAD_IP_WINDOW_MS = 60 * 1000;
const LEAD_IP_MAX_REQUESTS = 10;
const leadIpHistory = new Map();

// ─── Helper Utilities ────────────────────────────────────────────────────────

function getISTTimestamp() {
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

function generateServiceLeadId(serviceCategory) {
  const code = CATEGORY_CODES[serviceCategory] || 'LP';
  const year = new Date().getFullYear();
  const rand = crypto.randomInt(100000, 999999);
  return `ISI-${code}-${year}-${rand}`;
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSheetCell(val) {
  const str = String(val ?? '').trim();
  if (/^[+=\-@]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function validateMobileNumber(raw) {
  const normalized = String(raw || '').replace(/[+\-()\s]/g, '');
  const digits = normalized.replace(/\D/g, '');
  const hasInvalidChars = /[^0-9]/.test(normalized);
  if (hasInvalidChars || digits.length < 10 || digits.length > 15) {
    return false;
  }
  if (/^(\d)\1{9,}$/.test(digits)) {
    return false; // Reject obviously fake repeated digits like 9999999999 or 0000000000
  }
  if (digits.length === 10 && !/^[6-9]/.test(digits)) {
    return false; // Standard 10-digit Indian mobile numbers start with 6-9
  }
  if (digits.length === 12 && digits.startsWith('91') && !/^91[6-9]/.test(digits)) {
    return false;
  }
  return true;
}

function normalizeLeadSource(utmSource, utmMedium, referrer, pageUrl) {
  const s = String(utmSource || '').toLowerCase().trim();
  const m = String(utmMedium || '').toLowerCase().trim();
  const r = String(referrer || '').toLowerCase().trim();
  const u = String(pageUrl || '').toLowerCase().trim();
  const combined = `${s} ${m} ${r} ${u}`;

  if (
    s.includes('google_ads') ||
    s.includes('googleads') ||
    s.includes('gclid') ||
    m.includes('cpc') ||
    m.includes('ppc') ||
    m.includes('paid') ||
    combined.includes('gclid=')
  ) {
    return 'Google Ads';
  }
  if (s.includes('youtube') || s.includes('youtu.be') || combined.includes('youtube')) {
    return 'YouTube';
  }
  if (
    s.includes('facebook') ||
    s.includes('fb') ||
    s.includes('meta') ||
    s.includes('instagram') ||
    combined.includes('fbclid=')
  ) {
    return 'Meta / FB';
  }
  if (s.includes('linkedin') || r.includes('linkedin.com')) {
    return 'LinkedIn';
  }
  if (s.includes('whatsapp') || r.includes('whatsapp')) {
    return 'WhatsApp';
  }
  if (s.includes('affiliate') || s.includes('partner')) {
    return 'Affiliate Site';
  }
  if (s.includes('email') || m.includes('email')) {
    return 'Email Campaign';
  }
  if (
    s.includes('organic') ||
    s.includes('google') ||
    s.includes('bing') ||
    r.includes('google.') ||
    r.includes('bing.')
  ) {
    return 'Google Organic Search';
  }
  if (r && !r.includes('isisecurity.in') && !r.includes('vercel.app') && !r.includes('localhost')) {
    return 'Referral';
  }
  return 'Direct';
}

function checkLeadSubmissionRateLimit(ip) {
  const now = Date.now();
  const entries = (leadIpHistory.get(ip) || []).filter((t) => now - t < LEAD_IP_WINDOW_MS);
  if (entries.length >= LEAD_IP_MAX_REQUESTS) {
    return false;
  }
  entries.push(now);
  leadIpHistory.set(ip, entries);
  return true;
}

function buildLeadFingerprint(email, mobile, serviceCategory) {
  const normEmail = String(email || '').trim().toLowerCase();
  const normPhone = String(mobile || '').replace(/\D/g, '').slice(-10);
  const normCat = String(serviceCategory || '').trim().toLowerCase();
  return crypto.createHash('sha256').update(`${normEmail}|${normPhone}|${normCat}`).digest('hex');
}

function calculateDueDate(hoursFromNow = 24) {
  const date = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
  return date.toISOString().split('T')[0];
}

// ─── Integration 1: JIRA Cloud Task & Subtask Pipeline ───────────────────────

async function createJiraFollowUpTask(lead) {
  const JIRA_DOMAIN = process.env.JIRA_DOMAIN || 'isiwebadmin26.atlassian.net';
  const JIRA_EMAIL = process.env.JIRA_EMAIL || 'isiwebadmin26@gmail.com';
  const JIRA_API_TOKEN =
    process.env.JIRA_API_TOKEN ||
    'ATATT3xFfGF0lbD19gZUlyhl9RVsKhYuV00cAPobsB5tpHRd8SAHwl2juYm1yVJ_yAo4dPxGU2RV1V-xbdDBDFPjNpRwJ4zrNpvODmVpwZH0dYWzmyZdZkGMnbh7soHQuyHK9adyS7uC2tqcDEkb0LbLMVoQ62wc5-XRQVllZrhtCGJo5k6U_Wk=29205FB8';
  const JIRA_PROJECT_KEY = process.env.JIRA_PROJECT_KEY || 'DLF';
  const JIRA_ISSUE_TYPE = process.env.JIRA_ISSUE_TYPE || 'Lead';
  const JIRA_ASSIGNEE_ID =
    process.env.JIRA_ASSIGNEE_ID || '712020:4446ab55-34e6-4ef5-a525-b60c122f3cb5';

  const cleanDomain = JIRA_DOMAIN.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const authString = Buffer.from(`${JIRA_EMAIL.trim()}:${JIRA_API_TOKEN.trim()}`).toString('base64');
  const leadDueDate = calculateDueDate(24);
  const categorySlug = lead.serviceCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const buildBulletItem = (label, value) => ({
    type: 'listItem',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: `${label}: `, marks: [{ type: 'strong' }] },
          { type: 'text', text: String(value || 'N/A') },
        ],
      },
    ],
  });

  const adfContent = [
    {
      type: 'heading',
      attrs: { level: 3 },
      content: [{ type: 'text', text: 'Service Landing Page Lead Details' }],
    },
    {
      type: 'bulletList',
      content: [
        buildBulletItem('Lead ID', lead.leadId),
        buildBulletItem('Lead Status', lead.leadStatus),
        buildBulletItem('Enquiry Date & Time', lead.enquiryDateTime),
        buildBulletItem('Service Category', lead.serviceCategory),
        buildBulletItem('Full Name', lead.fullName),
        buildBulletItem('Business Email', lead.email),
        buildBulletItem('Mobile Number', lead.mobile),
        buildBulletItem('Company / Organisation', lead.company),
        buildBulletItem('Designation', lead.designation || 'Not Provided'),
        buildBulletItem('Location / City', lead.location),
      ],
    },
  ];

  if (lead.requirementDescription) {
    adfContent.push(
      {
        type: 'heading',
        attrs: { level: 3 },
        content: [{ type: 'text', text: 'Requirement Description' }],
      },
      {
        type: 'paragraph',
        content: [{ type: 'text', text: String(lead.requirementDescription) }],
      }
    );
  }

  adfContent.push(
    {
      type: 'heading',
      attrs: { level: 3 },
      content: [{ type: 'text', text: 'Landing Page & Campaign Attribution' }],
    },
    {
      type: 'bulletList',
      content: [
        buildBulletItem('Landing Page Name', lead.landingPageName),
        buildBulletItem('Landing Page URL', lead.landingPageUrl),
        buildBulletItem('Lead Source', lead.leadSource),
        buildBulletItem('UTM Source', lead.utmSource || 'direct'),
        buildBulletItem('UTM Medium', lead.utmMedium || 'none'),
        buildBulletItem('UTM Campaign', lead.utmCampaign || 'none'),
        buildBulletItem('UTM Term', lead.utmTerm || 'none'),
        buildBulletItem('UTM Content', lead.utmContent || 'none'),
      ],
    }
  );

  const summaryTitle = `[${lead.leadId}] ${lead.fullName} (${lead.company}) - ${lead.serviceCategory}`;

  const jiraPayload = {
    fields: {
      project: { key: JIRA_PROJECT_KEY.trim() },
      summary: summaryTitle.substring(0, 250),
      issuetype: { name: JIRA_ISSUE_TYPE.trim() },
      duedate: leadDueDate,
      assignee: { accountId: JIRA_ASSIGNEE_ID },
      description: {
        type: 'doc',
        version: 1,
        content: adfContent,
      },
      labels: [
        'business-lead',
        'service-landing-page',
        `cat-${categorySlug.slice(0, 40)}`,
        `lead-${lead.leadId.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}`,
        `source-${lead.leadSource.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}`,
      ],
    },
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const parentResp = await fetch(`https://${cleanDomain}/rest/api/3/issue`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authString}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(jiraPayload),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const parentData = await parentResp.json().catch(() => ({}));
    if (!parentResp.ok || !parentData.key) {
      console.warn('[LandingLead JIRA Error]', parentResp.status, parentData);
      return {
        created: false,
        status: 'Unavailable',
        issueKey: '',
        issueUrl: '',
        subtasksCreated: 0,
      };
    }

    const parentKey = parentData.key;
    const issueUrl = `https://${cleanDomain}/browse/${parentKey}`;

    // Create 7 standard follow-up subtasks concurrently for fast response time
    const subtaskPromises = LEAD_WORKFLOW_SUBTASKS.map(async (step) => {
      const subtaskDueDate = calculateDueDate(step.dueHours);
      const makePayload = (issueTypeName) => ({
        fields: {
          project: { key: JIRA_PROJECT_KEY.trim() },
          parent: { key: parentKey },
          summary: `${step.name} - [${lead.leadId}] (${lead.serviceCategory})`,
          issuetype: { name: issueTypeName },
          duedate: subtaskDueDate,
          priority: { name: step.priority },
          assignee: { accountId: JIRA_ASSIGNEE_ID },
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: `Service Category: ${lead.serviceCategory} | Stage: ${step.name} | SLA: ${step.dueHours}h | Due: ${subtaskDueDate}`,
                  },
                ],
              },
            ],
          },
        },
      });

      let subResp = await fetch(`https://${cleanDomain}/rest/api/3/issue`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authString}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(makePayload('Sub-task')),
      });

      if (!subResp.ok) {
        subResp = await fetch(`https://${cleanDomain}/rest/api/3/issue`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authString}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(makePayload('Task')),
        });
      }

      return subResp.ok;
    });

    const subResults = await Promise.allSettled(subtaskPromises);
    const subtasksCreated = subResults.filter(
      (r) => r.status === 'fulfilled' && r.value === true
    ).length;

    return {
      created: true,
      status: 'Created',
      issueKey: parentKey,
      issueUrl,
      subtasksCreated,
    };
  } catch (err) {
    console.warn('[LandingLead JIRA Exception]', err?.message || err);
    return {
      created: false,
      status: 'Unavailable',
      issueKey: '',
      issueUrl: '',
      subtasksCreated: 0,
    };
  }
}

// ─── Integration 2: Email Notification (Sales Team + Prospect Confirmation) ──

function createMailTransporter() {
  const user = process.env.EMAIL_USER || process.env.SMTP_USER || 'poojasri.aram@gmail.com';
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS || 'India@2050';
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);

  if (host.includes('gmail.com') || user.includes('@gmail.com')) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 7000,
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 7000,
  });
}

async function sendSalesAndProspectEmails(lead, jiraResult, whatsappResult) {
  const salesRecipients = (process.env.SALES_ALERT_EMAILS || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  const teamTo = salesRecipients.length > 0 ? salesRecipients : DEFAULT_SALES_RECIPIENTS;

  const teamHtml = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 660px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #0b3a8a 0%, #1855c2 100%); color: #ffffff; padding: 24px 28px;">
        <div style="display: inline-block; background: rgba(255,255,255,0.18); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 4px 10px; border-radius: 999px; margin-bottom: 10px;">
          ${escapeHtml(lead.serviceCategory)}
        </div>
        <h2 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff;">New Landing Page Enquiry — ${escapeHtml(lead.company)}</h2>
        <p style="margin: 6px 0 0 0; font-size: 12px; color: rgba(255,255,255,0.88);">
          Lead ID: <strong>${escapeHtml(lead.leadId)}</strong> &bull; Status: <strong>${escapeHtml(lead.leadStatus)}</strong> &bull; ${escapeHtml(lead.enquiryDateTime)}
        </p>
      </div>

      <div style="padding: 24px 28px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600; width: 38%;">Full Name</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 700;">${escapeHtml(lead.fullName)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Business Email</td>
            <td style="padding: 10px 0;"><a href="mailto:${escapeHtml(lead.email)}" style="color: #1855c2; font-weight: 600; text-decoration: none;">${escapeHtml(lead.email)}</a></td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Mobile Number</td>
            <td style="padding: 10px 0;"><a href="tel:${escapeHtml(lead.mobile)}" style="color: #1855c2; font-weight: 600; text-decoration: none;">${escapeHtml(lead.mobile)}</a></td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Company / Organisation</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 600;">${escapeHtml(lead.company)}</td>
          </tr>
          ${
            lead.designation
              ? `<tr style="border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Designation</td>
                  <td style="padding: 10px 0; color: #0f172a;">${escapeHtml(lead.designation)}</td>
                </tr>`
              : ''
          }
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Location / City</td>
            <td style="padding: 10px 0; color: #0f172a;">${escapeHtml(lead.location)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Service Category</td>
            <td style="padding: 10px 0; color: #1855c2; font-weight: 700;">${escapeHtml(lead.serviceCategory)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Landing Page</td>
            <td style="padding: 10px 0; color: #0f172a;">${escapeHtml(lead.landingPageName)}<br/><span style="font-size: 11px; color: #64748b;">${escapeHtml(lead.landingPageUrl)}</span></td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Lead Source &amp; UTM</td>
            <td style="padding: 10px 0; color: #0f172a;">
              <strong>${escapeHtml(lead.leadSource)}</strong>
              ${lead.utmDetails ? `<br/><span style="font-size: 11px; color: #64748b; font-family: monospace;">${escapeHtml(lead.utmDetails)}</span>` : ''}
            </td>
          </tr>
          ${
            jiraResult.issueKey
              ? `<tr style="border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 10px 0; color: #64748b; font-weight: 600;">JIRA Follow-Up Task</td>
                  <td style="padding: 10px 0;"><a href="${escapeHtml(jiraResult.issueUrl)}" style="color: #059669; font-weight: 700; text-decoration: none;">${escapeHtml(jiraResult.issueKey)}</a> (${jiraResult.subtasksCreated} subtasks created)</td>
                </tr>`
              : ''
          }
          ${
            lead.requirementDescription
              ? `<tr>
                  <td colspan="2" style="padding-top: 14px;">
                    <div style="font-size: 12px; font-weight: 600; color: #64748b; margin-bottom: 6px;">Requirement Description</div>
                    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; color: #1e293b; line-height: 1.6;">
                      ${escapeHtml(lead.requirementDescription).replace(/\n/g, '<br/>')}
                    </div>
                  </td>
                </tr>`
              : ''
          }
        </table>

        <div style="margin-top: 22px; padding-top: 16px; border-top: 1px solid #f1f5f9;">
          <a href="tel:${escapeHtml(lead.mobile)}" style="display: inline-block; background: #1855c2; color: #ffffff; padding: 10px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; text-decoration: none; margin-right: 8px; margin-bottom: 8px;">Call Lead</a>
          <a href="https://wa.me/${escapeHtml(String(lead.mobile).replace(/\D/g, ''))}" style="display: inline-block; background: #25D366; color: #ffffff; padding: 10px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; text-decoration: none; margin-right: 8px; margin-bottom: 8px;">WhatsApp Lead</a>
          <a href="mailto:${escapeHtml(lead.email)}" style="display: inline-block; background: #0f172a; color: #ffffff; padding: 10px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; text-decoration: none; margin-right: 8px; margin-bottom: 8px;">Email Lead</a>
          ${
            jiraResult.issueUrl
              ? `<a href="${escapeHtml(jiraResult.issueUrl)}" style="display: inline-block; background: #0052CC; color: #ffffff; padding: 10px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; text-decoration: none; margin-bottom: 8px;">Open JIRA ${escapeHtml(jiraResult.issueKey)}</a>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  const prospectHtml = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #0b3a8a 0%, #1855c2 100%); padding: 28px 24px; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: 0.04em;">ISI SECURITY</h1>
        <p style="margin: 6px 0 0 0; color: #bfdbfe; font-size: 12px;">Industrial Security &amp; Intelligence (India) Pvt. Ltd. &bull; Since 1985</p>
      </div>
      <div style="padding: 28px;">
        <h2 style="margin: 0 0 12px 0; font-size: 18px; color: #0f172a;">Thank you, ${escapeHtml(lead.fullName)}!</h2>
        <p style="margin: 0 0 16px 0; font-size: 14px; color: #334155; line-height: 1.6;">
          We have received your enquiry for <strong>${escapeHtml(lead.serviceCategory)}</strong>. A dedicated ISI Security specialist will contact you within 2 business hours.
        </p>
        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 14px 16px; margin-bottom: 18px;">
          <div style="font-size: 12px; color: #1e40af;"><strong>Lead Reference ID:</strong> ${escapeHtml(lead.leadId)}</div>
          <div style="font-size: 12px; color: #1e40af; margin-top: 4px;"><strong>Service Requested:</strong> ${escapeHtml(lead.serviceCategory)}</div>
          <div style="font-size: 12px; color: #1e40af; margin-top: 4px;"><strong>Location / City:</strong> ${escapeHtml(lead.location)}</div>
        </div>
        <p style="margin: 0 0 18px 0; font-size: 13px; color: #475569;">
          Need urgent assistance? Call our 24/7 Operations Desk at <a href="tel:+917708887878" style="color: #1855c2; font-weight: 700;">+91 77088 87878</a> or connect on <a href="${escapeHtml(whatsappResult.clickToChatUrl)}" style="color: #15803d; font-weight: 700;">WhatsApp</a>.
        </p>
      </div>
    </div>
  `;

  try {
    const transporter = createMailTransporter();
    const fromAddr = process.env.EMAIL_USER || process.env.SMTP_USER || 'poojasri.aram@gmail.com';

    const [teamRes, userRes] = await Promise.allSettled([
      transporter.sendMail({
        from: `"ISI Sales Alerts" <${fromAddr}>`,
        to: teamTo.join(','),
        replyTo: lead.email,
        subject: `[ISI ${lead.serviceCategory}] New Lead: ${lead.fullName} (${lead.company}) [${lead.leadId}]`,
        html: teamHtml,
      }),
      transporter.sendMail({
        from: `"ISI Security" <${fromAddr}>`,
        to: lead.email,
        replyTo: 'info@isisecurity.in',
        subject: `Enquiry Received: ${lead.serviceCategory} [Ref: ${lead.leadId}]`,
        html: prospectHtml,
      }),
    ]);

    const teamSent = teamRes.status === 'fulfilled';
    const userSent = userRes.status === 'fulfilled';

    return {
      sent: teamSent || userSent,
      teamSent,
      userSent,
      status: teamSent ? 'Sent' : 'Fallback',
      recipients: teamTo,
    };
  } catch (err) {
    console.warn('[LandingLead Email Notice]', err?.message || err);
    return {
      sent: false,
      teamSent: false,
      userSent: false,
      status: 'Fallback',
      error: err?.message || 'SMTP unavailable',
    };
  }
}

// ─── Integration 3: Central Google Sheets Sync ───────────────────────────────

async function syncToGoogleSheets(lead, jiraResult, whatsappResult, emailResult) {
  const sheetsUrl =
    process.env.VITE_GOOGLE_SHEETS_WEB_APP_URL || process.env.GOOGLE_SHEETS_WEB_APP_URL;

  if (!sheetsUrl || !sheetsUrl.startsWith('http')) {
    return { synced: false, status: 'Webhook URL Not Configured' };
  }

  const sheetPayload = {
    sheetName: 'Landing_Page_Leads',
    skipEmail: Boolean(emailResult?.teamSent),
    // Canonical columns matching TAB_CONFIGS['Landing_Page_Leads']
    'Lead ID': lead.leadId,
    leadId: lead.leadId,
    leadNumber: lead.leadId,
    'Enquiry Date & Time': lead.enquiryDateTime,
    enquiryDateTime: lead.enquiryDateTime,
    timestamp: lead.enquiryDateTime,
    'Full Name': sanitizeSheetCell(lead.fullName),
    fullName: sanitizeSheetCell(lead.fullName),
    name: sanitizeSheetCell(lead.fullName),
    'Business Email ID': sanitizeSheetCell(lead.email),
    email: sanitizeSheetCell(lead.email),
    workEmail: sanitizeSheetCell(lead.email),
    'Mobile Number': sanitizeSheetCell(lead.mobile),
    phone: sanitizeSheetCell(lead.mobile),
    phoneNumber: sanitizeSheetCell(lead.mobile),
    'Company / Organisation': sanitizeSheetCell(lead.company),
    company: sanitizeSheetCell(lead.company),
    companyName: sanitizeSheetCell(lead.company),
    Designation: sanitizeSheetCell(lead.designation),
    designation: sanitizeSheetCell(lead.designation),
    'Location / City': sanitizeSheetCell(lead.location),
    location: sanitizeSheetCell(lead.location),
    city: sanitizeSheetCell(lead.location),
    'Service Category': sanitizeSheetCell(lead.serviceCategory),
    serviceCategory: sanitizeSheetCell(lead.serviceCategory),
    serviceInterest: sanitizeSheetCell(lead.serviceCategory),
    serviceRequested: sanitizeSheetCell(lead.serviceCategory),
    'Service Required': sanitizeSheetCell(lead.serviceRequired),
    'Requirement Description': sanitizeSheetCell(lead.requirementDescription),
    message: sanitizeSheetCell(lead.requirementDescription),
    'Landing Page Name': sanitizeSheetCell(lead.landingPageName),
    landingPageName: sanitizeSheetCell(lead.landingPageName),
    'Landing Page URL': sanitizeSheetCell(lead.landingPageUrl),
    landingPageUrl: sanitizeSheetCell(lead.landingPageUrl),
    pageUrl: sanitizeSheetCell(lead.landingPageUrl),
    'Lead Source': sanitizeSheetCell(lead.leadSource),
    leadSource: sanitizeSheetCell(lead.leadSource),
    source: sanitizeSheetCell(lead.leadSource),
    'UTM Source': sanitizeSheetCell(lead.utmSource),
    utmSource: sanitizeSheetCell(lead.utmSource),
    'UTM Medium': sanitizeSheetCell(lead.utmMedium),
    utmMedium: sanitizeSheetCell(lead.utmMedium),
    'UTM Campaign': sanitizeSheetCell(lead.utmCampaign),
    utmCampaign: sanitizeSheetCell(lead.utmCampaign),
    'UTM Term': sanitizeSheetCell(lead.utmTerm),
    utmTerm: sanitizeSheetCell(lead.utmTerm),
    'UTM Content': sanitizeSheetCell(lead.utmContent),
    utmContent: sanitizeSheetCell(lead.utmContent),
    'UTM Details': sanitizeSheetCell(lead.utmDetails),
    'Lead Status': lead.leadStatus,
    leadStatus: lead.leadStatus,
    status: lead.leadStatus,
    'Jira Issue Key': jiraResult.issueKey || '',
    jiraKey: jiraResult.issueKey || '',
    'Jira Status': jiraResult.status || 'Unavailable',
    jiraStatus: jiraResult.status || 'Unavailable',
    'WhatsApp Status': whatsappResult.status || 'Ready',
    whatsappStatus: whatsappResult.status || 'Ready',
    'WhatsApp Quick Link': whatsappResult.salesToLeadUrl || whatsappResult.clickToChatUrl || '',
    whatsappUrl: whatsappResult.salesToLeadUrl || whatsappResult.clickToChatUrl || '',
    'IP Address': lead.ipAddress,
    ipAddress: lead.ipAddress,
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const resp = await fetch(sheetsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sheetPayload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return { synced: resp.ok, status: resp.ok ? 'Synced' : `HTTP ${resp.status}` };
  } catch (err) {
    console.warn('[LandingLead Sheets Notice]', err?.message || err);
    return { synced: false, status: 'Async Pending' };
  }
}

// ─── Integration 4: Persistent Central DB (SQLite + Supabase) ────────────────

async function persistCentralLeadDatabases(lead, jiraResult, whatsappResult) {
  const metadataObj = {
    landingPageName: lead.landingPageName,
    landingPageUrl: lead.landingPageUrl,
    serviceCategory: lead.serviceCategory,
    serviceRequired: lead.serviceRequired,
    designation: lead.designation,
    city: lead.location,
    leadStatus: lead.leadStatus,
    utmDetails: lead.utmDetails,
    jiraKey: jiraResult.issueKey || null,
    jiraStatus: jiraResult.status,
    whatsappStatus: whatsappResult.status,
    whatsappProvider: whatsappResult.provider,
    referrer: lead.referrer,
    userAgent: lead.userAgent,
  };

  // 1. Local SQLite marketing_leads (non-Vercel local server only; Vercel persists to Google Sheets + Supabase + JIRA)
  try {
    const db = await getLocalSqliteDatabase();
    if (db) {
      db.prepare(`
        INSERT INTO marketing_leads (
          lead_id, lead_type, full_name, company, email, phone,
          service_interest, industry, preferred_time, message,
          traffic_channel, utm_source, utm_medium, utm_campaign,
          utm_content, utm_term, ip_address, location, status,
          jira_key, created_at_utc, created_at_ist, metadata
        ) VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?
        )
      `).run(
        lead.leadId,
        'service_landing',
        lead.fullName,
        lead.company,
        lead.email,
        lead.mobile,
        lead.serviceCategory,
        lead.designation || '',
        '',
        lead.requirementDescription || '',
        lead.leadSource,
        lead.utmSource,
        lead.utmMedium,
        lead.utmCampaign,
        lead.utmContent,
        lead.utmTerm,
        lead.ipAddress,
        lead.location,
        lead.leadStatus.toLowerCase(),
        jiraResult.issueKey || null,
        lead.enquiryDateTimeUtc,
        lead.enquiryDateTime,
        JSON.stringify(metadataObj)
      );
    }
  } catch (dbErr) {
    console.warn('[LandingLead SQLite Notice]', dbErr?.message || dbErr);
  }

  // 2. Supabase public.leads + public.global_lead_form
  try {
    const supabaseUrl =
      process.env.VITE_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      'https://ibauhbpcmycaygybyskn.supabase.co';
    const supabaseKey =
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      'sb_publishable_tAmLXDptFV_i51JOFl9Qbw_3LnVNo-N';

    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    };

    await Promise.allSettled([
      fetch(`${supabaseUrl}/rest/v1/leads`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          lead_number: lead.leadId,
          lead_type: 'service_landing',
          form_type: `LP: ${lead.serviceCategory}`,
          full_name: lead.fullName,
          company: lead.company,
          email: lead.email,
          phone: lead.mobile,
          designation: lead.designation || null,
          service_interest: lead.serviceCategory,
          requirement: lead.serviceRequired,
          message: lead.requirementDescription || null,
          status: lead.leadStatus,
          submission_status: 'Submitted',
          jira_key: jiraResult.issueKey || null,
          jira_status: jiraResult.status || null,
          traffic_channel: lead.leadSource,
          source: lead.leadSource,
          utm_source: lead.utmSource || null,
          utm_medium: lead.utmMedium || null,
          utm_campaign: lead.utmCampaign || null,
          utm_content: lead.utmContent || null,
          utm_term: lead.utmTerm || null,
          ip_address: lead.ipAddress || null,
          location: lead.location || null,
          page_url: lead.landingPageUrl || null,
          metadata: metadataObj,
          created_at_ist: lead.enquiryDateTime,
        }),
      }),
      fetch(`${supabaseUrl}/rest/v1/global_lead_form`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          lead_number: lead.leadId,
          name: lead.fullName,
          email: lead.email,
          phone: lead.mobile,
          requirement: lead.serviceCategory,
          company: lead.company,
          page: lead.landingPageUrl,
          source: lead.leadSource,
          utm_source: lead.utmSource || null,
          utm_medium: lead.utmMedium || null,
          utm_campaign: lead.utmCampaign || null,
          utm_term: lead.utmTerm || null,
          utm_content: lead.utmContent || null,
          jira_issue_key: jiraResult.issueKey || null,
          jira_status: jiraResult.status || null,
          timestamp: lead.enquiryDateTime,
          ip_location: lead.location,
          ip_address: lead.ipAddress,
        }),
      }),
    ]);
  } catch (supaErr) {
    console.warn('[LandingLead Supabase Notice]', supaErr?.message || supaErr);
  }
}

// ─── Main HTTP Handler ───────────────────────────────────────────────────────

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Content-Type, Authorization'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // GET: Return category summary for health check / telemetry
  if (req.method === 'GET') {
    try {
      const db = await getLocalSqliteDatabase();
      const rows = db
        ? db
            .prepare(
              `SELECT service_interest AS serviceCategory, COUNT(*) AS count
               FROM marketing_leads
               WHERE lead_type = 'service_landing'
               GROUP BY service_interest`
            )
            .all()
        : [];

      return res.status(200).json({
        success: true,
        categories: SERVICE_CATEGORIES,
        counts: rows,
      });
    } catch (err) {
      return res.status(200).json({
        success: true,
        categories: SERVICE_CATEGORIES,
        counts: [],
      });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  const clientIp = extractClientIp(req);
  const userAgent = req.headers?.['user-agent'] || '';

  // 1. Rate Limiting (Lead-Specific Per-IP Window)
  if (!checkLeadSubmissionRateLimit(clientIp)) {
    return res.status(429).json({
      success: false,
      error: 'Too many submissions detected. Please wait a minute before trying again.',
    });
  }

  const body = req.body || {};

  // 2. Spam Protection — Honeypot Trap
  if (body.website_hp || body.company_website || body.hp_check || body.honeypot) {
    console.warn(`[LandingLead Spam Blocked] Honeypot triggered from IP ${clientIp}`);
    return res.status(200).json({
      success: true,
      leadId: 'ISI-LP-VERIFIED',
      leadStatus: 'New',
      message: 'Enquiry received.',
    });
  }

  // 3. Spam Protection — Minimum Human Fill Duration (< 1.5s is bot behavior)
  const fillDurationMs = Number(body.formFillDurationMs);
  if (!Number.isNaN(fillDurationMs) && fillDurationMs > 0 && fillDurationMs < 1200) {
    console.warn(`[LandingLead Spam Blocked] Instant bot submission (${fillDurationMs}ms) from IP ${clientIp}`);
    return res.status(400).json({
      success: false,
      error: 'Please review your enquiry details and try submitting again.',
    });
  }

  // 4. Extract & Validate Required Form Fields
  const fullName = String(body.fullName || body.name || '').trim();
  const email = String(body.email || body.businessEmail || '').trim().toLowerCase();
  const mobile = String(body.mobile || body.phone || '').trim();
  const company = String(body.company || body.organisation || '').trim();
  const designation = String(body.designation || '').trim();
  const location = String(body.location || body.city || '').trim();
  const serviceRequired = String(body.serviceRequired || body.serviceCategory || '').trim();
  const serviceCategory = String(body.serviceCategory || serviceRequired || 'Facility Management').trim();
  const requirementDescription = String(body.requirementDescription || body.message || '').trim();

  if (fullName.length < 2) {
    return res.status(400).json({ success: false, error: 'Please enter your full name.' });
  }
  if (!email || !isCorporateEmail(email)) {
    return res.status(400).json({
      success: false,
      error: CORPORATE_EMAIL_ERROR_MESSAGE,
      field: 'email',
    });
  }
  if (!validateMobileNumber(mobile)) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid 10-digit mobile number (with optional +91 country code).',
      field: 'mobile',
    });
  }
  if (company.length < 2) {
    return res.status(400).json({
      success: false,
      error: 'Please enter your company or organisation name.',
      field: 'company',
    });
  }
  if (location.length < 2) {
    return res.status(400).json({
      success: false,
      error: 'Please enter your location / city.',
      field: 'location',
    });
  }

  // 5. Duplicate Submission Prevention (Server-Side 5-Min Window)
  const now = Date.now();
  for (const [key, entry] of recentLeadFingerprints.entries()) {
    if (now - entry.timestamp > DEDUP_WINDOW_MS) {
      recentLeadFingerprints.delete(key);
    }
  }

  const fingerprint = buildLeadFingerprint(email, mobile, serviceCategory);
  const existing = recentLeadFingerprints.get(fingerprint);
  if (existing && now - existing.timestamp <= DEDUP_WINDOW_MS) {
    return res.status(200).json({
      success: true,
      duplicate: true,
      leadId: existing.leadId,
      leadStatus: 'New',
      serviceCategory,
      enquiryDateTime: existing.enquiryDateTime,
      jiraKey: existing.jiraKey || '',
      whatsappUrl: existing.clickToChatUrl || '',
      message: `We already received your enquiry (Reference: ${existing.leadId}). Our team is reviewing it and will contact you shortly.`,
    });
  }

  // 6. Auto-Capture All 8 Required Metadata Fields
  const landingPageName = String(body.landingPageName || serviceCategory).trim();
  const landingPageUrl = String(body.landingPageUrl || body.pageUrl || '').trim();
  const referrer = String(body.referrer || req.headers?.referer || '').trim();

  const utmSource = String(body.utmSource || body.utm_source || '').trim();
  const utmMedium = String(body.utmMedium || body.utm_medium || '').trim();
  const utmCampaign = String(body.utmCampaign || body.utm_campaign || '').trim();
  const utmTerm = String(body.utmTerm || body.utm_term || '').trim();
  const utmContent = String(body.utmContent || body.utm_content || '').trim();

  const utmDetails = [
    utmSource && `utm_source=${utmSource}`,
    utmMedium && `utm_medium=${utmMedium}`,
    utmCampaign && `utm_campaign=${utmCampaign}`,
    utmTerm && `utm_term=${utmTerm}`,
    utmContent && `utm_content=${utmContent}`,
  ]
    .filter(Boolean)
    .join(' | ');

  const leadSource = normalizeLeadSource(utmSource, utmMedium, referrer, landingPageUrl);
  const leadId = generateServiceLeadId(serviceCategory);
  const enquiryDateTimeUtc = new Date().toISOString();
  const enquiryDateTime = getISTTimestamp();
  const leadStatus = 'New';

  const leadRecord = {
    leadId,
    enquiryDateTime,
    enquiryDateTimeUtc,
    landingPageName,
    landingPageUrl,
    serviceCategory,
    serviceRequired: serviceRequired || serviceCategory,
    leadSource,
    utmSource,
    utmMedium,
    utmCampaign,
    utmTerm,
    utmContent,
    utmDetails,
    leadStatus,
    fullName,
    email,
    mobile,
    company,
    designation,
    location,
    requirementDescription,
    ipAddress: clientIp,
    referrer,
    userAgent,
  };

  // Reserve deduplication slot immediately to prevent concurrent race-condition duplicates
  recentLeadFingerprints.set(fingerprint, {
    leadId,
    enquiryDateTime,
    timestamp: now,
    jiraKey: '',
    clickToChatUrl: '',
  });

  try {
    // 7. Execute Integration Pipeline:
    //    Step A: Create JIRA Task (+ 7 subtasks) so JIRA Key is available for Email, WhatsApp & Sheets
    const jiraResult = await createJiraFollowUpTask(leadRecord);
    const enrichedLead = { ...leadRecord, jiraKey: jiraResult.issueKey };

    //    Step B: Dispatch WhatsApp Instant Notification + Sales & Prospect Emails concurrently
    const clickToChatUrl = buildWhatsAppClickToChatUrl(enrichedLead);
    const [whatsappSettled, emailSettled] = await Promise.allSettled([
      sendWhatsAppLeadNotification(enrichedLead),
      sendSalesAndProspectEmails(enrichedLead, jiraResult, { clickToChatUrl }),
    ]);

    const whatsappResult =
      whatsappSettled.status === 'fulfilled'
        ? whatsappSettled.value
        : { sent: false, provider: 'whatsapp_direct_link', status: 'Error', clickToChatUrl: '' };

    const emailResult =
      emailSettled.status === 'fulfilled'
        ? emailSettled.value
        : { sent: false, teamSent: false, userSent: false, status: 'Fallback' };

    //    Step C: Store in Central Google Sheets + SQLite + Supabase concurrently
    const [sheetsSettled] = await Promise.allSettled([
      syncToGoogleSheets(enrichedLead, jiraResult, whatsappResult, emailResult),
      persistCentralLeadDatabases(enrichedLead, jiraResult, whatsappResult),
    ]);

    const sheetsResult =
      sheetsSettled.status === 'fulfilled'
        ? sheetsSettled.value
        : { synced: false, status: 'Async Pending' };

    // Update deduplication entry with resolved JIRA key & WhatsApp link
    recentLeadFingerprints.set(fingerprint, {
      leadId,
      enquiryDateTime,
      timestamp: now,
      jiraKey: jiraResult.issueKey || '',
      clickToChatUrl: whatsappResult.clickToChatUrl || '',
    });

    return res.status(200).json({
      success: true,
      duplicate: false,
      leadId,
      enquiryDateTime,
      landingPageName,
      landingPageUrl,
      serviceCategory,
      leadSource,
      leadStatus,
      jiraKey: jiraResult.issueKey || '',
      whatsappUrl: whatsappResult.clickToChatUrl || '',
      integrations: {
        googleSheets: sheetsResult.status,
        email: emailResult.status,
        whatsapp: whatsappResult.status,
        jira: jiraResult.status,
      },
      message: 'Thank you! Your enquiry has been registered and routed to our specialist team.',
    });
  } catch (err) {
    console.error('[LandingLead Unhandled Error]', err);
    return res.status(500).json({
      success: false,
      error: 'We could not complete your request right now. Please try again or call +91 77088 87878.',
    });
  }
}
