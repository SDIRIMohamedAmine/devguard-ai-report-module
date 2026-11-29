export default function ReportSkeleton() {
  return (
    <section className="panel report" aria-busy="true" aria-label="Chargement du rapport">
      <div className="skeleton skeleton-title" />
      <div className="skeleton-row">
        <div className="skeleton skeleton-chip" />
        <div className="skeleton skeleton-chip" />
        <div className="skeleton skeleton-chip" />
      </div>
      <div className="skeleton-row">
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
      </div>
      <div className="skeleton skeleton-block" />
      <div className="skeleton skeleton-block" />
      <p className="skeleton-caption">Récupération du rapport…</p>
    </section>
  )
}
