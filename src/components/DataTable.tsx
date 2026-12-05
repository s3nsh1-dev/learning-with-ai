import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { TableBlock } from '../types';
import { RichText } from './RichText';

export function DataTable({ table }: { table: TableBlock }) {
  return (
    <TableContainer component={Paper} variant="outlined" role="region" aria-labelledby={table.id} tabIndex={0}>
      <Table size="small">
        <Typography id={table.id} component="caption" variant="subtitle2" align="left">
          <RichText text={table.caption} />
        </Typography>
        <TableHead>
          <TableRow>
            {table.headers.map((header) => (
              <TableCell key={header} scope="col">
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {table.rows.map((row, idx) => (
            <TableRow key={idx} hover>
              <TableCell component="th" scope="row">
                <RichText text={row.rowHeader} />
              </TableCell>
              {row.cells.map((cell, cIdx) => (
                <TableCell key={cIdx}>
                  <RichText text={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
