import AiAdvisorPage from './AiAdvisorPage'
import { IconShield } from './components/Icons'

/**
 * Coquille de développement SEULEMENT.
 * Elle contient le header et le footer que le shell Angular de Module A
 * fournit lui-même : RIEN de ce fichier n'est livré pour l'intégration.
 */
export default function App() {
  return (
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
          <span className="dev-tag">dev — hors shell Angular</span>
        </div>
      </header>

      <div className="dev-main">
        {/* Pas de runId imposé : on choisit un scan dans le sélecteur. */}
        <AiAdvisorPage />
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
  )
}
