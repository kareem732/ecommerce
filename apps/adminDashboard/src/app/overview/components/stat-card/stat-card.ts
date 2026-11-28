import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

export type StatTone = 'rose' | 'blue' | 'green' | 'neutral';

const TONES: Record<StatTone, { card: string; accent: string }> = {
  rose: {
    card: 'bg-[#FBEAEA] dark:bg-[var(--ov-red-soft)]',
    accent: 'text-rose-800 dark:text-[var(--ov-pink)]',
  },
  blue: {
    card: 'bg-[#0063D00D] dark:bg-[var(--ov-pink-soft)]',
    accent: 'text-blue-700 dark:text-[var(--ov-pink)]',
  },
  green: {
    card: 'bg-emerald-100/70 dark:bg-[var(--ov-red-faint)]',
    accent: 'text-emerald-800 dark:text-[var(--ov-pink)]',
  },
  neutral: {
    card: 'bg-violet-100/60 dark:bg-[var(--ov-pink-faint)]',
    accent: 'text-violet-800 dark:text-[var(--ov-pink)]',
  },
};

@Component({
  selector: 'app-stat-card',
  imports: [DecimalPipe, LucideAngularModule],
  templateUrl: './stat-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly icon = input.required<LucideIconData>();
  readonly suffix = input('');
  readonly tone = input<StatTone>('neutral');

  protected readonly classes = computed(() => TONES[this.tone()]);
}
