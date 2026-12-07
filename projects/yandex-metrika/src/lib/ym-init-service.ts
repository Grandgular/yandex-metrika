import { inject, Injectable, isDevMode, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, DOCUMENT } from '@angular/common';
import { YMConfig } from './ym-config-interface';
import { libName } from './ym-lib-name';
import { YM_CONFIG_TOKEN, YM_DEBUG_TOKEN, YM_QUEUE_OPTIONS } from './ym-config-token';

@Injectable({ providedIn: 'root' })
export class YMInitService {
  readonly #document = inject(DOCUMENT);
  readonly #isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly #configs = inject(YM_CONFIG_TOKEN, { optional: true });
  readonly #defaultScriptUrl = 'https://mc.yandex.ru/metrika/tag.js';
  readonly #initializedCounterIds = new Set<number>();
  readonly #queueOptions = inject(YM_QUEUE_OPTIONS, { optional: true });
  readonly #queue: Array<() => void> = [];
  readonly #debug = inject(YM_DEBUG_TOKEN, { optional: true }) === true;
  #released = false;

  /**
   * Инициализирует все счётчики из конфигурации {@link provideYandexMetrika}.
   * Идемпотентен: повторные вызовы для одного и того же `id` игнорируются.
   *
   * Используйте при `initialization: 'deferred'` после получения согласия пользователя.
   */
  public initializeAll(): void {
    if (!this.#isBrowser) return;

    const configs = this.#configs;
    if (!configs?.length) {
      console.warn(`${libName}: Нет конфигурации счётчиков для initializeAll()`);
      return;
    }

    configs.forEach((config) => this.initialize(config));
    this.flushQueue();
  }

  /**
   * Ставит вызов в очередь, если провайдер в режиме `deferred` и
   * {@link initializeAll} ещё не вызывался.
   *
   * @returns `true`, если вызов принят очередью (или отброшен при `maxQueueSize: 0`)
   * и выполнять его сейчас не нужно.
   * @internal
   */
  public enqueue(call: () => void): boolean {
    if (!this.#isBrowser || !this.#queueOptions?.deferred || this.#released) return false;

    const max = this.#queueOptions.maxQueueSize;
    if (this.#debug) {
      console.debug(`${libName}: вызов до согласия — ${max > 0 ? 'в очередь' : 'отброшен (maxQueueSize: 0)'}`);
    }
    if (max > 0) {
      this.#queue.push(call);
      if (this.#queue.length > max) this.#queue.shift();
    }
    return true;
  }

  /**
   * Сбрасывает накопленные вызовы (например, если пользователь отказался от трекинга).
   * Вызовы после этого продолжают копиться до {@link initializeAll}.
   */
  public discardQueue(): void {
    if (this.#debug) console.debug(`${libName}: очередь сброшена (${this.#queue.length})`);
    this.#queue.length = 0;
  }

  private flushQueue(): void {
    this.#released = true;
    const pending = this.#queue.splice(0);
    if (this.#debug && pending.length) {
      console.debug(`${libName}: воспроизведение очереди (${pending.length})`);
    }
    for (const call of pending) {
      try {
        call();
      } catch (error) {
        console.error(`${libName}: Ошибка воспроизведения отложенного вызова: `, error);
      }
    }
  }

  public initialize(config: YMConfig): void {
    if (!this.canInit(config)) return;

    if (this.#initializedCounterIds.has(config.id)) return;

    if (this.#debug) console.debug(`${libName}: init счётчика`, config.id, config.options ?? {});
    this.loadScript(config);
    if (config.includeNoscriptFallback !== false) {
      this.addNoscriptFallback(config.id);
    }

    this.#initializedCounterIds.add(config.id);
  }

  private canInit(config: YMConfig): boolean {
    return this.#isBrowser && !!config && !!config.id && (!config?.prodOnly || !isDevMode());
  }

  private loadScript(config: YMConfig): void {
    this.initializeYMQueue();

    const script = this.#document.createElement('script');
    script.src = config?.alternativeScriptUrl || this.#defaultScriptUrl;

    const loading = config.loading ?? 'async';
    script.async = loading === 'async';
    script.defer = loading === 'defer';

    (window as any).ym(config.id, 'init', config.options);

    script.onload = () => {
      if (isDevMode()) {
        console.log(`${libName}: Скрипт для счетчика ${config.id} успешно загружен`);
      }
    };
    script.onerror = (error) =>
      console.error(`${libName}: Не удалось загрузить скрипт для счетчика ${config.id}: `, error);

    this.#document.head.appendChild(script);
  }

  private addNoscriptFallback(id: number): void {
    const noscript = this.#document.createElement('noscript');
    const div = this.#document.createElement('div');
    const img = this.#document.createElement('img');

    img.src = `https://mc.yandex.ru/watch/${id}`;
    img.style.position = 'absolute';
    img.style.left = '-9999px';
    img.alt = '';

    div.appendChild(img);
    noscript.appendChild(div);
    this.#document.body.appendChild(noscript);
  }

  private initializeYMQueue(): void {
    if ((window as any).ym) return;

    (window as any).ym = function (...args: any[]) {
      ((window as any).ym.a = (window as any).ym.a || []).push(args);
    };
    (window as any).ym.l = new Date().getTime();
  }
}
