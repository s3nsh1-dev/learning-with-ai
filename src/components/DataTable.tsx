import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { TableBlock } from '@/types';
import { RichText } from './RichText';

export function DataTable({ table }: { table: TableBlock }) {
  return (
    <Card className="gap-0 py-0" role="region" aria-labelledby={table.id} tabIndex={0}>
      <CardHeader className="border-b bg-muted/40 py-2.5">
        <CardTitle id={table.id} className="text-xs font-semibold tracking-wide text-muted-foreground">
          <RichText text={table.caption} />
        </CardTitle>
      </CardHeader>
      <Table>
        <TableHeader className="bg-muted/25">
          <TableRow>
            {table.headers.map((header) => (
              <TableHead key={header} scope="col" className="px-4 font-semibold">
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.rows.map((row, idx) => (
            <TableRow key={idx}>
              <TableHead scope="row" className="h-auto px-4 py-2.5 font-medium whitespace-normal">
                <RichText text={row.rowHeader} />
              </TableHead>
              {row.cells.map((cell, cIdx) => (
                <TableCell key={cIdx} className="px-4 py-2.5 whitespace-normal">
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
