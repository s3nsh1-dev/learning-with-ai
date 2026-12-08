import {
  Card,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/UI/UX';
import type { TableBlock } from '@/types';
import { RichText } from './RichText';

export function DataTable({ table }: { table: TableBlock }) {
  return (
    <Card className="data-table-card" role="region" aria-labelledby={table.id} tabIndex={0}>
      <CardHeader className="data-table-header">
        <CardTitle id={table.id} className="data-table-title">
          <RichText text={table.caption} />
        </CardTitle>
      </CardHeader>
      <Table>
        <TableHeader className="data-table-thead">
          <TableRow>
            {table.headers.map((header) => (
              <TableHead key={header} scope="col" className="data-table-th-col">
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.rows.map((row, idx) => (
            <TableRow key={idx}>
              <TableHead scope="row" className="data-table-th-row">
                <RichText text={row.rowHeader} />
              </TableHead>
              {row.cells.map((cell, cIdx) => (
                <TableCell key={cIdx} className="data-table-td">
                  <RichText text={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
