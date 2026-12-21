import type { ImportError } from '@/import/errors';
import { IssueList } from './IssueList';

function describe({ code, detail }: ImportError): { title: string; help: string } {
  switch (code) {
    case 'too-large':
      return { title: 'Die Datei ist größer als 50 MB', help: 'Ein Workout-Export ist normalerweise viel kleiner. Prüfe, ob du die richtige Datei gewählt hast.' };
    case 'missing-column':
      return { title: `In der Datei fehlt die Spalte „${detail}“`, help: 'Exportiere deine Workouts in Hevy noch einmal und lade die Datei unverändert.' };
    case 'no-workouts':
      return { title: 'Die Datei enthält keine lesbaren Trainings', help: 'Unterstützt werden Hevy-Exporte auf Deutsch und Englisch. Exportiere deine Workouts noch einmal, zum Beispiel über die Hevy-Website.' };
    case 'unsupported':
      return { title: 'Das ist kein unterstützter Workout-Export', help: 'Gebraucht wird die CSV-Datei mit deinen Workouts aus Hevy, nicht die Körpermaße und kein Bild.' };
    case 'unreadable':
      return { title: 'Die Datei lässt sich nicht öffnen', help: 'Speichere sie lokal auf deinem Gerät und wähle sie noch einmal aus.' };
  }
}

export function ImportErrorMessage({ error }: { error: ImportError }) {
  const { title, help } = describe(error);
  return (
    <>
      <div role="alert" className="mt-6 max-w-2xl border-l-4 border-record bg-chalk px-5 py-4">
        <p className="font-bold">{title}</p>
        <p className="mt-1 text-steel">{help}</p>
      </div>
      {error.issues.length > 0 && <IssueList issues={error.issues} />}
    </>
  );
}
