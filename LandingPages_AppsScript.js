/**
 * =========================================================================================
 * ISI SECURITY - SERVICE LANDING PAGES LEAD MANAGEMENT APPS SCRIPT (STANDALONE V1)
 * =========================================================================================
 * Dedicated standalone Google Apps Script for all 8 ISI Security Service Landing Pages:
 *   Phase 1:
 *     1. Facility Management                         (/facility-management)
 *     2. CCTV & Digital Security Video Analytics     (/cctv-video-analytics)
 *     3. Corporate & Industrial Security Services    (/corporate-industrial-security)
 *   Phase 2:
 *     4. Electronic Security & Access Control Systems (/electronic-security-access-control)
 *     5. Fire Safety & Emergency Response Services   (/fire-safety-emergency-response)
 *     6. Manpower, Guarding & Security Personnel     (/manpower-guarding-security)
 *   Phase 3:
 *     7. Background Verification & Investigation     (/background-verification-investigation)
 *     8. Security Training & Skill Development Academy (/security-training-academy)
 *
 * Setup Instructions:
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Paste this entire file into Code.gs and Save.
 *   3. Click Deploy -> New Deployment -> Web App (Execute as: Me, Who has access: Anyone).
 *   4. Paste the Web App URL into VITE_GOOGLE_SHEETS_WEB_APP_URL (or use the same sheet ID).
 *   5. Run "setupLandingPagesSheet" once (or use the custom "ISI Landing Pages" sheet menu).
 * =========================================================================================
 */

// =========================================================================================
// 1. CONFIGURATION
// =========================================================================================

var LP_CONFIG = {
  // Leave blank ("") to automatically use the Google Sheet this script is bound to,
  // or keep your central ISI Master Spreadsheet ID below:
  SPREADSHEET_ID: "1vHFp5FfF_kHCKNtGpigcDLbS2gm3ETy1xdYuuJAru60",

  // Central Lead Management Sheet Tab (one central sheet with separate Service Category column)
  TAB_NAME: "Landing_Page_Leads",

  // Analytics Dashboard Tab Name
  DASHBOARD_TAB_NAME: "LP_Service_Dashboard",

  // ISI Sales WhatsApp Hotline (used for 1-click WhatsApp alerts & follow-up links — no API token needed)
  WHATSAPP_SALES_NUMBER: "917708887878",

  // Email Notification Settings
  EMAIL: {
    senderName: "ISI Security Lead Desk",
    website: "https://www.isisecurity.in",
    replyTo: "info@isisecurity.in",
    salesRecipients: [
      "v.varshith@isisecurity.in",
      "v.vishal@isisecurity.in",
      "bv@trustflow.in",
      "poojasri.aram@gmail.com"
    ]
  },

  // JIRA Cloud Integration (only runs if jiraKey was not already created by the web backend)
  JIRA: {
    enabled: true,
    domain: "isiwebadmin26.atlassian.net",
    email: "isiwebadmin26@gmail.com",
    apiToken: "ATATT3xFfGF0lbD19gZUlyhl9RVsKhYuV00cAPobsB5tpHRd8SAHwl2juYm1yVJ_yAo4dPxGU2RV1V-xbdDBDFPjNpRwJ4zrNpvODmVpwZH0dYWzmyZdZkGMnbh7soHQuyHK9adyS7uC2tqcDEkb0LbLMVoQ62wc5-XRQVllZrhtCGJo5k6U_Wk=29205FB8",
    projectKey: "DLF",
    issueType: "Lead",
    assigneeId: "712020:4446ab55-34e6-4ef5-a525-b60c122f3cb5"
  }
};

var SERVICE_CATEGORIES = [
  "Facility Management",
  "CCTV & Digital Security Video Analytics",
  "Corporate & Industrial Security Services",
  "Electronic Security & Access Control Systems",
  "Fire Safety & Emergency Response Services",
  "Manpower, Guarding & Security Personnel",
  "Background Verification & Investigation Services",
  "Security Training & Skill Development Academy"
];

var CATEGORY_CODES = {
  "Facility Management": "FM",
  "CCTV & Digital Security Video Analytics": "CCTV",
  "Corporate & Industrial Security Services": "CORP",
  "Electronic Security & Access Control Systems": "ESAC",
  "Fire Safety & Emergency Response Services": "FIRE",
  "Manpower, Guarding & Security Personnel": "MPWR",
  "Background Verification & Investigation Services": "BGV",
  "Security Training & Skill Development Academy": "ACAD"
};

var LP_HEADERS = [
  "Lead ID",
  "Enquiry Date & Time",
  "Full Name",
  "Business Email ID",
  "Mobile Number",
  "Company / Organisation",
  "Designation",
  "Location / City",
  "Service Category",
  "Service Required",
  "Requirement Description",
  "Landing Page Name",
  "Landing Page URL",
  "Lead Source",
  "UTM Source",
  "UTM Medium",
  "UTM Campaign",
  "UTM Term",
  "UTM Content",
  "UTM Details",
  "Lead Status",
  "Jira Issue Key",
  "Jira Status",
  "WhatsApp Quick Link",
  "IP Address"
];

var LEAD_WORKFLOW_SUBTASKS = [
  { name: "Contact", dueHours: 24, priority: "High" },
  { name: "Follow Up 1", dueHours: 48, priority: "High" },
  { name: "Gather Requirements", dueHours: 48, priority: "Medium" },
  { name: "Site Visit", dueHours: 48, priority: "Medium" },
  { name: "Submit Quote", dueHours: 24, priority: "Medium" },
  { name: "Close Deal", dueHours: 24, priority: "Medium" },
  { name: "Handover to Operations", dueHours: 24, priority: "Medium" }
];

