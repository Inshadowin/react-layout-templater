import React, { useState } from 'react';
import { createUrlComponent } from '../functions/urlComponents';
import type { ComponentDefinition } from '../types';

export type UrlComponentLoaderProps = {
  onRegister: (component: ComponentDefinition) => void;
};

const UrlComponentLoader = ({ onRegister }: UrlComponentLoaderProps) => {
  const [alias, setAlias] = useState('');
  const [moduleUrl, setModuleUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const component = createUrlComponent(alias.trim(), moduleUrl.trim());
      onRegister(component);
      setAlias('');
      setModuleUrl('');
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-2 rounded-panel border border-slate-200 bg-white p-3"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
        Alias
        <input
          required
          value={alias}
          onChange={event => setAlias(event.currentTarget.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="MarketingCard"
        />
      </label>
      <label className="flex min-w-64 flex-1 flex-col gap-1 text-xs font-medium text-slate-600">
        ES module URL
        <input
          required
          type="url"
          value={moduleUrl}
          onChange={event => setModuleUrl(event.currentTarget.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="https://example.com/components/card.js"
        />
      </label>
      <button
        type="submit"
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Register component
      </button>
      <p className="w-full text-xs text-amber-800">
        Only load modules from sources you trust. URL modules execute code in
        your application.
      </p>
      {error && (
        <p className="w-full text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </form>
  );
};

export default UrlComponentLoader;
