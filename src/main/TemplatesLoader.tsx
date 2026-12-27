import React, { useState } from 'react';
import { hydrateTemplate, parseTemplateFile } from '../functions/templates';
import type { BoardItem, ComponentDefinition, TemplateFile } from '../types';

export type TemplatesLoaderProps = {
  components: ComponentDefinition[];
  onLoad: (items: BoardItem[], template: TemplateFile) => void;
};

const TemplatesLoader = ({ components, onLoad }: TemplatesLoaderProps) => {
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const [file] = input.files ?? [];
    if (!file) return;

    try {
      const template = parseTemplateFile(await file.text());
      const items = hydrateTemplate(template, components);
      onLoad(items, template);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      input.value = '';
    }
  };

  return (
    <label className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
      Load template
      <input
        type="file"
        accept=".json,application/json"
        className="sr-only"
        onChange={handleChange}
      />
      {error && (
        <span className="ml-3 text-sm font-normal text-red-700" role="alert">
          {error}
        </span>
      )}
    </label>
  );
};

export default TemplatesLoader;
