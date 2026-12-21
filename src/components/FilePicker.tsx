'use client';

import { useSyncExternalStore, type RefObject } from 'react';

const noSubscription = () => () => undefined;

/** Vor der Hydration ginge eine gewählte Datei verloren, deshalb so lange gesperrt. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

interface InputProps {
  ref: RefObject<HTMLInputElement | null>;
  onFile: (file: File) => void;
}

/** Muss dauerhaft im Dokument bleiben: Wird es bei offenem Dateidialog ersetzt, geht die Auswahl verloren. */
export function FileInput({ ref, onFile }: InputProps) {
  return (
    <input
      ref={ref}
      type="file"
      className="hidden"
      aria-label="Workout-Export"
      disabled={!useHydrated()}
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) onFile(file);
      }}
    />
  );
}

export function FileButton({ label, busy, onClick }: { label: string; busy: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={!useHydrated()}
      onClick={onClick}
      className={`min-h-12 rounded-md px-6 py-3 font-bold text-chalk ${busy ? 'bg-steel' : 'bg-ink hover:bg-plate'}`}
    >
      {label}
    </button>
  );
}
