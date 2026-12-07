import { Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';
import { YMMethodArgs } from './ym-method-args-type';
import { YMMethod } from './ym-method-enum';
import { YMService } from './ym-service';

/**
 * Отправляет цель Яндекс.Метрики (`reachGoal`) при DOM-событии на элементе.
 *
 * @example
 * ```html
 * <button ymGoal="buy">Купить</button>
 *
 * <button ymGoal="buy" [ymGoalParams]="{ order_price: 1000, currency: 'RUB' }">Купить</button>
 *
 * <form ymGoal="subscribe" ymGoalEvent="submit" ymGoalCounter="secondary">...</form>
 * ```
 *
 * На сервере события не возникают, поэтому ничего не отправляется.
 * При `initialization: 'deferred'` цели попадают в очередь до согласия.
 */
@Directive({
  selector: '[ymGoal]',
  standalone: true,
})
export class YMGoalDirective {
  readonly #ym = inject(YMService);
  readonly #renderer = inject(Renderer2);
  readonly #el = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Идентификатор цели. Пустая строка или `null` — цель не отправляется. */
  readonly ymGoal = input.required<string | null | undefined>();

  /** Параметры цели (`order_price`, `price`, `currency`). */
  readonly ymGoalParams = input<YMMethodArgs[YMMethod.ReachGoal][1]>();

  /** DOM-событие, по которому отправляется цель. */
  readonly ymGoalEvent = input<string>('click');

  /** ID или имя счётчика. По умолчанию — счётчик по умолчанию. */
  readonly ymGoalCounter = input<number | string>();

  constructor() {
    effect((onCleanup) => {
      const unlisten = this.#renderer.listen(this.#el.nativeElement, this.ymGoalEvent(), () =>
        this.send(),
      );
      onCleanup(unlisten);
    });
  }

  private send(): void {
    const goal = this.ymGoal();
    if (!goal) return;

    const params = this.ymGoalParams();
    const counter = this.ymGoalCounter();

    if (counter !== undefined) {
      this.#ym.reachGoalWithCounter(counter, goal, params);
    } else {
      this.#ym.reachGoal(goal, params);
    }
  }
}
