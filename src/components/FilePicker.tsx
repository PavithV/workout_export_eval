'use client';

import { useSyncExternalStore } from 'react';

const noSubscription = () => () => undefined;

interface Props {
  label: string;
  busy: boolean;
  onFile: (file: File) => void;
}

export function FilePicker({ label, busy, onFile }: Props) {
  // Vor der Hydration ginge eine gewählte Datei verloren, deshalb so lange gesperrt.
  const ready = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  return (
    <label
      className={`inline-flex min-h-12 items-center rounded-md px-6 py-3 font-bold text-chalk has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${busy ? 'cursor-progress bg-steel' : 'cursor-pointer bg-ink hover:bg-plate'}`}
    >
      {label}
      <input
        type="file"
        className="sr-only"
        disabled={busy || !ready}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </label>
  );
}
