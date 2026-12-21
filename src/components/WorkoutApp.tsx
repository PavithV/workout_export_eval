'use client';

import { startTransition, useRef, useState } from 'react';
import type { ImportResult } from '@/domain/types';
import { ImportError } from '@/import/errors';
import { importFile } from '@/import/parsers';
import { Barbell } from './Barbell';
import { FileButton, FileInput } from './FilePicker';
import { ImportErrorMessage } from './ImportErrorMessage';
import { Report } from './Report';

export function WorkoutApp() {
  const [loaded, setLoaded] = useState<{ id: number; result: ImportResult } | null>(null);
  const [error, setError] = useState<ImportError | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const busy = progress !== null;
  const latestLoad = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);

  async function load(file: File) {
    // Eine neuere Auswahl gewinnt, auch wenn eine ältere Datei später fertig wird.
    const id = ++latestLoad.current;
    const isLatest = () => id === latestLoad.current;
    setError(null);
    setProgress(0);
    try {
      const result = await importFile(file, (fraction) => {
        if (isLatest()) setProgress(fraction);
      });
      if (!isLatest()) return;
      startTransition(() => {
        setLoaded({ id, result });
        setProgress(null);
      });
    } catch (cause) {
      if (!isLatest()) return;
      setError(cause instanceof ImportError ? cause : new ImportError('unreadable'));
      setProgress(null);
    }
  }

  const picker = (label: string) => (
    <FileButton label={busy ? 'Datei wird gelesen' : label} busy={busy} onClick={() => fileInput.current?.click()} />
  );

  return (
    <div
      className="min-h-dvh"
      onDragOver={(event) => {
        event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) void load(file);
      }}
    >
      <FileInput ref={fileInput} onFile={(file) => void load(file)} />
      {busy && (
        <progress className="sr-only" aria-label="Datei wird gelesen" max={1} value={progress}>
          {Math.round(progress * 100)} %
        </progress>
      )}
      {loaded ? (
        <Report key={loaded.id} result={loaded.result} picker={picker('Andere Datei laden')}>
          {error && <ImportErrorMessage error={error} />}
        </Report>
      ) : (
        <main className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-8 sm:pt-20">
          <h1 className="max-w-4xl text-[clamp(2.25rem,7vw,5rem)] leading-[1.02]">Dein Training, Satz für Satz ausgewertet</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed">
            Lade deinen Workout-Export aus Hevy. Ausgewertet wird er hier im Browser, die Datei verlässt dein Gerät nicht.
          </p>
          <div className="mt-8">{picker('Export auswählen')}</div>
          {error && <ImportErrorMessage error={error} />}
          <div className="-mx-4 mt-12 sm:-mx-8 sm:mt-16">
            <Barbell loaded={progress ?? 1} />
          </div>
          <details className="mt-12 max-w-xl">
            <summary className="py-2 font-bold">So bekommst du die Datei aus Hevy</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-6 leading-relaxed">
              <li>Öffne in Hevy dein Profil und dort die Einstellungen.</li>
              <li>Wähle den Export deiner Daten und dann deine Workouts.</li>
              <li>Speichere die CSV-Datei auf diesem Gerät und wähle sie hier aus.</li>
            </ol>
          </details>
        </main>
      )}
    </div>
  );
}
