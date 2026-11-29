import type { AnalysisStatusView, PdfStatusView, ReportView } from './types'

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export async function requestAnalysis(scanId: string): Promise<AnalysisStatusView> {
  const res = await fetch(`/api/analyses/${encodeURIComponent(scanId)}`, { method: 'POST' })
  return handle<AnalysisStatusView>(res)
}

export async function getStatus(scanId: string): Promise<AnalysisStatusView | null> {
  const res = await fetch(`/api/analyses/${encodeURIComponent(scanId)}`)
  if (res.status === 404) return null
  return handle<AnalysisStatusView>(res)
}

export async function getReport(scanId: string): Promise<ReportView | null> {
  const res = await fetch(`/api/reports/${encodeURIComponent(scanId)}`)
  if (res.status === 404) return null
  return handle<ReportView>(res)
}

export async function requestPdf(scanId: string): Promise<PdfStatusView> {
  const res = await fetch(`/api/reports/${encodeURIComponent(scanId)}/pdf`, { method: 'POST' })
  return handle<PdfStatusView>(res)
}

export async function pdfReady(scanId: string): Promise<boolean> {
  const res = await fetch(`/api/reports/${encodeURIComponent(scanId)}/pdf`)
  if (!res.ok) return false
  const type = res.headers.get('content-type') ?? ''
  return type.includes('application/pdf')
}

export async function downloadPdf(scanId: string): Promise<void> {
  const res = await fetch(`/api/reports/${encodeURIComponent(scanId)}/pdf`)
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`)
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `report-${scanId}.pdf`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
