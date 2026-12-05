import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import type { DiffPairBlock } from '../types';
import { RichText } from './RichText';

export function DiffCards({ block }: { block: DiffPairBlock }) {
  const sides = [
    { key: 'before', data: block.before, tone: 'warn' as const, Icon: CancelOutlinedIcon },
    { key: 'after', data: block.after, tone: 'api' as const, Icon: CheckCircleOutlinedIcon },
  ];

  return (
    <Grid container spacing={2}>
      {sides.map(({ key, data, tone, Icon }) => (
        <Grid key={key} size={{ xs: 12, md: 6 }}>
          <Card
            sx={(theme) => {
              const pal = (theme.vars ?? theme).palette.semantic[tone];
              return { height: '100%', borderColor: pal.border, bgcolor: pal.soft };
            }}
          >
            <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.25 }}>
                <Icon
                  aria-hidden="true"
                  sx={(theme) => ({ fontSize: 18, color: (theme.vars ?? theme).palette.semantic[tone].text })}
                />
                <Typography
                  variant="subtitle2"
                  sx={(theme) => ({ fontWeight: 700, color: (theme.vars ?? theme).palette.semantic[tone].text })}
                >
                  <RichText text={data.label} />
                </Typography>
              </Stack>

              <Stack component="ul" spacing={0.85} sx={{ m: 0, pl: 2.25 }}>
                {data.items.map((item, idx) => (
                  <Typography key={idx} component="li" variant="body2" sx={{ color: 'text.primary' }}>
                    <RichText text={item} />
                  </Typography>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
