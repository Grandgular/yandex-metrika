import { InjectionToken } from '@angular/core';
import { YMConfig } from './ym-config-interface';

export const YM_CONFIG_TOKEN = new InjectionToken<YMConfig[]>('YM_CONFIG_TOKEN');
export const YM_DEFAULT_CONFIG_TOKEN = new InjectionToken<YMConfig | null>(
  'YM_DEFAULT_CONFIG_TOKEN',
);

/**
 * Включён ли режим отладки (см. `YandexMetrikaProviderOptions.debug`).
 * @internal
 */
export const YM_DEBUG_TOKEN = new InjectionToken<boolean>('YM_DEBUG_TOKEN');

/**
 * @internal
 */
export interface YMQueueOptions {
  deferred: boolean;
  maxQueueSize: number;
}

/**
 * @internal
 */
export const YM_QUEUE_OPTIONS = new InjectionToken<YMQueueOptions>('YM_QUEUE_OPTIONS');
