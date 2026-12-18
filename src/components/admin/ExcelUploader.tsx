import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import type { Gender, GrammarCategory, Number } from '@/types/dictionary';
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertCircle,
  Download,
  Loader2,
  FolderOpen,
  X
} from 'lucide-react';

// Formato standard interno
interface ExcelRow {
  parola_dialettale: string;
  parola_italiana: string;
  categoria: string;
  definizione?: string;
  esempi?: string;
  note?: string;
  plurale?: string;
  femminile?: string;
}

// Formato sorgente AA/BB (Lessico Trentino)
interface SourceRow {
  Num?: number | string;
  Tipo?: string;
  Voce?: string;
  Cat?: string;
  Italiano?: string;
  Et_Audio?: string;
}

interface ImportEntry {
  dialect_word: string;
  italian_word: string;
  category: GrammarCategory;
  gender: Gender | null;
  number: Number | null;
  source_category: string | null;
  definition: string | null;
  examples: string[];
  notes: string | null;
  plural: string | null;
  feminine: string | null;
}

const CATEGORY_MAP: Record<string, GrammarCategory> = {
  sostantivo: 'sostantivo', sost: 'sostantivo', nome: 'sostantivo', s: 'sostantivo',
  sm: 'sostantivo', ṡm: 'sostantivo', sf: 'sostantivo', np: 'sostantivo', sb: 'sostantivo',
  smpl: 'sostantivo', sfpl: 'sostantivo', sn: 'sostantivo', 'sm e agg': 'sostantivo',
  'sm/agg': 'sostantivo', 'sm e sf': 'sostantivo',
  verbo: 'verbo', v: 'verbo', vb: 'verbo', sv: 'verbo', vd: 'verbo', vo: 'verbo',
  aggettivo: 'aggettivo', agg: 'aggettivo', am: 'aggettivo', 'agg e pron': 'aggettivo',
  'agg/pron': 'aggettivo',
  avverbio: 'avverbio', avv: 'avverbio',
  preposizione: 'preposizione', prep: 'preposizione', pre: 'preposizione',
  congiunzione: 'congiunzione', cong: 'congiunzione',
  esclamazione: 'esclamazione', escl: 'esclamazione', es: 'esclamazione',
  pronome: 'pronome', pron: 'pronome',
  locuzione: 'locuzione', loc: 'locuzione', los: 'locuzione',
  art: 'articolo', articolo: 'articolo', num: 'numerale', numerale: 'numerale',
  inter: 'interiezione', int: 'interiezione',
  acc: 'altro', dim: 'altro', fig: 'altro',
};

