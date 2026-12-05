import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { Card, CardContent, CardHeader, Divider, Grid, List, ListItem, ListItemText } from '@mui/material';
import type { DiffPairBlock } from '../types';
import { RichText } from './RichText';

export function DiffCards({ block }: { block: DiffPairBlock }) {
  const sides = [
    { key: 'before', data: block.before, Icon: CancelOutlinedIcon, iconColor: 'error' as const },
    { key: 'after', data: block.after, Icon: CheckCircleOutlinedIcon, iconColor: 'success' as const },
  ];

  return (
    <Grid container spacing={2}>
      {sides.map(({ key, data, Icon, iconColor }) => (
        <Grid key={key} size={{ xs: 12, md: 6 }}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardHeader
              avatar={<Icon color={iconColor} aria-hidden="true" />}
              title={data.label}
              slotProps={{ title: { variant: 'subtitle1' } }}
            />
            <Divider />
            <CardContent>
              <List dense disablePadding>
                {data.items.map((item, idx) => (
                  <ListItem key={idx} disableGutters>
                    <ListItemText primary={<RichText text={item} />} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
