import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { YMGoalDirective } from './ym-goal.directive';
import { YMService } from './ym-service';

@Component({
  imports: [YMGoalDirective],
  template: `
    <button id="a" [ymGoal]="goal()" [ymGoalParams]="params">A</button>
    <button id="b" ymGoal="sub" ymGoalEvent="dblclick" ymGoalCounter="second">B</button>
  `,
})
class HostComponent {
  goal = signal<string | null>('buy');
  params = { order_price: 5, currency: 'RUB' };
}

describe('YMGoalDirective', () => {
  let ym: jasmine.SpyObj<YMService>;

  function setup() {
    ym = jasmine.createSpyObj('YMService', ['reachGoal', 'reachGoalWithCounter']);
    TestBed.configureTestingModule({ providers: [{ provide: YMService, useValue: ym }] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('отправляет цель с параметрами по click', () => {
    const f = setup();
    f.nativeElement.querySelector('#a').click();
    expect(ym.reachGoal).toHaveBeenCalledWith('buy', { order_price: 5, currency: 'RUB' });
  });

  it('учитывает кастомное событие и счётчик', () => {
    const f = setup();
    const b: HTMLElement = f.nativeElement.querySelector('#b');
    b.click();
    expect(ym.reachGoalWithCounter).not.toHaveBeenCalled();
    b.dispatchEvent(new Event('dblclick'));
    expect(ym.reachGoalWithCounter).toHaveBeenCalledWith('second', 'sub', undefined);
  });

  it('реагирует на смену цели и не отправляет пустую', () => {
    const f = setup();
    f.componentInstance.goal.set('other');
    f.detectChanges();
    f.nativeElement.querySelector('#a').click();
    expect(ym.reachGoal).toHaveBeenCalledWith('other', jasmine.anything());

    ym.reachGoal.calls.reset();
    f.componentInstance.goal.set(null);
    f.detectChanges();
    f.nativeElement.querySelector('#a').click();
    expect(ym.reachGoal).not.toHaveBeenCalled();
  });
});
