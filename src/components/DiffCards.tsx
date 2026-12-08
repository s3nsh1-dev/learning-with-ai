import { Check, CheckCircle2, X, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Separator } from '@/UI/UX';
import type { DiffPairBlock } from '@/types';
import { RichText } from './RichText';

export function DiffCards({ block }: { block: DiffPairBlock }) {
  const sides = [
    {
      key: 'before',
      data: block.before,
      HeaderIcon: XCircle,
      ItemIcon: X,
      toneClass: 'diff-tone--before',
      cardClass: 'diff-card--before',
    },
    {
      key: 'after',
      data: block.after,
      HeaderIcon: CheckCircle2,
      ItemIcon: Check,
      toneClass: 'diff-tone--after',
      cardClass: 'diff-card--after',
    },
  ] as const;

  return (
    <div className="diff-grid">
      {sides.map(({ key, data, HeaderIcon, ItemIcon, toneClass, cardClass }) => (
        <Card key={key} className={`diff-card ${cardClass}`}>
          <CardHeader className="diff-header">
            <CardTitle className="diff-title">
              <HeaderIcon className={`diff-icon ${toneClass}`} aria-hidden="true" />
              <span>{data.label}</span>
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="diff-content">
            <ul className="diff-list">
              {data.items.map((item, idx) => (
                <li key={idx} className="diff-item">
                  <ItemIcon className={`diff-icon--item ${toneClass}`} aria-hidden="true" />
                  <span className="diff-item-text">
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