// =========================================================================================
// 2. CORPORATE EMAIL & MOBILE VALIDATION + SPAM PROTECTION
// =========================================================================================

var BLOCKED_DOMAINS = [
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "yahoo.fr", "yahoo.de",
  "yahoo.es", "yahoo.it", "yahoo.ca", "yahoo.com.au", "ymail.com", "rocketmail.com",
  "hotmail.com", "hotmail.co.uk", "hotmail.fr", "hotmail.de", "hotmail.it", "hotmail.es",
  "outlook.com", "outlook.in", "outlook.co.uk", "outlook.fr", "outlook.de", "outlook.es",
  "live.com", "live.in", "live.co.uk", "live.fr", "msn.com", "passport.com",
  "aol.com", "aol.co.uk", "aim.com", "icloud.com", "me.com", "mac.com",
  "comcast.net", "sbcglobal.net", "att.net", "bellsouth.net",
  "mail.com", "gmx.com", "gmx.de", "gmx.net", "gmx.at", "gmx.ch", "web.de",
  "orange.fr", "wanadoo.fr", "libero.it", "t-online.de", "freenet.de", "virgilio.it",
  "mail.ru", "inbox.ru", "list.ru", "bk.ru", "yandex.com", "yandex.ru", "ya.ru", "rambler.ru",
  "126.com", "163.com", "qq.com", "rediffmail.com", "indiatimes.com", "sina.com", "sohu.com",
  "daum.net", "hanmail.net", "naver.com",
  "10minutemail.com", "10minutemail.net", "guerrillamail.com", "guerrillamailblock.com",
  "sharklasers.com", "grr.la", "guerrillamail.biz", "guerrillamail.de", "guerrillamail.net",
  "guerrillamail.org", "yopmail.com", "yopmail.fr", "yopmail.net", "tempmail.com",
  "temp-mail.org", "tempmailo.com", "mailinator.com", "trashmail.com", "dispostable.com",
  "getairmail.com", "throwawaymail.com", "protonmail.com", "proton.me", "zoho.com"
];

var CORPORATE_EMAIL_ERROR = "Please use your official corporate/business email address. Public email providers such as Gmail, Yahoo, Hotmail, and Outlook are not accepted for Sales enquiries.";

function isCorporateEmail(email) {
  if (!email || typeof email !== "string") return false;
  var trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
  var domain = trimmed.substring(trimmed.lastIndexOf("@") + 1).toLowerCase().trim();
  for (var i = 0; i < BLOCKED_DOMAINS.length; i++) {
    var blocked = BLOCKED_DOMAINS[i];
    if (domain === blocked || domain.slice(-(blocked.length + 1)) === "." + blocked) {
      return false;
    }
  }
  return true;
}

function sanitizeSheetCell(val) {
  var s = String(val === null || val === undefined ? "" : val).trim();
  if (/^[+=\-@]/.test(s)) return "'" + s;
  return s;
}

function escapeHtml(val) {
  return String(val === null || val === undefined ? "" : val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeEmailText(str) {
  if (!str) return "";
  return String(str)
    .replace(/[\uFFFD\uFEFF]/g, "")
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "")
    .replace(/[\u2300-\u23FF]/g, "")
    .replace(/[\u2600-\u27BF]/g, "")
    .replace(/[\u2B50-\u2B55]/g, "")
    .replace(/[\uFE00-\uFE0F]/g, "");
}

function getISTTimestamp(rawTs) {
  if (rawTs && typeof rawTs === "string" && rawTs.indexOf("IST") !== -1) {
    return rawTs;
  }
  var ms = Date.now();
  if (rawTs) {
    var parsed = new Date(rawTs).getTime();
    if (!isNaN(parsed)) ms = parsed;
  }
  var ist = new Date(ms + 5.5 * 60 * 60 * 1000);
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var dd = String(ist.getUTCDate()).padStart(2, "0");
  var mon = months[ist.getUTCMonth()];
  var yyyy = ist.getUTCFullYear();
  var hh = String(ist.getUTCHours()).padStart(2, "0");
  var mm = String(ist.getUTCMinutes()).padStart(2, "0");
  var ss = String(ist.getUTCSeconds()).padStart(2, "0");
  return dd + "-" + mon + "-" + yyyy + " " + hh + ":" + mm + ":" + ss + " IST";
}

function generateLeadId(serviceCategory) {
  var code = CATEGORY_CODES[serviceCategory] || "LP";
  var year = new Date().getFullYear();
  var rand = Math.floor(100000 + Math.random() * 900000);
  return "ISI-" + code + "-" + year + "-" + rand;
}

function normalizePhoneDigits(raw) {
  var digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return "91" + digits;
  return digits;
}

function buildWhatsAppFollowUpUrl(lead) {
  var digits = normalizePhoneDigits(lead.mobile);
  var target = digits.length >= 10 ? digits : LP_CONFIG.WHATSAPP_SALES_NUMBER;
  var msg = "Hello " + lead.fullName + ", thank you for enquiring with ISI Security regarding " +
            lead.serviceCategory + " (Lead ID: " + lead.leadId + "). Our specialist team is ready to assist you.";
  return "https://wa.me/" + target + "?text=" + encodeURIComponent(msg);
}

function normalizeLeadSource(utmSource, utmMedium, pageUrl) {
  var s = String(utmSource || "").toLowerCase();
  var m = String(utmMedium || "").toLowerCase();
  var u = String(pageUrl || "").toLowerCase();
  if (s.indexOf("google_ads") !== -1 || s.indexOf("gclid") !== -1 || m.indexOf("cpc") !== -1 || u.indexOf("gclid=") !== -1) return "Google Ads";
  if (s.indexOf("youtube") !== -1) return "YouTube";
  if (s.indexOf("facebook") !== -1 || s.indexOf("meta") !== -1 || s.indexOf("instagram") !== -1 || u.indexOf("fbclid=") !== -1) return "Meta / FB";
  if (s.indexOf("linkedin") !== -1) return "LinkedIn";
  if (s.indexOf("whatsapp") !== -1) return "WhatsApp";
  if (s.indexOf("affiliate") !== -1 || s.indexOf("partner") !== -1) return "Affiliate Site";
  if (s.indexOf("email") !== -1 || m.indexOf("email") !== -1) return "Email Campaign";
  if (s.indexOf("organic") !== -1 || s.indexOf("google") !== -1) return "Google Organic Search";
  return "Direct";
}

// =========================================================================================
// 3. SPREADSHEET INITIALIZATION & CUSTOM MENU
// =========================================================================================

function getSpreadsheet() {
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}
  if (LP_CONFIG.SPREADSHEET_ID) {
    return SpreadsheetApp.openById(LP_CONFIG.SPREADSHEET_ID);
  }
  throw new Error("No active spreadsheet found and LP_CONFIG.SPREADSHEET_ID is empty.");
}

