'use client';

import { useState } from 'react';

interface Props {
  caption: string;
  columns: string[];
  rows: string[][];
}

/** Dieselben Werte wie im Chart, für Screenreader und zum Nachlesen. */
export function DataTable({ caption, columns, rows }: Props) {
  // Zeilen erst beim Aufklappen: bei langen Verläufen wären es sonst zehntausende unsichtbare Knoten.
  const [open, setOpen] = useState(false);
  return (
    <details
      className="mt-2 text-sm"
      onToggle={(event) => {
        setOpen(event.currentTarget.open);
      }}
    >
      <summary className="inline-block py-2 underline decoration-rail underline-offset-4">Werte als Tabelle</summary>
      <div className="max-h-80 overflow-auto bg-chalk px-4 py-2" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="text-steel">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className="py-1 pr-4 font-normal">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(open ? rows : []).map((row, i) => (
              <tr key={i} className="border-t border-rail">
                {row.map((cell, column) => (
                  <td key={columns[column]} className="py-1 pr-4">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
