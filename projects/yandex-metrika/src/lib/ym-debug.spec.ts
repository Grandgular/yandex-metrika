import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  YM_CONFIG_TOKEN,
  YM_DEBUG_TOKEN,
  YM_DEFAULT_CONFIG_TOKEN,
  YM_QUEUE_OPTIONS,
} from './ym-config-token';
import { YMInitService } from './ym-init-service';
import { YMService } from './ym-service';

describe('Режим отладки', () => {
  const config = { id: 3003, default: true, includeNoscriptFallback: false };
  const g = globalThis as unknown as { ym?: unknown };
  const originalYm = g.ym;
  let debug: jasmine.Spy;

  function setup(debugOn: boolean, deferred = false) {
    delete g.ym;
    debug = spyOn(console, 'debug');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: YM_CONFIG_TOKEN, useValue: [config] },
        { provide: YM_DEFAULT_CONFIG_TOKEN, useValue: config },
        { provide: YM_DEBUG_TOKEN, useValue: debugOn },
        { provide: YM_QUEUE_OPTIONS, useValue: { deferred, maxQueueSize: 10 } },
      ],
    });
    return { ym: TestBed.inject(YMService), init: TestBed.inject(YMInitService) };
  }

  afterEach(() => {
    if (originalYm === undefined) delete g.ym;
    else g.ym = originalYm;
    document.head.querySelectorAll('script[src*="tag.js"]').forEach((el) => el.remove());
  });

  it('по умолчанию ничего не логирует', () => {
    const { ym, init } = setup(false);
    init.initialize(config);
    ym.hit('/a');
    expect(debug).not.toHaveBeenCalled();
  });

  it('логирует init и вызовы ym', () => {
    const { ym, init } = setup(true);
    init.initialize(config);
    ym.hit('/a');
    const texts = debug.calls.allArgs().map((a) => a.join(' '));
    expect(texts.some((t) => t.includes('init счётчика 3003'))).toBeTrue();
    expect(texts.some((t) => t.includes('ym( 3003 hit /a )'))).toBeTrue();
  });

  it('логирует очередь и воспроизведение', () => {
    const { ym, init } = setup(true, true);
    ym.hit('/a');
    init.initializeAll();
    const texts = debug.calls.allArgs().map((a) => a.join(' '));
    expect(texts.some((t) => t.includes('в очередь'))).toBeTrue();
    expect(texts.some((t) => t.includes('воспроизведение очереди (1)'))).toBeTrue();
    expect(texts.some((t) => t.includes('ym( 3003 hit /a )'))).toBeTrue();
  });

  it('логирует пропущенный вызов, если ym недоступен', () => {
    const { ym } = setup(true);
    ym.hit('/a');
    expect(debug.calls.allArgs().some((a) => String(a[0]).includes('пропущен'))).toBeTrue();
  });
});
