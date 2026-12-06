import { Check, CheckCircle2, X, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { DiffPairBlock } from '@/types';
import { RichText } from './RichText';

export function DiffCards({ block }: { block: DiffPairBlock }) {
  const sides = [
    {
      key: 'before',
      data: block.before,
      HeaderIcon: XCircle,
      ItemIcon: X,
      headerColor: 'text-destructive',
      cardBorder: 'ring-destructive/25',
    },
    {
      key: 'after',
      data: block.after,
      HeaderIcon: CheckCircle2,
      ItemIcon: Check,
      headerColor: 'text-emerald-600 dark:text-emerald-400',
      cardBorder: 'ring-emerald-500/25',
    },
  ] as const;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {sides.map(({ key, data, HeaderIcon, ItemIcon, headerColor, cardBorder }) => (
        <Card key={key} className={`gap-0 py-0 ${cardBorder}`}>
          <CardHeader className="py-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <HeaderIcon className={`size-4 shrink-0 ${headerColor}`} aria-hidden="true" />
              <span>{data.label}</span>
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="p-0">
            <ul className="divide-y">
              {data.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 px-4 py-2.5 text-sm leading-relaxed">
                  <ItemIcon className={`mt-0.5 size-4 shrink-0 ${headerColor}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <RichText text={item} />
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
