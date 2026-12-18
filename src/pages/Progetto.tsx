import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  Headphones,
  Info,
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
  ['es', 'esclamazione'],
  ['escl', 'esclamazione'],
  ['int', 'interiezione'],
  ['loc', 'locuzione'],
  ['np', 'nome proprio'],
  ['num', 'numerale'],
  ['prep', 'preposizione'],
  ['sf', 'sostantivo femminile'],
  ['sfpl', 'sostantivo femminile plurale'],
  ['sm', 'sostantivo maschile'],
  ['smpl', 'sostantivo maschile plurale'],
  ['vb', 'verbo'],
];

const searchTips = [
  {
    icon: ArrowLeftRight,
    title: 'Cerca in entrambe le direzioni',
    description: 'Scrivi una parola in dialetto o in italiano. Puoi cambiare la direzione dai filtri.',
  },
  {
    icon: Search,
    title: 'Filtra per iniziale',
    description: 'Scegli una lettera per vedere i lemmi dialettali che iniziano con quella lettera.',
  },
  {
    icon: Headphones,
    title: 'Non servono gli accenti',
    description: 'Prova a scrivere la parola senza accento: apostrofi tipografici e semplici sono riconosciuti.',
  },
];

export default function Progetto() {
  usePageMetadata(
    'Il progetto | e-Trentin',
    'Scopri il progetto, i criteri di ricerca e le abbreviazioni del dizionario e-Trentin.',
    '/progetto'
  );

  return (
    <Layout>
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary/10 via-background to-secondary/20">
        <div className="container relative py-16 md:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-4 py-2 text-sm font-medium text-primary shadow-sm">
              <Sparkles className="h-4 w-4" />
              Una lingua, una comunità
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground md:text-6xl">
              Il progetto <span className="text-primary">e-Trentin</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              Un dizionario digitale per scoprire, consultare e mantenere viva la lingua del territorio trentino.
            </p>
            <Link to="/#ricerca" className="mt-8 inline-flex">
              <Button size="lg" className="gap-2 rounded-xl px-6">
                <Search className="h-4 w-4" />
                Cerca una parola
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="container py-12 md:py-16">
        <article className="mx-auto grid max-w-6xl gap-8 rounded-3xl border border-border bg-card p-6 shadow-sm md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center md:p-10">
          <div>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <BookOpen className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold md:text-3xl">Un archivio aperto e consultabile</h2>
          </div>
          <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              e-Trentin rende accessibile online il lessico del dialetto di Trento con uno strumento
              semplice, pensato per studenti, ricercatori e curiosi.
            </p>
            <p>
              La ricerca collega dialetto e italiano, offre filtri grammaticali e permette di
              esplorare i lemmi per iniziale. Il progetto valorizza le parole e le voci di chi
              custodisce questa lingua, contribuendo alla sua diffusione e trasmissione.
            </p>
          </div>
        </article>
      </section>

      <section className="container pb-12 md:pb-16">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm md:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Search className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Guida rapida</p>
                <h2 className="mt-1 font-display text-2xl font-semibold">Come cercare</h2>
              </div>
            </div>
            <ul className="mt-7 space-y-6">
              {searchTips.map(({ icon: Icon, title, description }, index) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium">{index + 1}. {title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm md:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <Info className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Legenda</p>
                <h2 className="mt-1 font-display text-2xl font-semibold">Abbreviazioni</h2>
              </div>
            </div>
            <dl className="mt-7 grid gap-2 sm:grid-cols-2">
              {abbreviations.map(([short, full]) => (
                <div
                  key={short}
                  className="flex min-h-14 items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-3 py-2"
                >
                  <dt className="min-w-14 rounded-lg bg-background px-2 py-1 text-center font-mono text-sm font-semibold text-primary shadow-sm">
                    {short}
                  </dt>
                  <dd className="text-sm leading-snug text-muted-foreground">{full}</dd>
                </div>
              ))}
            </dl>
          </article>
        </div>
      </section>

      <section className="container pb-12 md:pb-16">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-primary/20 bg-primary/5 p-6 md:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold">Contribuisci al dizionario</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Conosci una parola o vuoi proporre una correzione? Invia un suggerimento: aiuterai a far crescere la raccolta.
            </p>
            <Link to="/suggerisci" className="mt-5 inline-flex">
              <Button className="gap-2 rounded-xl">
                <Check className="h-4 w-4" />
                Suggerisci una parola
              </Button>
            </Link>
          </article>

          <article className="rounded-3xl border border-orange-500/20 bg-orange-50 p-6 dark:bg-orange-950/20 md:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white">
              <Settings className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold">Area amministrativa</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Gli amministratori possono gestire le voci del dizionario e revisionare i contributi ricevuti.
            </p>
            <Link to="/admin" className="mt-5 inline-flex">
              <Button className="gap-2 rounded-xl bg-orange-500 text-white hover:bg-orange-600">
                <Settings className="h-4 w-4" />
                Vai all’area admin
              </Button>
            </Link>
          </article>
        </div>
      </section>

      <section className="container pb-16">
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/fonti"><Button variant="outline" className="rounded-xl">Consulta le fonti</Button></Link>
          <Link to="/link"><Button variant="outline" className="rounded-xl">Link utili</Button></Link>
        </div>
      </section>
    </Layout>
  );
}
