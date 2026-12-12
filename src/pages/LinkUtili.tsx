import { ExternalLink } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { usePageMetadata } from '@/hooks/usePageMetadata';

const resources = [
  {
    name: 'ALTr',
    description: 'Archivio lessicale dei dialetti trentini.',
    url: 'https://lessicotrentino.lett.unitn.it/fmi/webd/Lemma?homeurl=https://www.unitn.it/',
    logo: '/logos/lessico-trentino.png',
  },
  {
    name: 'Alpilink',
    description: 'Progetto sulle lingue minoritarie alpine.',
    url: 'https://alpilink.it/progetto/',
    logo: '/logos/alpilink.svg',
  },
  {
    name: 'Dialet Dictionary',
    description: 'Risorsa dedicata ai dialetti.',
    url: 'https://www.instagram.com/dialet.dictionary/?hl=it',
    logo: '/logos/dialet-dictionary.png',
  },
  {
    name: 'Museo degli Usi e Costumi della Gente Trentina',
    description: 'Museo etnografico di San Michele all’Adige.',
    url: 'https://www.museosanmichele.it',
    logo: '/logos/museo-san-michele.png',
  },
];

export default function LinkUtili() {
  usePageMetadata(
    'Link | e-Trentin',
    'Risorse online collegate al progetto e-Trentin e al dialetto trentino.',
    '/link'
  );

  return (
    <Layout>
      <section className="container max-w-5xl py-12 md:py-16">
        <header className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold md:text-5xl">Link</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Risorse e progetti collegati al dizionario.
          </p>
        </header>

        <ul className="grid gap-4 sm:grid-cols-2">
          {resources.map((resource) => (
            <li key={resource.name}>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col items-center gap-4 rounded-xl border border-border p-6 text-center transition-colors hover:bg-muted/50"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background">
                  <img
                    src={resource.logo}
                    alt=""
                    width="32"
                    height="32"
                    className="h-8 w-8 object-contain"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{resource.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {resource.description}
                  </span>
                </span>
                <ExternalLink className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Layout>
  );
}
