import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import {
  BookOpen,
  Info,
  ListChecks,
  Search,
  Settings,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageMetadata } from '@/hooks/usePageMetadata';

const abbreviations = [
  ['agg', 'aggettivo'],
  ['avv', 'avverbio'],
  ['cong', 'congiunzione'],
  ['es', 'esempio'],
  ['escl', 'esclamazione'],
  ['int', 'interiezione'],
  ['loc', 'locuzione'],
  ['np', 'nome proprio'],
  ['num', 'numero'],
  ['prep', 'preposizione'],
  ['sf', 'sostantivo femminile'],
  ['sfpl', 'sostantivo femminile plurale'],
  ['sm', 'sostantivo maschile'],
  ['smpl', 'sostantivo maschile plurale'],
  ['vb', 'verbo'],
];

export default function Progetto() {
  usePageMetadata(
    'Il progetto | e-Trentin',
    'Scopri il progetto, i criteri di ricerca e le abbreviazioni del dizionario e-Trentin.',
    '/progetto'
  );

  return (
    <Layout>
      <section className="bg-gradient-to-b from-muted/50 to-background py-16 md:py-24">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-6">Il Progetto</h1>
            <p className="text-lg text-muted-foreground">
              Struttura, obiettivi e strumenti del Dizionario del dialetto di Trento.
            </p>
          </div>
        </div>
      </section>

      {/* Presentazione full-width */}
      <section className="container py-12">
        <article className="card-elevated rounded-2xl border border-border p-8 md:p-10 animate-fade-in">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BookOpen className="h-7 w-7" />
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold">Presentazione</h2>
          </div>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            Il progetto <strong>e-Trentin</strong> rende consultabile online il dizionario del
            dialetto di Trento con un'interfaccia semplice e accessibile. Pensato per studenti,
            ricercatori e curiosi desiderosi di conoscere il dialetto di Trento, permette di
            esplorare il lessico locale in modo bidirezionale
            (dialetto ↔ italiano), con filtri grammaticali, ricerca per lettera e una raccolta
            sempre crescente di lemmi. L'obiettivo è preservare e diffondere la ricchezza
            linguistica del territorio trentino, valorizzandone la storia culturale.
          </p>
        </article>
      </section>

      <section className="container pb-8">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="card-elevated rounded-2xl border border-border p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-4">
                <Search className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-semibold mb-2">Indicazioni per la ricerca</h2>
              <p className="text-sm text-muted-foreground">
                La ricerca supporta modalità bidirezionale (dialetto/italiano), filtri grammaticali e
                consultazione per lettera. Gli accenti non sono necessari; gli apostrofi sono supportati.
              </p>
          </article>

          <article className="card-elevated rounded-2xl border border-border p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-4">
              <Info className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold mb-4">Abbreviazioni</h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {abbreviations.map(([short, full]) => (
                <div key={short} className="contents">
                  <dt className="font-medium">{short}</dt>
                  <dd className="text-muted-foreground">{full}</dd>
                </div>
              ))}
            </dl>
          </article>
        </div>
      </section>

      {/* Suggerisci CTA + Admin CTA */}
      <section className="container pb-8">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Suggerisci - primary color */}
          <article className="rounded-2xl border-2 border-primary bg-primary/5 p-6 animate-fade-in">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-4">
              <ListChecks className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold mb-2">Suggerisci una parola</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Proponi nuovi lemmi o correzioni tramite il portale dedicato ai suggerimenti.
            </p>
            <Link to="/suggerisci">
              <Button className="w-full sm:w-auto gap-2">
                <Sparkles className="h-4 w-4" />
                Apri portale suggerimenti
              </Button>
            </Link>
          </article>

          {/* Admin */}
          <article className="rounded-2xl border-2 border-orange-500 bg-orange-50 dark:bg-orange-950/20 p-6 animate-fade-in">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white mb-4">
              <Settings className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold mb-2 text-orange-950 dark:text-orange-50">Admin</h2>
            <p className="text-sm text-orange-900 dark:text-orange-200 mb-4">
              Sezione amministrativa per la gestione dei contenuti del dizionario e la revisione
              dei contributi ricevuti.
            </p>
            <Link to="/admin">
              <Button className="w-full sm:w-auto gap-2 bg-orange-500 hover:bg-orange-600 text-white">
                <Settings className="h-4 w-4" />
                Accedi all'area admin
              </Button>
            </Link>
          </article>
        </div>
      </section>


      <section className="container pb-12">
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/fonti"><Button variant="outline">Consulta le fonti</Button></Link>
          <Link to="/link"><Button variant="outline">Link utili</Button></Link>
        </div>
      </section>
    </Layout>
  );
}
