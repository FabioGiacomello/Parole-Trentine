import { Link } from 'react-router-dom';
import { Instagram, Mail, MonitorSmartphone, Award } from 'lucide-react';

const collaborators = [
  { src: '/Partener/Logo_3LINLAB.jpeg', alt: '3LINLAB' },
  { src: '/Partener/BILINGUALISM%20MATTERS.jpeg', alt: 'Bilingualism Matters Trento-Verona' },
  { src: '/Partener/images.png', alt: 'Istituto Tecnico Tecnologico Buonarroti di Trento' },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" aria-label="e-Trentin, torna alla home" className="inline-flex">
              <img src="/logos/e-trentin.png" alt="e-Trentin" className="h-10 w-auto max-w-full object-contain" />
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Un progetto dedicato alla preservazione e diffusione del dialetto trentino.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MonitorSmartphone className="h-4 w-4" />
              Compatibile con PC, tablet e smartphone
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold">Navigazione</h4>
            <nav className="flex flex-col gap-2">
              <a
                href="https://instagram.com/trentino_pills"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
              >
                <Instagram className="h-4 w-4" />
                Trentino Pills
              </a>
              <Link
                to="/suggerisci"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                Suggerisci una parola
              </Link>
              <Link
                to="/chi-siamo"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
              >
                <Award className="h-4 w-4" />
                Chi siamo
              </Link>
              <Link to="/fonti" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Fonti
              </Link>
              <Link to="/link" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Link
              </Link>
              <Link to="/suggerisci" className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Scrivici
              </Link>
            </nav>
          </div>

          <div className="space-y-4">
            <h4 className="font-display font-semibold">Contatti e informazioni</h4>
            <p className="text-sm text-muted-foreground">
              Consulta le fonti e le risorse collegate al progetto.
            </p>
            <Link to="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Privacy e cookie
            </Link>
          </div>
        </div>

        <section aria-label="Partner e collaboratori" className="mt-10 border-t border-border pt-8">
          <h2 className="text-center text-sm font-semibold text-muted-foreground">
            Partner e collaboratori
          </h2>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
            {collaborators.map(collaborator => (
              <div
                key={collaborator.src}
                className="flex h-20 w-28 items-center justify-center rounded-lg border border-border bg-white p-3"
              >
                <img
                  src={collaborator.src}
                  alt={collaborator.alt}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 pt-6 border-t border-border text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} e-Trentin. Tutti i diritti riservati.</p>
          <p className="mt-2">
            <Link to="/" className="underline hover:text-foreground">Torna alla Home</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
