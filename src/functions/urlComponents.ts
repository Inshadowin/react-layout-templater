import { lazy, type ComponentType } from 'react';
import type { ComponentDefinition, ComponentProps } from '../types';

const isComponentModule = (
  value: unknown
): value is { default: ComponentType<ComponentProps> } => {
  if (typeof value !== 'object' || value === null || !('default' in value)) {
    return false;
  }

  const component = value.default;
  return (
    typeof component === 'function' ||
    (typeof component === 'object' && component !== null)
  );
};

export const createUrlComponent = (
  alias: string,
  moduleUrl: string
): ComponentDefinition => {
  if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(alias)) {
    throw new Error('Component aliases must start with a letter and contain only letters, numbers, "_" or "-".');
  }

  const url = new URL(moduleUrl);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('URL components must use HTTP or HTTPS.');
  }

  const Component = lazy(async () => {
    const module: unknown = await import(/* webpackIgnore: true */ url.href);
    if (!isComponentModule(module)) {
      throw new Error(`The module at "${url.href}" must have a default React component export.`);
    }
    return { default: module.default };
  });

  return { id: alias, alias, Component, preview: alias };
};
