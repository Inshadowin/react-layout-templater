import React, { useState } from 'react';
import { downloadJsonFile, serializeTemplate } from '../functions/templates';
import type { BoardItem } from '../types';

export type TemplateSaverProps = {
  name: string;
  items: BoardItem[];
};

const TemplateSaver = ({ name, items }: TemplateSaverProps) => {
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    try {
      downloadJsonFile(serializeTemplate(name, items), `${name || 'template'}.rlt.json`);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={save}
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Save template
      </button>
      {error && (
        <p className="mt-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default TemplateSaver;
