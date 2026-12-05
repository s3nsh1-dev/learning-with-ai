import { useState } from 'react';
import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import { RichText } from '@/components/RichText';
import { BAR_CHARTS } from '@/data/diagrams';
import type { SemanticTone } from '@/types';
import { DiagramCard } from './DiagramCard';

const TONE_FILL: Record<SemanticTone, string> = {
  edge: '#2563eb',
  proxy: '#0891b2',
  static: '#7c3aed',
  api: '#059669',
  warn: '#dc2626',
  neutral: '#64748b',
};

const chartConfig = {
  percent: {
    label: 'Relative Scale',
  },
} satisfies ChartConfig;

export function BarComparison({ chartId }: { chartId: string }) {
  const config = BAR_CHARTS[chartId];
  const [activeKey, setActiveKey] = useState(config?.modes[0]?.key ?? '');

  if (!config) return null;
  const activeMode = config.modes.find((mode) => mode.key === activeKey) ?? config.modes[0];
  if (!activeMode) return null;

  const chartData = activeMode.bars.map((bar, idx) => {
    const cleanLabel = bar.label.replace(/`/g, '');
    const colonIdx = cleanLabel.indexOf(':');
    const shortName = colonIdx > 0 ? cleanLabel.slice(0, colonIdx) : cleanLabel;
    return {
      name: shortName,
      fullLabel: cleanLabel,
      barText: bar.barText,
      metaValue: bar.metaValue,
      percent: bar.percent,
      fill: TONE_FILL[bar.tone],
      dimmed: Boolean(bar.dimmed),
      id: idx,
    };
  });

  return (
    <DiagramCard
      title={activeMode.panelTitle}
      modes={config.modes.map((m) => ({ key: m.key, label: m.buttonLabel }))}
      activeMode={activeMode.key}
      onModeChange={setActiveKey}
      caption={activeMode.caption}
    >
      <div className="space-y-4">
        <ChartContainer
          config={chartConfig}
          className="h-36 w-full"
          initialDimension={{ width: 640, height: 144 }}
        >
          <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 92, top: 8, bottom: 8 }}>
            <XAxis type="number" domain={[0, 115]} hide />
            <YAxis
              type="category"
              dataKey="name"
              width={145}
              tickLine={false}
              axisLine={false}
              fontSize={12}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(_value, _name, item) => (
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold">{String(item.payload.fullLabel)}</span>
                      <span className="text-muted-foreground">
                        {String(item.payload.barText)} ({String(item.payload.metaValue)})
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Bar dataKey="percent" radius={6} barSize={24} isAnimationActive={false}>
              {chartData.map((entry) => (
                <Cell key={entry.id} fill={entry.fill} fillOpacity={entry.dimmed ? 0.35 : 0.9} />
              ))}
              <LabelList
                dataKey="barText"
                position="right"
                offset={8}
                className="fill-foreground text-xs font-semibold"
              />
            </Bar>
          </BarChart>
        </ChartContainer>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {activeMode.bars.map((bar, idx) => (
            <div
              key={idx}
              role="img"
              aria-label={bar.ariaLabel ?? `${bar.label}: ${bar.barText}`}
              className={`space-y-2 rounded-lg border p-3 transition-opacity ${bar.dimmed ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium leading-snug text-foreground">
                  <RichText text={bar.label} />
                </p>
                <Badge variant={bar.tone === 'warn' ? 'destructive' : bar.dimmed ? 'outline' : 'default'}>
                  {bar.barText}
                </Badge>
              </div>
              <Progress value={bar.percent} className="h-1.5" />
              <p className="text-[11px] text-muted-foreground">{bar.metaValue}</p>
            </div>
          ))}
        </div>
      </div>
    </DiagramCard>
  );
}
