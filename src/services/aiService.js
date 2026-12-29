import { aiApiClient } from './aiApi'
import { USE_MOCK_DATA } from '@/utils/constants'

function buildStructuredMockAnswer(prompt) {
  const q = prompt.toLowerCase()

  if (q.includes('gst') || q.includes('3b') || q.includes('tax') || q.includes('itc')) {
    return {
      summary:
        'GSTR-3B is a monthly self-assessed summary return reconciling outward supplies, Input Tax Credit (ITC), and net cash tax liabilities.',
      sections: [
        {
          heading: 'Key Compliance Requirements',
          items: [
            'Reconcile eligible ITC against GSTR-2B before claiming credit; unmatched invoices should be deferred.',
            'Account separately for Reverse Charge Mechanism (RCM) liabilities on imported SaaS or legal services.',
            'File by the 20th of the following month to avoid late fees (₹50/day; ₹20/day for nil returns) and 18% p.a. interest on net cash tax.',
          ],
        },
        {
          heading: 'Practical Evidence to Retain',
          items: [
            'GSTR-2B reconciliation workbook and exception tracker.',
            'Electronic Cash Ledger challan receipt and final ARN confirmation PDF.',
          ],
        },
      ],
      sources: [
        { code: 'GST-3B', title: 'CBIC GST Portal — GSTR-3B Return Guidelines', url: 'https://www.gst.gov.in/' },
        { code: 'CGST-S16', title: 'Section 16 CGST Act — Eligibility & Conditions for ITC', url: 'https://www.cbic.gov.in/' },
      ],
    }
  }

  if (q.includes('soc') || q.includes('access') || q.includes('audit') || q.includes('security')) {
    return {
      summary:
        'Under SOC 2 CC6.1, organizations must restrict logical access to authorized personnel and periodically verify that permissions match current job duties.',
      sections: [
        {
          heading: 'Audit-Ready Review Steps',
          items: [
            'Extract timestamped user and role lists from cloud IAM, source control, databases, and SSO.',
            'Compare against active HR headcount to spot departed or transferred accounts immediately.',
            'Document explicit approve/revoke decisions with reviewer sign-off and completion timestamps.',
          ],
        },
        {
          heading: 'Common Audit Pitfalls',
          items: [
            'Missing evidence of population completeness (query or screenshot cutoff date).',
            'Revoked accounts remaining active past the internal deprovisioning SLA.',
          ],
        },
      ],
      sources: [
        { code: 'SOC2-CC6.1', title: 'AICPA Trust Services Criteria — Logical Access', url: 'https://www.aicpa-cima.com/' },
      ],
    }
  }

  if (q.includes('gdpr') || q.includes('ropa') || q.includes('privacy') || q.includes('dpa') || q.includes('dpdp')) {
    return {
      summary:
        'Data protection frameworks (GDPR Article 30 and India DPDP Act) require clear documentation of how personal data is collected, processed, shared, and retained.',
      sections: [
        {
          heading: 'Essential Register Fields',
          items: [
            'Purpose of processing, legal basis, categories of data subjects, and specific data elements.',
            'Named sub-processors with executed DPAs and cross-border transfer mechanisms (SCCs where applicable).',
            'Defined retention periods and deletion triggers (including AI prompts and telemetry logs).',
          ],
        },
        {
          heading: 'Recommended Next Step',
          items: [
            'Update RoPA whenever a new AI model, analytics SDK, or vendor processor is introduced.',
            'Verify 72-hour breach notification clauses across every active vendor addendum.',
          ],
        },
      ],
      sources: [
        { code: 'GDPR-30', title: 'GDPR Article 30 — Records of Processing Activities', url: 'https://gdpr-info.eu/art-30-gdpr/' },
        { code: 'DPDP-08', title: 'MeitY Digital Personal Data Protection Framework', url: 'https://www.meity.gov.in/' },
      ],
    }
  }

  if (q.includes('epf') || q.includes('payroll') || q.includes('tds') || q.includes('26q')) {
    return {
      summary:
        'Statutory payroll and TDS obligations follow strict monthly and quarterly calendars where even brief delays incur compounding daily penalties.',
      sections: [
        {
          heading: 'Key Deadlines & Checks',
          items: [
            'EPF ECR must be filed and remitted by the 15th of the following wage month with verified UAN allocations.',
            'TDS Form 26Q covers quarterly non-salary deductions and must be reconciled against OLTAS challans and vendor PAN status.',
          ],
        },
        {
          heading: 'Verification Checklist',
          items: [
            'Confirm new joiners and exits are reflected accurately before finalizing challans.',
            'Attach payment receipts and TRRN/PRN acknowledgments directly to the corresponding Clearmark task.',
          ],
        },
      ],
      sources: [
        { code: 'EPF-ECR', title: 'EPFO Unified Employer Portal', url: 'https://unifiedportal-emp.epfindia.gov.in/' },
        { code: 'TDS-26Q', title: 'Income Tax Department — Quarterly TDS Returns', url: 'https://www.incometax.gov.in/' },
      ],
    }
  }

  return {
    summary:
      'Here is a structured compliance breakdown based on your workspace rule library and current obligation records.',
    sections: [
      {
        heading: 'How to Approach This Obligation',
        items: [
          'Verify applicability against your entity jurisdiction, headcount, and active regulatory registrations.',
          'Assign a single accountable owner with a clear internal review buffer at least 3–5 days before the statutory deadline.',
          'Store supporting reconciliations, draft filings, and official acknowledgment receipts directly in the task timeline.',
        ],
      },
      {
        heading: 'Suggested Follow-Ups',
        items: [
          'Ask for a step-by-step audit evidence checklist for a specific rule code (e.g., GST-3B, SOC2-CC6.1, GDPR-30).',
          'Paste a policy clause or filing requirement for a plain-language breakdown.',
        ],
      },
    ],
    sources: [
      { code: 'RULE-LIB', title: 'Clearmark Workspace Rule Library Reference', url: 'https://www.mca.gov.in/' },
    ],
  }
}

