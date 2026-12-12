import { Layout } from '@/components/layout/Layout';
import { usePageMetadata } from '@/hooks/usePageMetadata';

const writtenSources = [
  {
    author: 'ALTr',
    citation: 'Archivio lessicale dei dialetti trentini',
    url: 'https://lessicotrentino.lett.unitn.it/fmi/webd/Lemma?homeurl=https://www.unitn.it/',
  },
  {
    author: 'Aneggi, Aldo',
    citation: 'Dizionario cembrano, S. Michele all’Adige, MUCGT, 1984',
    url: 'https://www.diaolin.com/wordpress/?page_id=131',
  },
  {
    author: 'Bassi, Corrado',
    citation:
      'Il vernacolo. Dizionario del dialetto di Vattaro, Trento, Provincia autonoma di Trento, 2005',
    url: 'https://www.cultura.trentino.it/Pubblicazioni/Il-vernacolo.-Dizionario-del-dialetto-di-Vattaro',
  },
  {
    author: 'Bertoluzza, Aldo',
    citation: 'Dizionario dell’antico dialetto trentino, Trento, l’Adige, 1997',
  },
  {
    author: 'Fox, Elio',
    citation:
      'Vocabolario della parlata dialettale contemporanea della città di Trento e conservazione dell’antico dialetto, Trento, Temi, 2015',
  },
];

export default function Fonti() {
  usePageMetadata(
    'Fonti | e-Trentin',
    'Fonti bibliografiche del dizionario del dialetto di Trento e voci raccolte da informatori locali.',
    '/fonti'
  );

  return (
    <Layout>
      <article className="container max-w-4xl py-12 md:py-16">
        <header className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold md:text-5xl">Fonti</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Riferimenti bibliografici e contributi alla raccolta lessicale.
          </p>
        </header>

        <ol className="space-y-5">
          {writtenSources.map((source) => (
            <li key={source.author} className="rounded-xl border border-border p-5">
              <p className="font-semibold">{source.author}</p>
              <p className="mt-1 text-muted-foreground">{source.citation}</p>
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block break-all text-sm text-primary hover:underline"
                >
                  {source.url}
                </a>
              )}
            </li>
          ))}
        </ol>

        <p className="mt-8 leading-relaxed text-muted-foreground">
          Si aggiungono alle fonti scritte citate numerose voci raccolte negli anni 2012-2026 da
          informatori locali, parlanti nativi del dialetto di Trento.
        </p>
      </article>
    </Layout>
  );
}
