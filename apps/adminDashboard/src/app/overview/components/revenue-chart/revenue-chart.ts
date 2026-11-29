import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ThemeService } from '@org/theme';
import type { ChartData, ChartOptions } from 'chart.js';
import { UIChart } from 'primeng/chart';
import { OverviewRevenue } from '../../interfaces/overview.res';
import {
  AXIS_TEXT,
  BRAND,
  FILL_BOTTOM,
  FILL_TOP,
  FONT,
} from './revenue-chart.constants';
import { peakPlugin } from './revenue-chart.plugin';

const DARK = {
  brand: '#FFC2D0',
  fillTop: 'rgba(205, 46, 51, 0.45)',
  fillBottom: 'rgba(205, 46, 51, 0)',
  axis: 'rgba(255, 194, 208, 0.75)',
};

const LIGHT = {
  brand: BRAND,
  fillTop: FILL_TOP,
  fillBottom: FILL_BOTTOM,
  axis: AXIS_TEXT,
};

@Component({
  selector: 'app-revenue-chart',
  imports: [UIChart, TranslatePipe],
  templateUrl: './revenue-chart.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class RevenueChart {
  private readonly theme = inject(ThemeService);

  readonly revenue = input.required<OverviewRevenue>();
  readonly currency = input('');

  private readonly colors = computed(() => (this.theme.theme() === 'dark' ? DARK : LIGHT));

  protected readonly plugins = computed(() => [peakPlugin(this.currency())]);

  protected readonly data = computed<ChartData<'line'>>(() => {
    const { points } = this.revenue();
    const c = this.colors();
    return {
      labels: points.map((point) => point.label),
      datasets: [
        {
          data: points.map((point) => point.revenue),
          fill: true,
          borderColor: c.brand,
          borderWidth: 1.5,
          backgroundColor: (context) => {
            const { chart } = context;
            const area = chart.chartArea;
            if (!area) return c.fillTop;
            const gradient = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
            gradient.addColorStop(0, c.fillTop);
            gradient.addColorStop(1, c.fillBottom);
            return gradient;
          },
        },
      ],
    };
  });

  protected readonly options = computed<ChartOptions<'line'>>(() => {
    const tickFont = { family: FONT, size: 12, weight: 600 } as const;
    const axis = this.colors().axis;

    return {
      maintainAspectRatio: false,
      layout: { padding: { top: 24, right: 8 } },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: axis, font: tickFont },
        },
        y: {
          beginAtZero: true,
          grace: '10%',
          grid: { display: false },
          border: { display: false },
          ticks: {
            maxTicksLimit: 6,
            color: axis,
            font: tickFont,
            callback: (value) => String(value),
          },
        },
      },
      elements: {
        line: { tension: 0.4 },
        point: { radius: 0, hoverRadius: 0 },
      },
    };
  });
}