export const aiService = {
  async sendMessage({ conversationId, message, context = {} }) {
    if (!USE_MOCK_DATA) {
      const { data } = await aiApiClient.post('/ai/chat', {
        conversation_id: conversationId,
        message,
        context,
      })
      return data
    }
    await new Promise((resolve) => setTimeout(resolve, 680))
    return {
      id: `m-${Date.now()}`,
      role: 'assistant',
      ...buildStructuredMockAnswer(message),
      createdAt: new Date().toISOString(),
    }
  },

  async explainRule(rule) {
    if (!USE_MOCK_DATA) {
      const { data } = await aiApiClient.post('/ai/explain-rule', { rule_code: rule.code })
      return data
    }
    await new Promise((resolve) => setTimeout(resolve, 450))
    return buildStructuredMockAnswer(`${rule.code} ${rule.title} ${rule.category}`)
  },

  async analyzeDocument({ file, prompt = '' }) {
    if (!USE_MOCK_DATA) {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('prompt', prompt)
      const { data } = await aiApiClient.post('/ai/analyze-document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data
    }
    await new Promise((resolve) => setTimeout(resolve, 820))
    const lower = `${file.name} ${prompt}`.toLowerCase()
    const base = buildStructuredMockAnswer(lower)
    return {
      id: `m-${Date.now()}`,
      role: 'assistant',
      summary: `Initial review of "${file.name}" (${Math.max(1, Math.round((file.size || 24000) / 1024))} KB): ${base.summary}`,
      sections: [
        {
          heading: 'Document Readiness Highlights',
          items: [
            'Verify signatory name, date stamp, and entity tax/registration ID appear on the uploaded document.',
            'Cross-check figures against the corresponding task worksheet before Owner approval.',
            ...(base.sections?.[0]?.items?.slice(0, 2) || []),
          ],
        },
        ...(base.sections?.slice(1) || []),
      ],
      sources: base.sources,
      createdAt: new Date().toISOString(),
    }
  },
}