export function ExcelUploader() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [checking, setChecking] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ success: number; errors: number; total: number } | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const validationIssues = useRef<string[]>([]);
  const { toast } = useToast();

  const parseCategory = (cat: string | undefined) => {
    const sourceCategory = cat?.normalize('NFC').trim() || null;
    const normalized = sourceCategory?.toLocaleLowerCase('it').replace(/\./g, '').replace(/\s+/g, ' ') || '';
    const gender: Gender | null = ['sm', 'ṡm', 'smpl', 'sm e agg', 'sm/agg'].includes(normalized)
      ? 'maschile'
      : ['sf', 'sfpl'].includes(normalized)
        ? 'femminile'
        : normalized === 'sn' ? 'neutro' : null;
    const number: Number | null = ['smpl', 'sfpl'].includes(normalized) ? 'plurale' : null;

    return {
      category: sourceCategory ? CATEGORY_MAP[normalized] ?? 'altro' : 'sostantivo',
      gender,
      number,
      sourceCategory,
    };
  };

  const parseExamples = (examples: string | undefined): string[] => {
    if (!examples) return [];
    // Divide per newline, punto e virgola o pipe
    return examples.split(/[\n;|]/).map(e => e.trim()).filter(Boolean);
  };

  // Normalizza una riga indipendentemente dal formato sorgente
  const normalizeRow = (row: ExcelRow | SourceRow): ExcelRow | null => {
    const raw = row as Record<string, unknown>;
    const keys = Object.keys(raw);

    // Formato semplice 2 colonne: dialetto, italiano
    if (keys.length === 2) {
      return {
        parola_dialettale: String(raw[keys[0]] ?? '').trim(),
        parola_italiana: String(raw[keys[1]] ?? '').trim(),
        categoria: 'sostantivo',
      };
    }

    // Formato sorgente AA/BB (colonne: Voce, Cat, Italiano)
    if ('Voce' in row && row.Voce) {
      return {
        parola_dialettale: String(row.Voce).trim(),
        parola_italiana: String(row.Italiano || '').trim(),
        categoria: String(row.Cat || '').trim(),
      };
    }
    // Formato standard interno
    const std = row as ExcelRow;
    if (std.parola_dialettale) return std;
    return null;
  };

  const isAaBbFormat = (keys: string[]): boolean => {
    const normalized = keys.map((k) => k.replace(/^\uFEFF/, '').trim().toLowerCase());
    return normalized.includes('voce') && normalized.includes('cat') && normalized.includes('italiano');
  };

  const isInternalFormat = (keys: string[]): boolean => {
    const normalized = keys.map((k) => k.replace(/^\uFEFF/, '').trim().toLowerCase());
    return normalized.includes('parola_dialettale') && normalized.includes('parola_italiana');
  };

  const normalizeWord = (word: string) =>
    word.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('it');

  const mergeDelimited = (current: string | null, incoming: string | null, separator: string) => {
    const splitValues = separator === '; ' ? /\s*;\s*/ : /\n/;
    const values = [current, incoming]
      .filter((value): value is string => Boolean(value?.trim()))
      .flatMap(value => value.split(splitValues))
      .map(value => value.trim())
      .filter(Boolean);
    return [...new Set(values)].join(separator) || null;
  };

  const queueFiles = useCallback((files: File[]) => {
    const supportedFiles = files.filter(file => /\.(csv|xlsx|xls)$/i.test(file.name));
    if (supportedFiles.length !== files.length) {
      toast({
        variant: 'destructive',
        title: 'Alcuni file non sono supportati',
        description: 'Puoi caricare solo file CSV, XLS o XLSX.',
      });
    }

    setSelectedFiles(current => {
      const byIdentity = new Map(
        current.map(file => [`${file.webkitRelativePath || file.name}:${file.size}:${file.lastModified}`, file])
      );
      for (const file of supportedFiles) {
        byIdentity.set(`${file.webkitRelativePath || file.name}:${file.size}:${file.lastModified}`, file);
      }
      return [...byIdentity.values()];
    });
    setResults(null);
    setErrorDetails([]);
  }, [toast]);

  const processSelectedFiles = async () => {
    if (!selectedFiles.length) return;
    setChecking(true);
    validationIssues.current = [];

    try {
      const XLSX = await import('xlsx');
      const entries = new Map<string, ImportEntry>();
      let mergedDuplicates = 0;
      const addEntry = (entry: ImportEntry) => {
        const key = `${normalizeWord(entry.dialect_word)}\u0000${entry.category}`;
        const existing = entries.get(key);
        if (!existing) {
          entries.set(key, entry);
          return;
        }
        mergedDuplicates += 1;
        existing.italian_word = mergeDelimited(existing.italian_word, entry.italian_word, '; ') ?? existing.italian_word;
        existing.notes = mergeDelimited(existing.notes, entry.notes, '\n');
        existing.definition = mergeDelimited(existing.definition, entry.definition, '\n');
        existing.examples = [...new Set([...existing.examples, ...entry.examples])];
        existing.gender ??= entry.gender;
        existing.number ??= entry.number;
        existing.source_category ??= entry.source_category;
        if (mergedDuplicates === 1) validationIssues.current.push('Voci duplicate nei file selezionati unite in un’unica voce.');
      };

      for (const file of selectedFiles) {
        const fileName = file.webkitRelativePath || file.name;
        try {
          const isCsv = file.name.toLowerCase().endsWith('.csv');
          const text = isCsv ? (await file.text()).replace(/^\uFEFF/, '') : '';
          const rawFirstLine = text.split(/\r?\n/, 1)[0] ?? '';
          const firstLine = rawFirstLine.startsWith('"') && rawFirstLine.endsWith('"')
            ? rawFirstLine.slice(1, -1).replaceAll('""', '"')
            : rawFirstLine;
          const isTrentinoCsv = isCsv && firstLine.split(';')[1]?.trim().toLocaleLowerCase('it') === 'sigla';

          if (isTrentinoCsv) {
            const originalLines = text.split(/\r?\n/);
            const isWrapped = rawFirstLine.startsWith('"');
            const csvText = isWrapped
              ? originalLines.map(line =>
                line.startsWith('"') && line.endsWith('"') ? line.slice(1, -1).replaceAll('""', '"') : line
              ).join('\n')
              : text;
            const workbook = XLSX.read(csvText, { type: 'string', FS: ';' });
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            if (!worksheet) throw new Error('Il file CSV non contiene righe leggibili.');
            const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
              header: 1,
              defval: '',
              raw: false,
              blankrows: false,
            });
            const header = (rows[0] ?? []).map(value => String(value ?? '').trim().replace(/^\uFEFF/, ''));
            if (!/^[a-z]$/i.test(header[0] ?? '') || header[1]?.toLocaleLowerCase('it') !== 'sigla') {
              throw new Error('Intestazione non riconosciuta per il formato Lessico Trentino.');
            }

            rows.slice(1).forEach((row, index) => {
              const cells = row.map(value => String(value ?? '').trim());
              const dialectWord = cells[0] ?? '';
              const rawCategory = cells[1] ?? '';
              const numberIndex = cells.findIndex((value, cellIndex) => cellIndex >= 3 && /^\d+$/.test(value));
              const meaningEnd = numberIndex >= 3 ? numberIndex : Math.min(cells.length, 3);
              const italianWord = cells.slice(2, meaningEnd).filter(Boolean).join('; ').trim();
              const notes = cells.slice(numberIndex >= 3 ? numberIndex + 1 : 4).filter(Boolean).join('; ').trim();
              const sourceRow = index + 2;
              if (!dialectWord || !rawCategory || !italianWord) {
                validationIssues.current.push(`${fileName}, riga ${sourceRow}: parola, categoria o significato mancante.`);
                return;
              }

              const grammar = parseCategory(rawCategory);
              const normalizedCategory = rawCategory.normalize('NFC').trim().toLocaleLowerCase('it')
                .replace(/\./g, '').replace(/\s+/g, ' ');
              if (!CATEGORY_MAP[normalizedCategory]) {
                validationIssues.current.push(`${fileName}, riga ${sourceRow}: categoria "${rawCategory}" non riconosciuta; verrà classificata come "altro".`);
              }
              addEntry({
                dialect_word: dialectWord.normalize('NFC').replace(/\s+/g, ' ').trim(),
                italian_word: italianWord.normalize('NFC').trim(),
                category: grammar.category,
                gender: grammar.gender,
                number: grammar.number,
                source_category: grammar.sourceCategory,
                definition: null,
                examples: [],
                notes: notes || null,
                plural: null,
                feminine: null,
              });
            });
            continue;
          }

          const workbook = isCsv
            ? XLSX.read(text, { type: 'string' })
            : XLSX.read(await file.arrayBuffer());
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          if (!worksheet) throw new Error('Il file non contiene un foglio leggibile.');
          const data = XLSX.utils.sheet_to_json<ExcelRow | SourceRow>(worksheet).map(row => {
            const cleaned: Record<string, unknown> = {};
            for (const [key, value] of Object.entries(row as Record<string, unknown>)) {
              cleaned[key.replace(/^\uFEFF/, '')] = value;
            }
            return cleaned as ExcelRow | SourceRow;
          });
          const firstRowKeys = Object.keys((data[0] ?? {}) as Record<string, unknown>);
          if (!data.length || (!isAaBbFormat(firstRowKeys) && !isInternalFormat(firstRowKeys) && firstRowKeys.length !== 2)) {
            throw new Error('Formato non supportato.');
          }

          data.forEach((row, index) => {
            const normalized = normalizeRow(row);
            const sourceRow = index + 2;
            if (!normalized?.parola_dialettale?.trim() || !normalized.parola_italiana?.trim()) {
              validationIssues.current.push(`${fileName}, riga ${sourceRow}: parola dialettale o italiana mancante.`);
              return;
            }
            const grammar = parseCategory(normalized.categoria);
            addEntry({
              dialect_word: normalized.parola_dialettale.trim().normalize('NFC'),
              italian_word: normalized.parola_italiana.trim().normalize('NFC'),
              category: grammar.category,
              gender: grammar.gender,
              number: grammar.number,
              source_category: grammar.sourceCategory,
              definition: normalized.definizione?.trim() || null,
              examples: parseExamples(normalized.esempi),
              notes: normalized.note?.trim() || null,
              plural: normalized.plurale?.trim() || null,
              feminine: normalized.femminile?.trim() || null,
            });
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Errore di lettura non specificato.';
          validationIssues.current.push(`${fileName}: ${message}`);
        }
      }

      if (mergedDuplicates > 0) {
        validationIssues.current.push(`${mergedDuplicates} righe duplicate accorpate.`);
      }
      if (entries.size === 0) {
        setErrorDetails(validationIssues.current);
        setResults({ success: 0, errors: validationIssues.current.length, total: 0 });
        toast({ variant: 'destructive', title: 'Nessuna voce importabile', description: 'Controlla i file e le righe segnalate.' });
        return;
      }

      const existingKeys = new Set<string>();
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await supabase
          .from('dictionary_entries')
          .select('dialect_word,category')
          .order('id')
          .range(offset, offset + 999);
        if (error) throw new Error(`Lettura del dizionario fallita: ${error.message}`);
        for (const row of data ?? []) {
          existingKeys.add(`${normalizeWord(row.dialect_word)}\u0000${row.category}`);
        }
        if ((data ?? []).length < 1000) break;
      }

      const newEntries = [...entries.values()].filter(entry => {
        const key = `${normalizeWord(entry.dialect_word)}\u0000${entry.category}`;
        if (!existingKeys.has(key)) return true;
        validationIssues.current.push(`"${entry.dialect_word}" (${entry.category}) è già presente nel dizionario ed è stata saltata.`);
        return false;
      });
      if (!newEntries.length) {
        setErrorDetails(validationIssues.current);
        setResults({ success: 0, errors: validationIssues.current.length, total: entries.size });
        toast({ title: 'Nessuna nuova voce', description: 'Tutte le voci valide risultano già presenti nel dizionario.' });
        return;
      }

      const normalizedRows: ExcelRow[] = newEntries.map(entry => ({
        parola_dialettale: entry.dialect_word,
        parola_italiana: entry.italian_word,
        categoria: entry.source_category ?? entry.category,
        definizione: entry.definition ?? undefined,
        esempi: entry.examples.join('|'),
        note: entry.notes ?? undefined,
        plurale: entry.plural ?? undefined,
        femminile: entry.feminine ?? undefined,
      }));
      const worksheet = XLSX.utils.json_to_sheet(normalizedRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Dizionario');
      const combinedFile = new File(
        [XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })],
        'import-combinato.xlsx',
        { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
      );
      setChecking(false);
      await processExcelFile(combinedFile);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Errore non specificato.';
      setErrorDetails([...validationIssues.current, message]);
      toast({ variant: 'destructive', title: 'Controllo dei file fallito', description: message });
    } finally {
      setChecking(false);
    }
  };

  const processExcelFile = async (file: File) => {
    setUploading(true);
    setProgress(0);
    setResults(null);
    setErrorDetails([]);

    try {
      const XLSX = await import('xlsx');
      // I CSV vanno letti come testo UTF-8, altrimenti gli accenti vengono corrotti
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      const workbook = isCsv
        ? XLSX.read(await file.text(), { type: 'string' })
        : XLSX.read(await file.arrayBuffer());
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json<ExcelRow | SourceRow>(worksheet);
      const cleanedData = jsonData.map(row => {
        const cleaned: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(row as Record<string, unknown>)) {
          cleaned[key.replace(/^\uFEFF/, '')] = value;
        }
        return cleaned as ExcelRow | SourceRow;
      });

      const total = cleanedData.length;
      const firstRowKeys = Object.keys((cleanedData[0] ?? {}) as Record<string, unknown>);
      if (!total || (!isAaBbFormat(firstRowKeys) && !isInternalFormat(firstRowKeys) && firstRowKeys.length !== 2)) {
        toast({
          variant: 'destructive',
          title: 'Formato CSV non supportato',
          description: 'Usa il formato AA/BB con colonne Num, Tipo, Voce, Cat, Italiano, Et_Audio oppure il formato interno parola_dialettale/parola_italiana.'
        });
        return;
      }

      let success = 0;
      let errors = 0;
      const skippedRows: string[] = [...validationIssues.current];
      validationIssues.current = [];

      // Elabora in gruppi da 50 voci per non sovraccaricare il database
      const batchSize = 50;
      for (let i = 0; i < cleanedData.length; i += batchSize) {
        const batch = cleanedData.slice(i, i + batchSize);

        const entries = batch
          .map((row, index) => {
            const normalized = normalizeRow(row);
            if (!normalized || !normalized.parola_dialettale?.trim() || !normalized.parola_italiana?.trim()) {
              skippedRows.push(`Riga ${i + index + 2}: dati mancanti o formato non valido`);
              return null;
            }
            return normalized;
          })
          .filter((r): r is ExcelRow => r !== null)
          .map(row => {
            const grammar = parseCategory(row.categoria);
            return {
              dialect_word: row.parola_dialettale.trim().normalize('NFC'),
              italian_word: row.parola_italiana.trim().normalize('NFC'),
              category: grammar.category,
              gender: grammar.gender,
              number: grammar.number,
              source_category: grammar.sourceCategory,
              definition: row.definizione?.trim() || null,
              examples: parseExamples(row.esempi),
              notes: row.note?.trim() || null,
              plural: row.plurale?.trim() || null,
              feminine: row.femminile?.trim() || null,
            };
          });

        const { error } = await supabase
          .from('dictionary_entries')
          .insert(entries);

        if (error) {
          console.error('Errore nel batch di importazione:', error);
          errors += entries.length;
          if (error.message.includes('no unique or exclusion constraint matching the ON CONFLICT specification')) {
            skippedRows.push('Configurazione DB: manca un vincolo UNIQUE su dialect_word. Import eseguito in modalita inserimento puro.');
          } else {
            skippedRows.push(`Batch ${Math.floor(i / batchSize) + 1}: ${error.message}`);
          }
        } else {
          success += entries.length;
        }

        setProgress(Math.round(((i + batch.length) / total) * 100));
      }

      setErrorDetails(skippedRows);
      setResults({ success, errors: Math.max(total - success, 0), total });

      if (errors === 0) {
        toast({ title: 'Importazione completata', description: `${success} vocaboli importati con successo.` });
      } else {
        toast({ variant: 'destructive', title: 'Importazione parziale', description: `${success} importati, ${errors} errori.` });
      }
    } catch (error) {
      console.error('Errore nella lettura del file:', error);
      toast({ variant: 'destructive', title: 'Errore', description: 'Impossibile leggere il file.' });
    } finally {
      setUploading(false);
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => queueFiles(acceptedFiles), [queueFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
    },
    multiple: true,
    disabled: uploading || checking,
  });

  const downloadTemplate = async () => {
    try {
      const XLSX = await import('xlsx');
      // Template nel formato sorgente AA/BB usato dal Lessico Trentino
      const template = [
        { Num: 1, Tipo: 'lemma', Voce: 'cagnina', Cat: 'sf', Italiano: 'cagnolina', Et_Audio: 'cagnina' },
        { Num: 2, Tipo: 'lemma', Voce: 'córer', Cat: 'vb', Italiano: 'correre', Et_Audio: 'corer' },
        { Num: 3, Tipo: 'locuzione', Voce: 'bon dì', Cat: 'escl', Italiano: 'buongiorno', Et_Audio: 'bon di' },
      ];

      const ws = XLSX.utils.json_to_sheet(template);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Dizionario');
      XLSX.writeFile(wb, 'template_lessico_trentino.xlsx');
    } catch (error) {
      console.error('Errore nella creazione del template:', error);
      toast({ variant: 'destructive', title: 'Errore', description: 'Impossibile creare il template.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-elevated p-6 rounded-xl border border-border">
        <h2 className="font-display text-xl font-semibold mb-4">Importa da Excel o CSV</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Sono supportati il formato Lessico Trentino con separatore <code className="bg-muted px-1 rounded">;</code>,{' '}
          il formato sorgente AA/BB (colonne{' '}
          <code className="bg-muted px-1 rounded">Voce</code>,{' '}
          <code className="bg-muted px-1 rounded">Cat</code>,{' '}
          <code className="bg-muted px-1 rounded">Italiano</code>) e il formato interno. Puoi selezionare l’intera cartella:
          i file vengono controllati prima dell’inserimento e le voci già presenti non vengono duplicate.
        </p>

        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
            ${uploading || checking ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            {uploading || checking ? (
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
            ) : (
              <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
            )}

            {isDragActive ? (
              <p className="text-primary font-medium">Rilascia il file qui...</p>
            ) : checking ? (
              <p className="text-sm text-muted-foreground">Controllo dei file selezionati...</p>
            ) : uploading ? (
              <div className="w-full max-w-xs space-y-2">
                <p className="text-sm text-muted-foreground">Importazione in corso...</p>
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-muted-foreground">{progress}%</p>
              </div>
            ) : (
              <>
                <div>
                  <p className="text-foreground font-medium mb-1">Trascina qui uno o più file</p>
                  <p className="text-sm text-muted-foreground">
                      oppure seleziona file (.xlsx, .xls, .csv)
                  </p>
                </div>
                <Button variant="outline" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Seleziona file
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            disabled={uploading || checking}
            onClick={() => {
              folderInputRef.current?.setAttribute('webkitdirectory', '');
              folderInputRef.current?.click();
            }}
          >
            <FolderOpen className="h-4 w-4" />
            Seleziona cartella
          </Button>
          <input
            ref={folderInputRef}
            type="file"
            accept=".csv,.xls,.xlsx"
            multiple
            className="hidden"
            onChange={event => {
              queueFiles(Array.from(event.currentTarget.files ?? []));
              event.currentTarget.value = '';
            }}
          />
          {selectedFiles.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {selectedFiles.length} file selezionati
            </span>
          )}
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-4 space-y-3">
            <ul className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-border p-3 text-sm">
              {selectedFiles.map(file => {
                const fileId = `${file.webkitRelativePath || file.name}:${file.size}:${file.lastModified}`;
                return (
                  <li key={fileId} className="flex items-center justify-between gap-3">
                    <span className="truncate">{file.webkitRelativePath || file.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Rimuovi ${file.name}`}
                      disabled={uploading || checking}
                      onClick={() => setSelectedFiles(current =>
                        current.filter(item =>
                          `${item.webkitRelativePath || item.name}:${item.size}:${item.lastModified}` !== fileId
                        )
                      )}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
            <Button
              type="button"
              onClick={processSelectedFiles}
              disabled={uploading || checking}
              className="gap-2"
            >
              {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {checking ? 'Controllo e importazione...' : `Controlla e importa ${selectedFiles.length} file`}
            </Button>
          </div>
        )}

        {results && (
          <div className={`mt-4 p-4 rounded-lg ${results.errors > 0 || errorDetails.length > 0 ? 'bg-destructive/10' : 'bg-green-500/10'}`}>
            <div className="flex items-center gap-2">
              {results.errors > 0 || errorDetails.length > 0 ? (
                <AlertCircle className="h-5 w-5 text-destructive" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              )}
              <span className="font-medium">
                Risultato: {results.success}/{results.total} vocaboli importati
              </span>
            </div>
            {errorDetails.length > 0 && (
              <>
                <p className="text-sm text-muted-foreground mt-1">
                  Controlla le righe non importate e le voci già presenti.
                </p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-medium">Dettagli controlli ed errori</summary>
                  <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {errorDetails.slice(0, 30).map((detail, index) => (
                      <li key={`${index}-${detail}`}>{detail}</li>
                    ))}
                    {errorDetails.length > 30 && <li>Altri {errorDetails.length - 30} dettagli non mostrati.</li>}
                  </ul>
                </details>
              </>
            )}
          </div>
        )}
      </div>

      <div className="card-elevated p-6 rounded-xl border border-border">
        <h3 className="font-display text-lg font-semibold mb-3">Template Excel</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Scarica il template nel formato usato dal Lessico Trentino (Voce / Cat / Italiano).
        </p>
        <Button variant="outline" onClick={downloadTemplate} className="gap-2">
          <Download className="h-4 w-4" />
          Scarica Template
        </Button>
      </div>

      <div className="card-elevated p-6 rounded-xl border border-border">
        <h3 className="font-display text-lg font-semibold mb-3">Colonne supportate</h3>
        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="font-medium mb-2 text-muted-foreground uppercase text-xs tracking-wide">
              Formato sorgente (AA/BB)
            </p>
            <div className="space-y-1.5">
              {[
                ['Voce', 'Obbligatorio — parola dialettale'],
                ['Italiano', 'Obbligatorio — traduzione'],
                ['Cat', 'Obbligatorio — categoria abbreviata (sm, vb, agg…)'],
                ['Tipo', 'Opzionale — lemma / locuzione'],
                ['Et_Audio', 'Opzionale — riferimento audio'],
              ].map(([col, desc]) => (
                <div key={col} className="flex gap-2 items-start">
                  <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-xs shrink-0">{col}</code>
                  <span className="text-muted-foreground">{desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="font-medium mb-2 text-muted-foreground uppercase text-xs tracking-wide">
              Formato standard interno
            </p>
            <div className="space-y-1.5">
              {[
                ['parola_dialettale', 'Obbligatorio'],
                ['parola_italiana', 'Obbligatorio'],
                ['categoria', 'Obbligatorio (nome esteso)'],
                ['definizione', 'Opzionale'],
                ['esempi', 'Opzionale (separati da | o ;)'],
                ['note / plurale / femminile', 'Opzionale'],
              ].map(([col, desc]) => (
                <div key={col} className="flex gap-2 items-start">
                  <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-xs shrink-0">{col}</code>
                  <span className="text-muted-foreground">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
