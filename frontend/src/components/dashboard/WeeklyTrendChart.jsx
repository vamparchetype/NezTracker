import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { fmtDate } from '@/lib/format';

// Token tema: ungu & hijau versi terang di light, versi pastel cerah di dark
const config = {
  total: { label: 'Deadline', color: 'var(--lavender-deep)' },
  done: { label: 'Selesai', color: 'var(--success)' },
};

/**
 * Line chart tren mingguan: jumlah tugas yang tenggatnya jatuh di tiap minggu
 * vs. yang sudah selesai. Jarak dua garis = tugas yang masih menumpuk.
 */
export function WeeklyTrendChart({ weekly = [] }) {
  const data = weekly.map((w) => ({ ...w, label: fmtDate(w.weekStart, 'd MMM') }));
  const current = data.find((w) => w.isCurrent);
  const empty = data.every((w) => w.total === 0);

  return (
    <section className="bento flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-headline-md">Tren deadline mingguan</h2>
          <p className="text-muted-foreground">4 minggu lalu sampai 3 minggu ke depan</p>
        </div>
        {current && (
          <div className="flex items-center gap-2 rounded-full bg-nested px-3 py-1.5 text-caption">
            <TrendingUp className="size-3.5 text-muted-foreground" />
            Minggu ini: <span className="font-mono">{current.done}/{current.total}</span> selesai
          </div>
        )}
      </div>

      {empty ? (
        <div className="grid h-[240px] place-items-center rounded-lg bg-nested text-center text-muted-foreground md:h-[260px]">
          Belum ada tugas dengan tenggat di rentang ini.
        </div>
      ) : (
        <ChartContainer config={config} className="aspect-auto h-[240px] w-full md:h-[260px]">
          <LineChart data={data} margin={{ top: 16, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} tickMargin={4} />
            {current && (
              <ReferenceLine
                x={current.label}
                stroke="var(--border)"
                strokeWidth={2}
                label={{ value: 'Minggu ini', position: 'top', fill: 'var(--muted-foreground)', fontSize: 11 }}
              />
            )}
            <ChartTooltip
              cursor={{ strokeDasharray: '4 4' }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(value, payload) =>
                    `Minggu ${value}${payload?.[0]?.payload?.isCurrent ? ' (minggu ini)' : ''}`
                  }
                />
              }
            />
            <Line
              dataKey="total"
              type="monotone"
              stroke="var(--color-total)"
              strokeWidth={2.5}
              dot={{ r: 3, fill: 'var(--color-total)' }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
            <Line
              dataKey="done"
              type="monotone"
              stroke="var(--color-done)"
              strokeWidth={2.5}
              dot={{ r: 3, fill: 'var(--color-done)' }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </LineChart>
        </ChartContainer>
      )}
    </section>
  );
}
