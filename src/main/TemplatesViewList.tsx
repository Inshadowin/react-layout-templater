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
};

const TemplatesViewList = ({
  dataSource,
  defaultColumns: baseColumns = defaultColumns,
  columns = [],
}: TemplatesViewListProps) => {
  const tableColumns = useMemo(
    () => [...baseColumns, ...columns],
    [baseColumns, columns]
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
