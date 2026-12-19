import type {
  InvoiceAnalysisResponse,
  YardiExportPayload,
  YardiExportResponse,
} from "./types";

const MOCK_BY_FILENAME: Record<string, InvoiceAnalysisResponse> = {
  "hvac_apex_inv_88412.pdf": {
    trace_id: "mock_tr_hvac_88412",
    extraction_mode: "text",
    model_used: "local-mock",
    invoice: {
      vendor_name: "Apex Commercial HVAC LLC",
      invoice_number: "INV-88412",
      invoice_date: "2026-11-12",
      due_date: "2026-12-12",
      property_address: "410 Harbor Plaza, Suite 200",
      line_items: [
        {
          description: "RTU-3 Preventive Maintenance & Filter Bank",
          quantity: 1,
          unit_price: 1250,
          line_total: 1250,
        },
        {
          description: "Refrigerant R-410A Recharge (lb)",
          quantity: 10,
          unit_price: 65,
          line_total: 650,
        },
        {
          description: "Chiller Coil Inspection Labor (hr)",
          quantity: 4,
          unit_price: 100,
          line_total: 400,
        },
      ],
      subtotal: 2300,
      tax_amount: 150,
      discount_amount: 0,
      amount_due: 2450,
      extraction_confidence: 0.97,
    },
    gl_recommendation: {
      gl_code: "6100",
      gl_account_name: "HVAC & Mechanical R&M",
      gl_confidence: 0.95,
      explanation:
        "All line items describe rooftop unit maintenance, refrigerant recharge, and chiller labor under mechanical R&M.",
    },
    validation: {
      math_valid: true,
      math_discrepancy: 0,
      status: "VALID",
      warnings: [],
    },
  },
  "roofing_summit_scr_4419.pdf": {
    trace_id: "mock_tr_roof_4419",
    extraction_mode: "text",
    model_used: "local-mock",
    invoice: {
      vendor_name: "Summit Commercial Roofing Co.",
      invoice_number: "SCR-4419",
      invoice_date: "2026-11-08",
      due_date: "2026-12-08",
      property_address: "880 Commerce Parkway, Bldg B",
      line_items: [
        {
          description: "TPO Membrane Seam Patch (East Parapet)",
          quantity: 1,
          unit_price: 2800,
          line_total: 2800,
        },
        {
          description: "Flashing Sealant & Termination Bar",
          quantity: 2,
          unit_price: 375,
          line_total: 750,
        },
      ],
      subtotal: 3550,
      tax_amount: 248.5,
      discount_amount: 0,
      amount_due: 3798.5,
      extraction_confidence: 0.96,
    },
    gl_recommendation: {
      gl_code: "6200",
      gl_account_name: "Roofing & Building Envelope",
      gl_confidence: 0.94,
      explanation:
        "Membrane seam repair and parapet flashing work map directly to building envelope repairs.",
    },
    validation: {
      math_valid: true,
      math_discrepancy: 0,
      status: "VALID",
      warnings: [],
    },
  },
  "landscaping_greenview_scanned.pdf": {
    trace_id: "mock_tr_scan_greenview",
    extraction_mode: "vision",
    model_used: "local-mock",
    invoice: {
      vendor_name: "GreenView Grounds Maintenance",
      invoice_number: "GV-2026-903",
      invoice_date: "2026-11-15",
      due_date: "2026-12-15",
      property_address: "1500 Oakridge Corporate Center",
      line_items: [
        {
          description: "Monthly Turf & Shrub Care",
          quantity: 1,
          unit_price: 1650,
          line_total: 1650,
        },
        {
          description: "Irrigation Zone 4 Valve Replacement",
          quantity: 1,
          unit_price: 420,
          line_total: 420,
        },
      ],
      subtotal: 2070,
      tax_amount: 0,
      discount_amount: 0,
      amount_due: 2070,
      extraction_confidence: 0.84,
    },
    gl_recommendation: {
      gl_code: "6300",
      gl_account_name: "Landscaping & Grounds",
      gl_confidence: 0.91,
      explanation:
        "Turf maintenance and irrigation valve replacement fall under recurring landscaping & grounds upkeep.",
    },
    validation: {
      math_valid: true,
      math_discrepancy: 0,
      status: "NEEDS_REVIEW",
      warnings: [
        "Scanned PDF processed via vision extraction (84% confidence). Verify invoice number and line amounts against the source scan.",
      ],
    },
  },
  "utility_math_error_sample.pdf": {
    trace_id: "mock_tr_util_error",
    extraction_mode: "text",
    model_used: "local-mock",
    invoice: {
      vendor_name: "Metro Municipal Utility",
      invoice_number: "MMU-2026-4410",
      invoice_date: "2026-11-18",
      due_date: "2026-12-03",
      property_address: "225 Market Street, Common Area",
      line_items: [
        {
          description: "Metered Water & Sewer Service",
          quantity: 1,
          unit_price: 3850,
          line_total: 3850,
        },
        {
          description: "Peak Demand Distribution Charge",
          quantity: 1,
          unit_price: 1420,
          line_total: 1420,
        },
        {
          description: "Municipal Stormwater Fee",
          quantity: 1,
          unit_price: 630,
          line_total: 630,
        },
      ],
      subtotal: 5900,
      tax_amount: 412.8,
      discount_amount: 0,
      amount_due: 6412.8,
      extraction_confidence: 0.91,
    },
    gl_recommendation: {
      gl_code: "6500",
      gl_account_name: "Utilities (Water/Electric/Gas)",
      gl_confidence: 0.92,
      explanation:
        "Municipal water, sewer, demand, and stormwater charges classify under property utilities.",
    },
    validation: {
      math_valid: false,
      math_discrepancy: 100,
      status: "NEEDS_REVIEW",
      warnings: [
        "Deterministic math gate variance: subtotal ($5,900.00) + tax ($412.80) = $6,312.80, which differs from stated amount due ($6,412.80) by $100.00.",
      ],
    },
  },
};

