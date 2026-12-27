import React, { useState } from 'react';
import { downloadJsonFile, parseBookFile } from '../functions/templates';
import type { BookFile } from '../types';

export type BookSaverProps = {
  book: BookFile;
  onLoad: (book: BookFile) => void;
};

const BookSaver = ({ book, onLoad }: BookSaverProps) => {
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const [file] = input.files ?? [];
    if (!file) return;

    try {
      onLoad(parseBookFile(await file.text()));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      input.value = '';
    }
  };

  const save = () => {
    try {
      downloadJsonFile(book, `${book.name || 'book'}.rlb.json`);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={save}
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Save book
      </button>
      <label className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
        Load book
        <input
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={handleChange}
        />
      </label>
      {error && (
        <p className="w-full text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default BookSaver;
