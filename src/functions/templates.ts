import type {
  ComponentDefinition,
  BoardItem,
  BookFile,
  BookPage,
  SavedBoardItem,
  TemplateFile,
} from "../types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const assertJsonValue = (
  value: unknown,
  path = "$",
  ancestors = new Set<object>(),
): void => {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean" ||
    (typeof value === "number" && Number.isFinite(value))
  ) {
    return;
  }

  if (typeof value !== "object") {
    throw new Error(`${path} contains a value that cannot be saved as JSON.`);
  }
  if (ancestors.has(value)) {
    throw new Error(`${path} contains a circular reference.`);
  }

  const prototype = Object.getPrototypeOf(value);
  if (
    !Array.isArray(value) &&
    prototype !== Object.prototype &&
    prototype !== null
  ) {
    throw new Error(`${path} contains a value that cannot be saved as JSON.`);
  }

  ancestors.add(value);
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      assertJsonValue(item, `${path}[${index}]`, ancestors),
    );
  } else {
    Object.entries(value).forEach(([key, item]) =>
      assertJsonValue(item, `${path}.${key}`, ancestors),
    );
  }
  ancestors.delete(value);
};

const isSavedBoardItem = (value: unknown): value is SavedBoardItem =>
  isRecord(value) &&
  typeof value.i === "string" &&
  typeof value.x === "number" &&
  Number.isFinite(value.x) &&
  value.x >= 0 &&
  typeof value.y === "number" &&
  Number.isFinite(value.y) &&
  value.y >= 0 &&
  typeof value.w === "number" &&
  Number.isFinite(value.w) &&
  value.w > 0 &&
  typeof value.h === "number" &&
  Number.isFinite(value.h) &&
  value.h > 0 &&
  typeof value.componentAlias === "string";

export const serializeTemplate = (
  name: string,
  items: readonly BoardItem[],
): TemplateFile => ({
  format: "react-layout-templater/template",
  version: 1,
  name,
  items: items.map(({ Component, componentAlias, ...item }) => {
    if (!componentAlias) {
      throw new Error(`Layout item "${item.i}" has no component alias.`);
    }

    const savedItem = { ...item, componentAlias };
    assertJsonValue(savedItem, `item "${item.i}"`);
    return savedItem;
  }),
});

export const isTemplateFile = (value: unknown): value is TemplateFile =>
  isRecord(value) &&
  value.format === "react-layout-templater/template" &&
  value.version === 1 &&
  typeof value.name === "string" &&
  Array.isArray(value.items) &&
  value.items.every(isSavedBoardItem);

export const parseTemplateFile = (content: string): TemplateFile => {
  const parsed: unknown = JSON.parse(content);
  if (!isTemplateFile(parsed)) {
    throw new Error("The selected file is not a supported template file.");
  }
  return parsed;
};

export const hydrateTemplate = (
  template: TemplateFile,
  components: readonly ComponentDefinition[],
): BoardItem[] =>
  template.items.map(item => {
    const definition = components.find(
      component => (component.alias ?? component.id) === item.componentAlias,
    );
    if (!definition) {
      throw new Error(
        `No component is registered for alias "${item.componentAlias}".`,
      );
    }
    return { ...item, Component: definition.Component };
  });

export const createBookFile = (name: string, pages: BookPage[]): BookFile => ({
  format: "react-layout-templater/book",
  version: 1,
  name,
  pages,
});

export const isBookFile = (value: unknown): value is BookFile =>
  isRecord(value) &&
  value.format === "react-layout-templater/book" &&
  value.version === 1 &&
  typeof value.name === "string" &&
  Array.isArray(value.pages) &&
  value.pages.every(
    (page: unknown): page is BookPage =>
      isRecord(page) &&
      typeof page.id === "string" &&
      typeof page.name === "string" &&
      isTemplateFile(page.template),
  );

export const parseBookFile = (content: string): BookFile => {
  const parsed: unknown = JSON.parse(content);
  if (!isBookFile(parsed)) {
    throw new Error("The selected file is not a supported book file.");
  }
  return parsed;
};

export const downloadJsonFile = (value: unknown, filename: string): void => {
  assertJsonValue(value);
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