function getOrCreateLeadsSheet(ss) {
  var sheet = ss.getSheetByName(LP_CONFIG.TAB_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(LP_CONFIG.TAB_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, LP_HEADERS.length)
      .setValues([LP_HEADERS])
      .setFontWeight("bold")
      .setBackground("#1855c2")
      .setFontColor("#ffffff")
      .setHorizontalAlignment("center");
    sheet.setFrozenRows(1);

    // Apply clean column widths
    var widths = [160, 175, 160, 210, 145, 200, 150, 140, 250, 250, 280, 220, 280, 140, 120, 110, 150, 120, 120, 220, 120, 120, 110, 240, 130];
    for (var c = 0; c < widths.length && c < LP_HEADERS.length; c++) {
      sheet.setColumnWidth(c + 1, widths[c]);
    }

    // Add Lead Status dropdown validation on Column U (index 21)
    var statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["New", "Contacted", "Qualified", "Site Visit", "Proposal Sent", "Won", "Lost"], true)
      .setAllowInvalid(true)
      .build();
    sheet.getRange(2, 21, 500, 1).setDataValidation(statusRule);
  }

  return sheet;
}

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("ISI Landing Pages")
      .addItem("Setup / Initialize Landing_Page_Leads Sheet", "setupLandingPagesSheet")
      .addItem("Build 8-Service Analytics Dashboard", "buildLandingPagesDashboard")
      .addItem("Run Manual Test Lead", "runManualTestLead")
      .addToUi();
  } catch (e) {}
}

function setupLandingPagesSheet() {
  var ss = getSpreadsheet();
  var sheet = getOrCreateLeadsSheet(ss);
  buildLandingPagesDashboard();
  console.log("Initialized " + sheet.getName() + " in " + ss.getUrl());
  return ss.getUrl();
}

// =========================================================================================
// 4. WEBHOOK ENDPOINTS (doGet & doPost)
// =========================================================================================

