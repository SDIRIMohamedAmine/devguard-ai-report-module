import { BrowserRouter, NavLink, Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom'
import AiAdvisorPage from './AiAdvisorPage'
import ReportsListPage from './ReportsListPage'
import { IconDoc, IconShield, IconTerminal } from './components/Icons'

/**
 * Page analyse : le scanId vient de l'URL (?scanId=…) quand le module scan
 * y renvoie l'utilisateur après un Clair/Trivy terminé. autoLoad démarre alors
 * la génération du rapport sans clic.
 *
 * Sans paramètre, AiAdvisorPage prend le relais en détectant lui-même le scan
 * le plus récent qui n'a pas encore de rapport.
 */
function AnalyseRoute() {
  const [params] = useSearchParams()
  const scanId = (params.get('scanId') ?? '').trim()
  // key : un changement de scanId recrée la page (état propre, pas de rapport
  // de l'analyse précédente qui traîne).
  return <AiAdvisorPage key={scanId} runId={scanId} autoLoad={scanId !== ''} />
}

/**
 * Renvoi du module scan (Module D) : sa vignette de scan ouvre
 * /analysis/{scanId}. Même page que /analyse, le scanId venant du chemin
 * au lieu de la query string — c'est l'URL que le partenaire a choisie.
 */
function AnalysisRoute() {
  const params = useParams()
  const scanId = (params.scanId ?? '').trim()
  return <AiAdvisorPage key={scanId} runId={scanId} autoLoad={scanId !== ''} />
}

function Nav() {
  return (
    <nav className="dev-nav" aria-label="Navigation module analysis">
      <NavLink
        to="/rapports"
        className={({ isActive }) => `dev-nav-link${isActive ? ' is-active' : ''}`}
      >
        <IconDoc size={14} aria-hidden="true" />
        Mes rapports
      </NavLink>
      <NavLink
        to="/analyse"
        className={({ isActive }) => `dev-nav-link${isActive ? ' is-active' : ''}`}
      >
        <IconTerminal size={14} aria-hidden="true" />
        Analyse
      </NavLink>
    </nav>
  )
}

/**
 * Coquille de développement SEULEMENT.
 * Elle contient le header et le footer que le shell Angular de Module A
 * fournit lui-même : RIEN de ce fichier n'est livré pour l'intégration.
 */
export default function App() {
  return (
    <BrowserRouter>
      <div className="dg-dev-shell">
        <header className="dev-header">
          <div className="dev-header-inner">
            <div className="brand">
              <span className="logo" aria-hidden="true">
                <IconShield size={22} />
              </span>
              <span className="brand-text">
                <span className="brand-name">DEVGUARD</span>
                <span className="brand-sub">analyse de vulnérabilités Docker</span>
              </span>
            </div>
            <Nav />
            <span className="dev-tag">dev — hors shell Angular</span>
          </div>
        </header>

        <div className="dev-main">
          <Routes>
            <Route path="/" element={<Navigate to="/rapports" replace />} />
            <Route path="/rapports" element={<ReportsListPage />} />
            <Route path="/analyse" element={<AnalyseRoute />} />
            <Route path="/analysis/:scanId" element={<AnalysisRoute />} />
            <Route path="*" element={<Navigate to="/rapports" replace />} />
          </Routes>
        </div>

        <footer className="dev-footer">
          <span>Prototype DevGuard</span>
          <span aria-hidden="true">·</span>
          <span>
            module <code>analysis</code> (Spring Boot)
          </span>
          <span aria-hidden="true">·</span>
          <span>scan mock type Clair</span>
          <span aria-hidden="true">·</span>
          <span>
            LLM via <strong>Spring AI</strong> + Groq Cloud
          </span>
        </footer>
      </div>
    </BrowserRouter>
  )
}
