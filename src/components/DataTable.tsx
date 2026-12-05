import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import type { TableBlock } from '../types';
import { RichText } from './RichText';

export function DataTable({ table }: { table: TableBlock }) {
  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      role="region"
      aria-labelledby={table.id}
      tabIndex={0}
      sx={{ maxWidth: '100%', overflowX: 'auto', borderRadius: 2 }}
    >
      <Table
        stickyHeader
        size="small"
        sx={{
          minWidth: 560,
          '& caption': {
            captionSide: 'top',
            textAlign: 'left',
            px: 2,
            py: 1.25,
            fontSize: '0.84rem',
            fontWeight: 700,
            color: 'text.secondary',
            borderBottom: 1,
            borderColor: 'divider',
          },
        }}
      >
        <caption id={table.id}>{table.caption}</caption>
        <TableHead>
          <TableRow>
            {table.headers.map((header, idx) => (
              <TableCell key={idx} component="th" scope="col" sx={{ py: 1.25, px: 2, fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                <RichText text={header} />
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {table.rows.map((row, rowIdx) => (
            <TableRow key={rowIdx} sx={{ '&:last-child td, &:last-child th': { borderBottom: 0 }, '&:hover': { bgcolor: 'action.hover' } }}>
              <TableCell component="th" scope="row" sx={{ py: 1.4, px: 2, fontWeight: 600, verticalAlign: 'top' }}>
                <RichText text={row.rowHeader} />
              </TableCell>
              {row.cells.map((cell, cellIdx) => (
                <TableCell key={cellIdx} sx={{ py: 1.4, px: 2, verticalAlign: 'top' }}>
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
