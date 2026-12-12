import { DictionaryEntry, GrammarCategory } from '@/types/dictionary';
import { Volume2, VolumeX, Loader2, X } from 'lucide-react';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface WordDetailProps {
  entry: DictionaryEntry;
  onClose: () => void;
}

const categoryLabels: Record<GrammarCategory, string> = {
  sostantivo: 'Sostantivo',
  verbo: 'Verbo',
  aggettivo: 'Aggettivo',
  avverbio: 'Avverbio',
  pronome: 'Pronome',
  preposizione: 'Preposizione',
  congiunzione: 'Congiunzione',
  esclamazione: 'Esclamazione',
  locuzione: 'Locuzione',
  articolo: 'Articolo',
  numerale: 'Numerale',
  interiezione: 'Interiezione',
  altro: 'Altro',
};

export function WordDetail({ entry, onClose }: WordDetailProps) {
  const { play: playAudio, status: audioStatus, available: hasAudio } = useAudioPlayer(entry.dialectWord, entry.audioUrl);

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm animate-blur-in">
      <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-background border-l border-border shadow-medium overflow-y-auto animate-slide-in-right">
        {/* Header */}
        <div className="sticky top-0 bg-background/95 backdrop-blur border-b border-border p-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-display text-3xl font-bold text-foreground">
                {entry.dialectWord}
              </h2>
              {hasAudio && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={playAudio}
                  className="rounded-full"
                  aria-label={audioStatus === 'error' ? 'Audio non disponibile' : 'Ascolta la pronuncia'}
                  title={audioStatus === 'error' ? 'Audio non disponibile' : 'Ascolta la pronuncia'}
                >
                  {audioStatus === 'loading' ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : audioStatus === 'error' ? (
                    <VolumeX className="h-5 w-5 text-destructive" />
                  ) : (
                    <Volume2 className={`h-5 w-5 ${audioStatus === 'playing' ? 'text-primary' : ''}`} />
                  )}
                </Button>
              )}
            </div>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xl text-muted-foreground">{entry.italianWord}</span>
              <Badge variant="secondary" className="font-normal">
                {categoryLabels[entry.category]}
              </Badge>
              {entry.gender && (
                <Badge variant="outline" className="font-normal">
                  {entry.gender}
                </Badge>
              )}
              {entry.number && (
                <Badge variant="outline" className="font-normal">
                  {entry.number}
                </Badge>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8">
          {/* Definition */}
          {entry.definition && (
            <section>
              <h3 className="font-display text-lg font-semibold mb-2">Definizione</h3>
              <p className="text-foreground">{entry.definition}</p>
            </section>
          )}

          {/* Examples */}
          {entry.examples && entry.examples.length > 0 && (
            <section>
              <h3 className="font-display text-lg font-semibold mb-3">Esempi d'uso</h3>
              <ul className="space-y-2">
                {entry.examples.map((example, index) => (
                  <li key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <span className="text-primary font-medium">{index + 1}.</span>
                    <span className="italic text-foreground">{example}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Image */}
          {entry.imageUrl && (
            <section>
              <h3 className="font-display text-lg font-semibold mb-3">Immagine</h3>
              <img
                src={entry.imageUrl}
                alt={entry.dialectWord}
                className="w-full rounded-xl border border-border object-cover max-h-80"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </section>
          )}

          {/* Related Words */}
          {entry.relatedWords && entry.relatedWords.length > 0 && (
            <section>
              <h3 className="font-display text-lg font-semibold mb-3">Parole correlate</h3>
              <div className="flex flex-wrap gap-2">
                {entry.relatedWords.map(word => (
                  <Badge 
                    key={word} 
                    variant="outline" 
                    className="cursor-pointer hover:bg-primary/10"
                  >
                    {word}
                  </Badge>
                ))}
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
}