function doGet() {
  var ss = getSpreadsheet();
  var sheet = getOrCreateLeadsSheet(ss);
  var totalLeads = Math.max(sheet.getLastRow() - 1, 0);

  // Count per service category
  var counts = {};
  for (var c = 0; c < SERVICE_CATEGORIES.length; c++) {
    counts[SERVICE_CATEGORIES[c]] = 0;
  }
  if (totalLeads > 0) {
    var catColIdx = LP_HEADERS.indexOf("Service Category") + 1;
    var vals = sheet.getRange(2, catColIdx, totalLeads, 1).getValues();
    for (var i = 0; i < vals.length; i++) {
      var cat = String(vals[i][0] || "");
      if (counts.hasOwnProperty(cat)) counts[cat]++;
    }
  }

  var rowsHtml = SERVICE_CATEGORIES.map(function (cat) {
    return '<tr><td style="padding:8px 10px;border-bottom:1px solid #334155;">' + escapeHtml(cat) +
           '</td><td style="padding:8px 10px;border-bottom:1px solid #334155;text-align:right;font-weight:bold;color:#38bdf8;">' +
           counts[cat] + '</td></tr>';
  }).join("");

  var html = [
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>ISI Landing Pages Lead Engine</title>',
    '<style>body{font-family:-apple-system,Segoe UI,sans-serif;background:#0f172a;color:#f8fafc;padding:36px 16px;display:flex;justify-content:center;}',
    '.card{background:#1e293b;border-radius:16px;padding:28px;max-width:640px;width:100%;border:1px solid #334155;}',
    'h1{margin:0 0 8px 0;font-size:22px;color:#ffffff;}.badge{background:#10b981;color:#fff;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;vertical-align:middle;}',
    'table{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px;}',
    '.btn{display:inline-block;margin-top:20px;background:#1855c2;color:#fff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:700;font-size:13px;}</style></head><body>',
    '<div class="card">',
    '<h1>ISI Service Landing Pages Engine <span class="badge">ACTIVE</span></h1>',
    '<p style="color:#94a3b8;font-size:13px;margin:0 0 16px 0;">Centralized Lead Capture for all 8 ISI Security Service Landing Pages.</p>',
    '<div style="background:#0f172a;padding:14px;border-radius:10px;font-size:13px;line-height:1.8;border:1px solid #334155;">',
    '<div><strong>Spreadsheet:</strong> ' + escapeHtml(ss.getName()) + '</div>',
    '<div><strong>Master Tab:</strong> ' + escapeHtml(LP_CONFIG.TAB_NAME) + '</div>',
    '<div><strong>Total Landing Page Leads:</strong> <span style="color:#38bdf8;font-weight:bold;">' + totalLeads + '</span></div>',
    '<div><strong>Daily Email Quota Remaining:</strong> ' + MailApp.getRemainingDailyQuota() + '</div>',
    '</div>',
    '<table><thead><tr><th style="text-align:left;padding:8px 10px;border-bottom:2px solid #475569;color:#94a3b8;">Service Category</th><th style="text-align:right;padding:8px 10px;border-bottom:2px solid #475569;color:#94a3b8;">Leads</th></tr></thead><tbody>',
    rowsHtml,
    '</tbody></table>',
    '<div style="text-align:center;"><a class="btn" href="' + ss.getUrl() + '" target="_blank">Open Google Sheet</a></div>',
    '</div></body></html>'
  ].join("");

  return HtmlService.createHtmlOutput(html).setTitle("ISI Service Landing Pages Engine");
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, error: "Empty request body." });
    }

    var data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ success: false, error: "Invalid JSON payload." });
    }

    // 1. Honeypot Spam Filter
    if (data.website_hp || data.company_website || data.honeypot) {
      return jsonResponse({ success: true, leadId: "ISI-LP-VERIFIED", message: "Enquiry received." });
    }

    // 2. Extract & Normalize Lead Fields
    var fullName = String(data.fullName || data["Full Name"] || data.name || "").trim();
    var email = String(data.email || data["Business Email ID"] || data.workEmail || "").trim().toLowerCase();
    var mobile = String(data.mobile || data["Mobile Number"] || data.phone || data.phoneNumber || "").trim();
    var company = String(data.company || data["Company / Organisation"] || data.companyName || "").trim();
    var designation = String(data.designation || data["Designation"] || "").trim();
    var location = String(data.location || data["Location / City"] || data.city || "").trim();
    var serviceCategory = String(data.serviceCategory || data["Service Category"] || data.serviceRequired || "Facility Management").trim();
    var serviceRequired = String(data.serviceRequired || data["Service Required"] || serviceCategory).trim();
    var requirementDescription = String(data.requirementDescription || data["Requirement Description"] || data.message || "").trim();

    if (!fullName || !email || !mobile || !company || !location) {
      return jsonResponse({ success: false, error: "Missing required fields (Name, Business Email, Mobile, Company, Location)." });
    }

    // 3. Strict Corporate Email Validation
    if (!isCorporateEmail(email)) {
      return jsonResponse({ success: false, rejected: true, error: CORPORATE_EMAIL_ERROR });
    }

    // 4. Duplicate Submission Prevention (5-Minute Cache Lock)
    var dedupKey = ("lp_dedup_" + email + "_" + mobile.replace(/\D/g, "").slice(-10) + "_" + serviceCategory)
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_")
      .substring(0, 200);
    var cache = CacheService.getScriptCache();
    var cachedLeadId = cache ? cache.get(dedupKey) : null;
    if (cachedLeadId) {
      return jsonResponse({
        success: true,
        duplicate: true,
        leadId: cachedLeadId,
        serviceCategory: serviceCategory,
        leadStatus: "New",
        message: "Duplicate enquiry prevented. Existing Lead ID: " + cachedLeadId
      });
    }

    // 5. Auto-Capture All 8 Metadata Fields
    var leadId = String(data.leadId || data["Lead ID"] || data.leadNumber || generateLeadId(serviceCategory));
    var enquiryDateTime = getISTTimestamp(data.enquiryDateTime || data["Enquiry Date & Time"] || data.timestamp);
    var landingPageName = String(data.landingPageName || data["Landing Page Name"] || serviceCategory).trim();
    var landingPageUrl = String(data.landingPageUrl || data["Landing Page URL"] || data.pageUrl || "").trim();
    var utmSource = String(data.utmSource || data.utm_source || data["UTM Source"] || "").trim();
    var utmMedium = String(data.utmMedium || data.utm_medium || data["UTM Medium"] || "").trim();
    var utmCampaign = String(data.utmCampaign || data.utm_campaign || data["UTM Campaign"] || "").trim();
    var utmTerm = String(data.utmTerm || data.utm_term || data["UTM Term"] || "").trim();
    var utmContent = String(data.utmContent || data.utm_content || data["UTM Content"] || "").trim();
    var utmDetails = String(data.utmDetails || data["UTM Details"] || [
      utmSource ? "utm_source=" + utmSource : "",
      utmMedium ? "utm_medium=" + utmMedium : "",
      utmCampaign ? "utm_campaign=" + utmCampaign : "",
      utmTerm ? "utm_term=" + utmTerm : "",
      utmContent ? "utm_content=" + utmContent : ""
    ].filter(Boolean).join(" | "));
    var leadSource = String(data.leadSource || data["Lead Source"] || data.source || normalizeLeadSource(utmSource, utmMedium, landingPageUrl));
    var leadStatus = String(data.leadStatus || data["Lead Status"] || "New");
    var ipAddress = String(data.ipAddress || data["IP Address"] || "");

    if (cache) {
      cache.put(dedupKey, leadId, 300); // 5-minute deduplication window
    }

    var lead = {
      leadId: leadId,
      enquiryDateTime: enquiryDateTime,
      fullName: fullName,
      email: email,
      mobile: mobile,
      company: company,
      designation: designation,
      location: location,
      serviceCategory: serviceCategory,
      serviceRequired: serviceRequired,
      requirementDescription: requirementDescription,
      landingPageName: landingPageName,
      landingPageUrl: landingPageUrl,
      leadSource: leadSource,
      utmSource: utmSource,
      utmMedium: utmMedium,
      utmCampaign: utmCampaign,
      utmTerm: utmTerm,
      utmContent: utmContent,
      utmDetails: utmDetails,
      leadStatus: leadStatus,
      ipAddress: ipAddress
    };

    // 6. JIRA Integration (skip if already created by Vercel /api/landing-lead)
    var jiraKey = String(data.jiraKey || data["Jira Issue Key"] || "").trim();
    var jiraStatus = String(data.jiraStatus || data["Jira Status"] || "").trim();
    var jiraUrl = jiraKey ? ("https://" + LP_CONFIG.JIRA.domain + "/browse/" + jiraKey) : "";

    if (!jiraKey && LP_CONFIG.JIRA.enabled && LP_CONFIG.JIRA.apiToken) {
      var jiraRes = createJiraTaskFromAppsScript(lead);
      jiraKey = jiraRes.issueKey || "";
      jiraStatus = jiraRes.status || "Unavailable";
      jiraUrl = jiraRes.issueUrl || "";
    } else if (jiraKey && !jiraStatus) {
      jiraStatus = "Created";
    }

    var whatsappUrl = buildWhatsAppFollowUpUrl(lead);

    // 7. Save Lead to Central Google Sheet ("Landing_Page_Leads")
    var ss = getSpreadsheet();
    var sheet = getOrCreateLeadsSheet(ss);

    var rowValues = [
      lead.leadId,
      lead.enquiryDateTime,
      sanitizeSheetCell(lead.fullName),
      sanitizeSheetCell(lead.email),
      sanitizeSheetCell(lead.mobile),
      sanitizeSheetCell(lead.company),
      sanitizeSheetCell(lead.designation),
      sanitizeSheetCell(lead.location),
      sanitizeSheetCell(lead.serviceCategory),
      sanitizeSheetCell(lead.serviceRequired),
      sanitizeSheetCell(lead.requirementDescription),
      sanitizeSheetCell(lead.landingPageName),
      sanitizeSheetCell(lead.landingPageUrl),
      sanitizeSheetCell(lead.leadSource),
      sanitizeSheetCell(lead.utmSource),
      sanitizeSheetCell(lead.utmMedium),
      sanitizeSheetCell(lead.utmCampaign),
      sanitizeSheetCell(lead.utmTerm),
      sanitizeSheetCell(lead.utmContent),
      sanitizeSheetCell(lead.utmDetails),
      lead.leadStatus,
      jiraKey,
      jiraStatus || "Not Created",
      whatsappUrl,
      lead.ipAddress
    ];

    sheet.appendRow(rowValues);

    // 8. Email Notifications (Sales Team Alert + Prospect Auto-Confirmation)
    // Respect skipEmail=true when /api/landing-lead already dispatched SMTP emails to prevent duplicates
    var skipEmail = data.skipEmail === true || data.skipEmail === "true";
    var emailDispatched = false;
    if (!skipEmail) {
      emailDispatched = sendLandingPageEmails(lead, jiraKey, jiraUrl, whatsappUrl, ss.getUrl());
    }

    return jsonResponse({
      success: true,
      duplicate: false,
      leadId: lead.leadId,
      enquiryDateTime: lead.enquiryDateTime,
      serviceCategory: lead.serviceCategory,
      leadStatus: lead.leadStatus,
      jiraKey: jiraKey,
      jiraStatus: jiraStatus,
      whatsappUrl: whatsappUrl,
      emailSent: emailDispatched,
      sheetTab: sheet.getName(),
      rowNumber: sheet.getLastRow()
    });

  } catch (err) {
    console.error("LandingPages doPost error: " + err.toString());
    return jsonResponse({ success: false, error: err.toString() });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// =========================================================================================
// 5. JIRA CLOUD INTEGRATION (PARENT LEAD + 7 SUBTASKS)
// =========================================================================================

function calculateDueDate(hoursFromNow) {
  var d = new Date(Date.now() + (hoursFromNow || 24) * 60 * 60 * 1000);
  return d.toISOString().split("T")[0];
}

function createJiraTaskFromAppsScript(lead) {
  try {
    var domain = LP_CONFIG.JIRA.domain.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    var authHeader = "Basic " + Utilities.base64Encode(LP_CONFIG.JIRA.email + ":" + LP_CONFIG.JIRA.apiToken);
    var catSlug = lead.serviceCategory.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    var bullet = function (label, value) {
      return {
        type: "listItem",
        content: [{
          type: "paragraph",
          content: [
            { type: "text", text: label + ": ", marks: [{ type: "strong" }] },
            { type: "text", text: String(value || "N/A") }
          ]
        }]
      };
    };

    var content = [
      { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Service Landing Page Lead" }] },
      {
        type: "bulletList",
        content: [
          bullet("Lead ID", lead.leadId),
          bullet("Service Category", lead.serviceCategory),
          bullet("Lead Status", lead.leadStatus),
          bullet("Enquiry Date & Time", lead.enquiryDateTime),
          bullet("Full Name", lead.fullName),
          bullet("Business Email", lead.email),
          bullet("Mobile Number", lead.mobile),
          bullet("Company / Organisation", lead.company),
          bullet("Designation", lead.designation || "Not Provided"),
          bullet("Location / City", lead.location),
          bullet("Landing Page Name", lead.landingPageName),
          bullet("Landing Page URL", lead.landingPageUrl),
          bullet("Lead Source", lead.leadSource),
          bullet("UTM Details", lead.utmDetails || "Direct")
        ]
      }
    ];

    if (lead.requirementDescription) {
      content.push(
        { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Requirement Description" }] },
        { type: "paragraph", content: [{ type: "text", text: lead.requirementDescription }] }
      );
    }

    var parentPayload = {
      fields: {
        project: { key: LP_CONFIG.JIRA.projectKey },
        summary: ("[" + lead.leadId + "] " + lead.fullName + " (" + lead.company + ") - " + lead.serviceCategory).substring(0, 250),
        issuetype: { name: LP_CONFIG.JIRA.issueType },
        duedate: calculateDueDate(24),
        assignee: { accountId: LP_CONFIG.JIRA.assigneeId },
        description: { type: "doc", version: 1, content: content },
        labels: [
          "business-lead",
          "service-landing-page",
          "cat-" + catSlug.substring(0, 40),
          "lead-" + lead.leadId.toLowerCase().replace(/[^a-z0-9_-]/g, "-")
        ]
      }
    };

    var parentResp = UrlFetchApp.fetch("https://" + domain + "/rest/api/3/issue", {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: authHeader, Accept: "application/json" },
      payload: JSON.stringify(parentPayload),
      muteHttpExceptions: true
    });

    if (parentResp.getResponseCode() < 200 || parentResp.getResponseCode() >= 300) {
      console.warn("JIRA parent creation failed: " + parentResp.getContentText());
      return { issueKey: "", issueUrl: "", status: "Unavailable" };
    }

    var parentData = JSON.parse(parentResp.getContentText());
    var parentKey = parentData.key;

    // Create 7 standard follow-up subtasks
    for (var i = 0; i < LEAD_WORKFLOW_SUBTASKS.length; i++) {
      var step = LEAD_WORKFLOW_SUBTASKS[i];
      var subPayload = {
        fields: {
          project: { key: LP_CONFIG.JIRA.projectKey },
          parent: { key: parentKey },
          summary: step.name + " - [" + lead.leadId + "] (" + lead.serviceCategory + ")",
          issuetype: { name: "Sub-task" },
          duedate: calculateDueDate(step.dueHours),
          priority: { name: step.priority },
          assignee: { accountId: LP_CONFIG.JIRA.assigneeId }
        }
      };

      var subResp = UrlFetchApp.fetch("https://" + domain + "/rest/api/3/issue", {
        method: "post",
        contentType: "application/json",
        headers: { Authorization: authHeader, Accept: "application/json" },
        payload: JSON.stringify(subPayload),
        muteHttpExceptions: true
      });

      if (subResp.getResponseCode() >= 300) {
        subPayload.fields.issuetype.name = "Task";
        UrlFetchApp.fetch("https://" + domain + "/rest/api/3/issue", {
          method: "post",
          contentType: "application/json",
          headers: { Authorization: authHeader, Accept: "application/json" },
          payload: JSON.stringify(subPayload),
          muteHttpExceptions: true
        });
      }
    }

    return {
      issueKey: parentKey,
      issueUrl: "https://" + domain + "/browse/" + parentKey,
      status: "Created"
    };
  } catch (err) {
    console.warn("JIRA Apps Script exception: " + err.toString());
    return { issueKey: "", issueUrl: "", status: "Unavailable" };
  }
}

// =========================================================================================
// 6. EMAIL NOTIFICATIONS (ISI SALES TEAM ALERT + PROSPECT CONFIRMATION)
// =========================================================================================

function sendLandingPageEmails(lead, jiraKey, jiraUrl, whatsappUrl, sheetUrl) {
  if (MailApp.getRemainingDailyQuota() <= 0) {
    console.warn("Email quota exhausted; lead still saved to Google Sheets.");
    return false;
  }

  var salesSubject = sanitizeEmailText(
    "[ISI " + lead.serviceCategory + "] New Lead: " + lead.fullName + " (" + lead.company + ") [" + lead.leadId + "]"
  );

  var salesHtml = sanitizeEmailText([
    '<div style="font-family:Arial,sans-serif;max-width:650px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">',
    '  <div style="background:linear-gradient(135deg,#0b3a8a 0%,#1855c2 100%);color:#ffffff;padding:24px 26px;">',
    '    <div style="display:inline-block;background:rgba(255,255,255,0.2);font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:uppercase;">' + escapeHtml(lead.serviceCategory) + '</div>',
    '    <h2 style="margin:10px 0 4px 0;font-size:20px;color:#ffffff;">New Landing Page Enquiry - ' + escapeHtml(lead.company) + '</h2>',
    '    <p style="margin:0;font-size:12px;color:#dbeafe;">Lead ID: <strong>' + escapeHtml(lead.leadId) + '</strong> | Status: <strong>' + escapeHtml(lead.leadStatus) + '</strong> | ' + escapeHtml(lead.enquiryDateTime) + '</p>',
    '  </div>',
    '  <div style="padding:24px 26px;">',
    '    <table style="width:100%;border-collapse:collapse;font-size:13px;">',
    '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;width:38%;border-bottom:1px solid #f1f5f9;">Full Name</td><td style="padding:9px 0;color:#0f172a;font-weight:700;border-bottom:1px solid #f1f5f9;">' + escapeHtml(lead.fullName) + '</td></tr>',
    '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">Business Email</td><td style="padding:9px 0;border-bottom:1px solid #f1f5f9;"><a href="mailto:' + escapeHtml(lead.email) + '" style="color:#1855c2;font-weight:600;text-decoration:none;">' + escapeHtml(lead.email) + '</a></td></tr>',
    '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">Mobile Number</td><td style="padding:9px 0;border-bottom:1px solid #f1f5f9;"><a href="tel:' + escapeHtml(lead.mobile) + '" style="color:#1855c2;font-weight:600;text-decoration:none;">' + escapeHtml(lead.mobile) + '</a></td></tr>',
    '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">Company / Organisation</td><td style="padding:9px 0;color:#0f172a;font-weight:600;border-bottom:1px solid #f1f5f9;">' + escapeHtml(lead.company) + '</td></tr>',
    (lead.designation ? '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">Designation</td><td style="padding:9px 0;color:#0f172a;border-bottom:1px solid #f1f5f9;">' + escapeHtml(lead.designation) + '</td></tr>' : ''),
    '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">Location / City</td><td style="padding:9px 0;color:#0f172a;border-bottom:1px solid #f1f5f9;">' + escapeHtml(lead.location) + '</td></tr>',
    '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">Landing Page</td><td style="padding:9px 0;color:#0f172a;border-bottom:1px solid #f1f5f9;">' + escapeHtml(lead.landingPageName) + '<br><span style="font-size:11px;color:#64748b;">' + escapeHtml(lead.landingPageUrl) + '</span></td></tr>',
    '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">Lead Source &amp; UTM</td><td style="padding:9px 0;color:#0f172a;border-bottom:1px solid #f1f5f9;"><strong>' + escapeHtml(lead.leadSource) + '</strong>' + (lead.utmDetails ? '<br><span style="font-size:11px;color:#64748b;font-family:monospace;">' + escapeHtml(lead.utmDetails) + '</span>' : '') + '</td></tr>',
    (jiraKey ? '      <tr><td style="padding:9px 0;color:#64748b;font-weight:600;border-bottom:1px solid #f1f5f9;">JIRA Follow-Up</td><td style="padding:9px 0;border-bottom:1px solid #f1f5f9;"><a href="' + escapeHtml(jiraUrl) + '" style="color:#059669;font-weight:700;text-decoration:none;">' + escapeHtml(jiraKey) + '</a></td></tr>' : ''),
    '    </table>',
    (lead.requirementDescription ? '    <div style="margin-top:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;font-size:13px;color:#1e293b;"><strong>Requirement:</strong><br>' + escapeHtml(lead.requirementDescription).replace(/\n/g, "<br>") + '</div>' : ''),
    '    <div style="margin-top:22px;padding-top:16px;border-top:1px solid #f1f5f9;">',
    '      <a href="tel:' + escapeHtml(lead.mobile) + '" style="display:inline-block;background:#1855c2;color:#ffffff;padding:10px 16px;border-radius:6px;font-size:12px;font-weight:700;text-decoration:none;margin-right:8px;margin-bottom:8px;">Call Lead</a>',
    '      <a href="' + escapeHtml(whatsappUrl) + '" style="display:inline-block;background:#25D366;color:#ffffff;padding:10px 16px;border-radius:6px;font-size:12px;font-weight:700;text-decoration:none;margin-right:8px;margin-bottom:8px;">WhatsApp Lead</a>',
    '      <a href="mailto:' + escapeHtml(lead.email) + '" style="display:inline-block;background:#0f172a;color:#ffffff;padding:10px 16px;border-radius:6px;font-size:12px;font-weight:700;text-decoration:none;margin-right:8px;margin-bottom:8px;">Email Lead</a>',
    (jiraUrl ? '      <a href="' + escapeHtml(jiraUrl) + '" style="display:inline-block;background:#0052CC;color:#ffffff;padding:10px 16px;border-radius:6px;font-size:12px;font-weight:700;text-decoration:none;margin-right:8px;margin-bottom:8px;">Open JIRA</a>' : ''),
    (sheetUrl ? '      <a href="' + escapeHtml(sheetUrl) + '" style="display:inline-block;background:#334155;color:#ffffff;padding:10px 16px;border-radius:6px;font-size:12px;font-weight:700;text-decoration:none;margin-bottom:8px;">Open Sheet</a>' : ''),
    '    </div>',
    '  </div>',
    '</div>'
  ].join("\n"));

  var prospectSubject = sanitizeEmailText(
    "Enquiry Received: " + lead.serviceCategory + " [Ref: " + lead.leadId + "]"
  );

  var prospectHtml = sanitizeEmailText([
    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">',
    '  <div style="background:linear-gradient(135deg,#0b3a8a 0%,#1855c2 100%);padding:26px;text-align:center;">',
    '    <h1 style="margin:0;color:#ffffff;font-size:22px;letter-spacing:0.04em;">ISI SECURITY</h1>',
    '    <p style="margin:6px 0 0 0;color:#bfdbfe;font-size:12px;">Industrial Security &amp; Intelligence (India) Pvt. Ltd. | Since 1985</p>',
    '  </div>',
    '  <div style="padding:26px;color:#1e293b;line-height:1.6;">',
    '    <h2 style="margin:0 0 10px 0;font-size:18px;color:#0f172a;">Thank you, ' + escapeHtml(lead.fullName) + '!</h2>',
    '    <p style="font-size:14px;color:#334155;">We have received your enquiry for <strong>' + escapeHtml(lead.serviceCategory) + '</strong>. A specialist from ISI Security will contact you within 2 business hours.</p>',
    '    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:14px 16px;margin:16px 0;font-size:13px;color:#1e40af;">',
    '      <div><strong>Lead Reference ID:</strong> ' + escapeHtml(lead.leadId) + '</div>',
    '      <div><strong>Service Category:</strong> ' + escapeHtml(lead.serviceCategory) + '</div>',
    '      <div><strong>Location / City:</strong> ' + escapeHtml(lead.location) + '</div>',
    '    </div>',
    '    <p style="font-size:13px;color:#475569;">For urgent enquiries, call our 24/7 desk at <a href="tel:+917708887878" style="color:#1855c2;font-weight:700;">+91 77088 87878</a> or chat on <a href="https://wa.me/' + LP_CONFIG.WHATSAPP_SALES_NUMBER + '" style="color:#15803d;font-weight:700;">WhatsApp</a>.</p>',
    '  </div>',
    '</div>'
  ].join("\n"));

  var sent = false;
  try {
    MailApp.sendEmail({
      to: LP_CONFIG.EMAIL.salesRecipients.join(","),
      replyTo: lead.email,
      subject: salesSubject,
      htmlBody: salesHtml,
      body: "New ISI Lead (" + lead.leadId + ") - " + lead.serviceCategory + " | " + lead.fullName + " (" + lead.company + ") | " + lead.mobile + " | " + lead.email,
      name: LP_CONFIG.EMAIL.senderName
    });
    sent = true;
  } catch (teamErr) {
    console.error("Sales email failed: " + teamErr.toString());
  }

  try {
    MailApp.sendEmail({
      to: lead.email,
      replyTo: LP_CONFIG.EMAIL.replyTo,
      subject: prospectSubject,
      htmlBody: prospectHtml,
      body: "Thank you " + lead.fullName + ". Your ISI Security enquiry for " + lead.serviceCategory + " has been received. Reference ID: " + lead.leadId,
      name: LP_CONFIG.EMAIL.senderName
    });
  } catch (userErr) {
    console.error("Prospect confirmation email failed: " + userErr.toString());
  }

  return sent;
}

// =========================================================================================
// 7. IN-SHEET 8-SERVICE ANALYTICS DASHBOARD BUILDER
// =========================================================================================

function buildLandingPagesDashboard() {
  var ss = getSpreadsheet();
  getOrCreateLeadsSheet(ss);

  var dash = ss.getSheetByName(LP_CONFIG.DASHBOARD_TAB_NAME);
  if (dash) {
    dash.clearContents();
    dash.clearFormats();
    dash.getCharts().forEach(function (ch) { dash.removeChart(ch); });
  } else {
    dash = ss.insertSheet(LP_CONFIG.DASHBOARD_TAB_NAME);
  }

  var tab = LP_CONFIG.TAB_NAME;
  dash.setColumnWidth(1, 310);
  dash.setColumnWidth(2, 120);
  dash.setColumnWidth(3, 120);
  dash.setColumnWidth(4, 30);
  dash.setColumnWidth(5, 220);
  dash.setColumnWidth(6, 120);

  dash.getRange("A1:F1").merge()
    .setValue("ISI Security - Service Landing Pages Lead Management Dashboard")
    .setBackground("#0d2754").setFontColor("#ffffff").setFontWeight("bold").setFontSize(14)
    .setHorizontalAlignment("center");
  dash.setRowHeight(1, 42);

  dash.getRange("A3").setValue("Total Leads").setFontWeight("bold").setBackground("#eff6ff");
  dash.getRange("B3").setFormula('=MAX(COUNTA(' + tab + '!A:A)-1, 0)').setFontWeight("bold").setFontSize(13).setFontColor("#1855c2");

  dash.getRange("E3").setValue("New Leads Pending").setFontWeight("bold").setBackground("#ecfdf5");
  dash.getRange("F3").setFormula('=COUNTIF(' + tab + '!U:U,"New")').setFontWeight("bold").setFontSize(13).setFontColor("#059669");

  // Service Category Breakdown Table (8 Categories)
  dash.getRange("A5:C5").setValues([["Service Category", "Lead Count", "% Share"]])
    .setBackground("#1855c2").setFontColor("#ffffff").setFontWeight("bold");

  for (var i = 0; i < SERVICE_CATEGORIES.length; i++) {
    var rowIdx = 6 + i;
    dash.getRange(rowIdx, 1).setValue(SERVICE_CATEGORIES[i]);
    dash.getRange(rowIdx, 2).setFormula('=COUNTIF(' + tab + '!$I:$I, A' + rowIdx + ')');
    dash.getRange(rowIdx, 3).setFormula('=IFERROR(B' + rowIdx + '/SUM($B$6:$B$13), 0)').setNumberFormat("0.0%");
  }

  // Lead Source Breakdown
  dash.getRange("E5:F5").setValues([["Lead Source", "Leads"]])
    .setBackground("#0d2754").setFontColor("#ffffff").setFontWeight("bold");
  dash.getRange("E6").setFormula(
    '=IFERROR(QUERY(' + tab + '!N2:N, "SELECT N, COUNT(N) WHERE N IS NOT NULL GROUP BY N ORDER BY COUNT(N) DESC LABEL N \'\', COUNT(N) \'\'", 0), {"No leads yet", 0})'
  );

  // Bar Chart of Leads by Service Category
  var chart = dash.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(dash.getRange("A5:B13"))
    .setPosition(16, 1, 0, 0)
    .setNumHeaders(1)
    .setOption("title", "Enquiries by Service Landing Page")
    .setOption("colors", ["#1855c2"])
    .setOption("width", 620)
    .setOption("height", 300)
    .build();
  dash.insertChart(chart);

  dash.setFrozenRows(1);
  SpreadsheetApp.flush();
}

// =========================================================================================
// 8. MANUAL TEST RUNNER (SAFE FROM APPS SCRIPT EDITOR)
// =========================================================================================

function runManualTestLead() {
  var mockEvent = {
    postData: {
      contents: JSON.stringify({
        fullName: "Test Enterprise Lead",
        email: "ops.lead@enterprise-test.in",
        mobile: "+91 98401 23456",
        company: "Enterprise Test Pvt Ltd",
        designation: "VP Operations",
        location: "Chennai",
        serviceCategory: "Facility Management",
        serviceRequired: "Facility Management",
        requirementDescription: "Manual Apps Script test submission for Facility Management LP.",
        landingPageName: "Facility Management",
        landingPageUrl: "https://www.isisecurity.in/facility-management?utm_source=google_ads&utm_medium=cpc&utm_campaign=fm_test",
        utmSource: "google_ads",
        utmMedium: "cpc",
        utmCampaign: "fm_test",
        skipEmail: true
      })
    }
  };
  var res = doPost(mockEvent);
  console.log("Manual test result: " + res.getContent());
}