export function getMockInvoiceAnalysis(filename: string): InvoiceAnalysisResponse {
  const key = filename.trim().toLowerCase();
  if (MOCK_BY_FILENAME[key]) {
    return MOCK_BY_FILENAME[key];
  }
  return {
    trace_id: `mock_tr_${Date.now()}`,
    extraction_mode: "text",
    model_used: "local-mock",
    invoice: {
      vendor_name: "Commercial Vendor (Mock)",
      invoice_number: "MOCK-1001",
      invoice_date: new Date().toISOString().slice(0, 10),
      due_date: null,
      property_address: "Sample Property Address",
      line_items: [
        {
          description: `Extracted charges from ${filename}`,
          quantity: 1,
          unit_price: 1200,
          line_total: 1200,
        },
      ],
      subtotal: 1200,
      tax_amount: 96,
      discount_amount: 0,
      amount_due: 1296,
      extraction_confidence: 0.92,
    },
    gl_recommendation: {
      gl_code: "6400",
      gl_account_name: "Janitorial & Waste",
      gl_confidence: 0.78,
      explanation:
        "Generated via local mock flow because the n8n cloud server has expired.",
    },
    validation: {
      math_valid: true,
      math_discrepancy: 0,
      status: "VALID",
      warnings: [],
    },
  };
}

function csvEscape(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildMockYardiExport(
  payload: YardiExportPayload
): YardiExportResponse {
  const approvedAt = new Date().toISOString();
  const headers = [
    "BatchID",
    "VendorName",
    "InvoiceNumber",
    "InvoiceDate",
    "PropertyAddress",
    "GLCode",
    "GLAccountName",
    "AmountDue",
    "ApprovedBy",
    "ApprovedAt",
    "LangfuseTraceID",
  ];
  const row = [
    payload.batch_id,
    payload.vendor_name,
    payload.invoice_number,
    payload.invoice_date,
    payload.property_address,
    payload.gl_code,
    payload.gl_account_name,
    payload.amount_due.toFixed(2),
    payload.approved_by,
    approvedAt,
    payload.langfuse_trace_id ?? "",
  ];
  const csvContent = `${headers.join(",")}\n${row.map(csvEscape).join(",")}\n`;
  const safeBatch = payload.batch_id.replace(/[^a-zA-Z0-9_-]/g, "_");
  const safeInv = payload.invoice_number.replace(/[^a-zA-Z0-9_-]/g, "_");

  return {
    csv_content: csvContent,
    filename: `yardi_${safeBatch}_${safeInv}.csv`,
    json_payload: {
      ...payload,
      approved_at: approvedAt,
    },
  };
}
