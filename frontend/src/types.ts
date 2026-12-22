export interface AnalysisStatusView {
  scanId: string
  status: string
  errorMessage: string | null
}

export interface VulnerabilityView {
  cveId: string
  packageName: string | null
  installedVersion: string | null
  fixedVersion: string | null
  severity: string
  scannerDescription: string | null
  explanation: string | null
  impact: string | null
  recommendation: string | null
  sources: string[]
  aiGenerated: boolean
  contextSufficient: boolean
}

export interface ReportView {
  scanId: string
  image: string | null
  scannerVersion: string | null
  scanDate: string | null
  status: string
  errorMessage: string | null
  vulnerabilities: VulnerabilityView[]
}

export interface PdfStatusView {
  scanId: string
  pdfStatus: string
}

/** Entrée du catalogue de scans renvoyé par GET /api/scans (module scan). */
export interface ScanSummaryView {
  scanId: string
  image: string | null
  scannerVersion: string | null
  scanDate: string | null
  status: string
}

/**
 * Entrée de GET /api/reports — page « mes rapports ».
 * Volontairement plus légère que ReportView : pas de liste de vulnérabilités,
 * juste de quoi retrouver un scan et ouvrir son rapport.
 */
export interface ReportSummaryView {
  scanId: string
  image: string | null
  scannerVersion: string | null
  scanDate: string | null
  status: string
  pdfStatus: string
  createdAt: string
  vulnerabilityCount: number
}
