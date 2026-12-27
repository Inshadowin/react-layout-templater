import React, { useMemo } from 'react';
import Table from '../dataDisplay/Table';
import type { TableColumn } from '../dataDisplay/Table';
import type { TemplateFile } from '../types';

const defaultColumns: TableColumn<TemplateFile>[] = [
  {
    title: 'Name',
    key: 'name',
    dataIndex: 'name',
  },
  {
    title: 'Components',
    key: 'items',
    render: (_value, template) => template.items.length,
  },
];

export type TemplatesViewListProps = {
  dataSource: TemplateFile[];
  columns?: TableColumn<TemplateFile>[];
  defaultColumns?: TableColumn<TemplateFile>[];
  onEditTemplate?: (template: TemplateFile) => void;
  onAddPage?: (template: TemplateFile) => void;
};

const TemplatesViewList = ({
  dataSource,
  defaultColumns: baseColumns = defaultColumns,
  columns = [],
  onEditTemplate,
  onAddPage,
}: TemplatesViewListProps) => {
  const tableColumns = useMemo(
    () => [
      ...baseColumns,
      ...columns,
      ...(onEditTemplate || onAddPage
        ? [
            {
              title: 'Actions',
              key: 'actions',
              render: (_value: unknown, template: TemplateFile) => (
                <div className="flex flex-wrap gap-2">
                  {onEditTemplate && (
                    <button
                      type="button"
                      onClick={() => onEditTemplate(template)}
                      className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Edit template
                    </button>
                  )}
                  {onAddPage && (
                    <button
                      type="button"
                      onClick={() => onAddPage(template)}
                      className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Add page
                    </button>
                  )}
                </div>
              ),
            } satisfies TableColumn<TemplateFile>,
          ]
        : []),
    ],
    [baseColumns, columns, onAddPage, onEditTemplate]
  );

  return (
    <Table
      rowKey={template => template.name}
      columns={tableColumns}
      dataSource={dataSource}
    />
  );
};

export default React.memo(TemplatesViewList);
