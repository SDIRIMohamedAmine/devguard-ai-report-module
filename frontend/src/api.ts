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
  return res.ok
}
