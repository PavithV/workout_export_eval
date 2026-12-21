import type { ImportIssue } from '@/domain/types';

export type ImportErrorCode = 'too-large' | 'unsupported' | 'missing-column' | 'no-workouts' | 'unreadable';

/** Die ganze Datei ist unbrauchbar, anders als ein ImportIssue für eine einzelne Zeile. */
export class ImportError extends Error {
  constructor(
    readonly code: ImportErrorCode,
    readonly detail = '',
    readonly issues: ImportIssue[] = [],
  ) {
    super(code);
    this.name = 'ImportError';
  }
}
