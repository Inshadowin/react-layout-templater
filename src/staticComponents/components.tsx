import React from 'react';
import type { ComponentProps } from '../types';

const textProp = (value: unknown, fallback: string): string =>
  typeof value === 'string' ? value : fallback;

export const Blank = () => <div className="h-full min-h-8 w-full" />;

export const Heading = (props: ComponentProps) => (
  <h2 className="text-2xl font-bold text-slate-900">
    {textProp(props.text, 'Section heading')}
  </h2>
);

export const Paragraph = (props: ComponentProps) => (
  <p className="text-base leading-7 text-slate-700">
    {textProp(props.text, 'Add descriptive text to your page.')}
  </p>
);

export const Button = (props: ComponentProps) => (
  <button
    type="button"
    className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
  >
    {textProp(props.label, 'Button')}
  </button>
);

export const Card = (props: ComponentProps) => (
  <article className="h-full rounded-panel border border-slate-200 bg-white p-5 shadow-sm">
    <h3 className="mb-2 text-lg font-semibold text-slate-900">
      {textProp(props.title, 'Card title')}
    </h3>
    <p className="text-sm leading-6 text-slate-600">
      {textProp(props.text, 'Card content')}
    </p>
  </article>
);

export const Divider = () => <hr className="my-2 border-slate-200" />;

export const Spacer = () => <div className="h-full min-h-8 w-full" aria-hidden />;

export const Link = (props: ComponentProps) => (
  <a
    href={textProp(props.href, '#')}
    className="font-medium text-brand-600 underline underline-offset-4 hover:text-brand-700"
  >
    {textProp(props.label, 'Link')}
  </a>
);

export const Image = (props: ComponentProps) => {
  const src = typeof props.src === 'string' ? props.src : '';
  return src ? (
    <img
      src={src}
      alt={textProp(props.alt, '')}
      className="h-full w-full rounded-lg object-cover"
    />
  ) : (
    <div className="flex h-full min-h-24 items-center justify-center rounded-lg bg-slate-100 text-sm text-slate-500">
      Add an image URL
    </div>
  );
};

export const Input = (props: ComponentProps) => (
  <input
    type="text"
    placeholder={textProp(props.placeholder, 'Enter text')}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
  />
);

export const TextArea = (props: ComponentProps) => (
  <textarea
    placeholder={textProp(props.placeholder, 'Write something…')}
    className="h-full min-h-24 w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
  />
);

export const Spin = () => (
  <div
    aria-label="Loading"
    role="status"
    className="size-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600"
  />
);

export const Pop = (props: ComponentProps) => (
  <details className="rounded-lg border border-slate-200 bg-white p-3">
    <summary className="cursor-pointer font-medium text-slate-800">
      {textProp(props.title, 'Show details')}
    </summary>
    <p className="mt-3 text-sm text-slate-600">
      {textProp(props.text, 'Expandable content')}
    </p>
  </details>
);
