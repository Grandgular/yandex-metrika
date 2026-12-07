import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { YM_CONFIG_TOKEN, YM_DEFAULT_CONFIG_TOKEN, YM_QUEUE_OPTIONS } from './ym-config-token';
import { YMInitService } from './ym-init-service';
import { YMService } from './ym-service';

describe('Очередь вызовов до согласия', () => {
  const config = { id: 2002, default: true, includeNoscriptFallback: false };
  const g = globalThis as unknown as { ym?: unknown };
  const originalYm = g.ym;

  function setup(opts: { deferred: boolean; maxQueueSize?: number; platform?: string }) {
    delete g.ym;
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: opts.platform ?? 'browser' },
        { provide: YM_CONFIG_TOKEN, useValue: [config] },
        { provide: YM_DEFAULT_CONFIG_TOKEN, useValue: config },
        {
          provide: YM_QUEUE_OPTIONS,
          useValue: { deferred: opts.deferred, maxQueueSize: opts.maxQueueSize ?? 100 },
        },
      ],
    });
    return { ym: TestBed.inject(YMService), init: TestBed.inject(YMInitService) };
  }

  /** Подменяет очередь-заглушку ym, созданную init, на spy, и возвращает вызовы. */
  function replayedCalls(): unknown[][] {
    const stub = g.ym as { a?: unknown[][] };
    return (stub.a ?? []).filter((c) => c[1] !== 'init').map((c) => Array.from(c as ArrayLike<unknown>));
  }

  afterEach(() => {
    if (originalYm === undefined) delete g.ym;
    else g.ym = originalYm;
    document.head.querySelectorAll('script[src*="tag.js"]').forEach((el) => el.remove());
  });

  it('копит вызовы до initializeAll и воспроизводит по порядку', () => {
    const { ym, init } = setup({ deferred: true });
    ym.hit('/a').reachGoal('goal');
    expect(g.ym).toBeUndefined();

    init.initializeAll();

    expect(replayedCalls()).toEqual([
      [2002, 'hit', '/a'],
      [2002, 'reachGoal', 'goal'],
    ]);
  });

  it('после initializeAll вызовы идут напрямую', () => {
    const { ym, init } = setup({ deferred: true });
    init.initializeAll();
    ym.hit('/b');
    expect(replayedCalls()).toEqual([[2002, 'hit', '/b']]);
  });

  it('discardQueue сбрасывает накопленное', () => {
    const { ym, init } = setup({ deferred: true });
    ym.hit('/a');
    init.discardQueue();
    init.initializeAll();
    expect(replayedCalls()).toEqual([]);
  });

  it('вытесняет старые вызовы при переполнении', () => {
    const { ym, init } = setup({ deferred: true, maxQueueSize: 2 });
    ym.hit('/1').hit('/2').hit('/3');
    init.initializeAll();
    expect(replayedCalls()).toEqual([
      [2002, 'hit', '/2'],
      [2002, 'hit', '/3'],
    ]);
  });

  it('maxQueueSize: 0 отбрасывает вызовы до согласия', () => {
    const { ym, init } = setup({ deferred: true, maxQueueSize: 0 });
    ym.hit('/a');
    init.initializeAll();
    expect(replayedCalls()).toEqual([]);
  });

  it('в режиме immediate очередь не используется', () => {
    const { ym, init } = setup({ deferred: false });
    ym.hit('/a');
    init.initializeAll();
    expect(replayedCalls()).toEqual([]);
  });

  it('на сервере ничего не копит', () => {
    const { ym, init } = setup({ deferred: true, platform: 'server' });
    expect(init.enqueue(() => undefined)).toBeFalse();
    ym.hit('/a');
    expect(g.ym).toBeUndefined();
  });
});
