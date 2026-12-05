import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import {
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { Fragment } from 'react';
import type { DiffPairBlock } from '../types';
import { RichText } from './RichText';

export function DiffCards({ block }: { block: DiffPairBlock }) {
  const sides = [
    {
      key: 'before',
      data: block.before,
      HeaderIcon: CancelOutlinedIcon,
      ItemIcon: CloseOutlinedIcon,
      iconColor: 'error' as const,
    },
    {
      key: 'after',
      data: block.after,
      HeaderIcon: CheckCircleOutlinedIcon,
      ItemIcon: CheckOutlinedIcon,
      iconColor: 'success' as const,
    },
  ];

  return (
    <Grid container spacing={2}>
      {sides.map(({ key, data, HeaderIcon, ItemIcon, iconColor }) => (
        <Grid key={key} size={{ xs: 12, md: 6 }}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardHeader
              avatar={<HeaderIcon color={iconColor} aria-hidden="true" />}
              title={data.label}
              slotProps={{ title: { variant: 'subtitle1' } }}
            />
            <Divider />
            <CardContent>
              <List dense disablePadding>
                {data.items.map((item, idx) => (
                  <Fragment key={idx}>
                    {idx > 0 && <Divider component="li" />}
                    <ListItem disableGutters alignItems="flex-start">
                      <ListItemIcon>
                        <ItemIcon color={iconColor} fontSize="small" aria-hidden="true" />
                      </ListItemIcon>
                      <ListItemText primary={<RichText text={item} />} />
                    </ListItem>
                  </Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
