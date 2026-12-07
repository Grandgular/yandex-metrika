/**
 * Опции провайдера {@link provideYandexMetrika}.
 */
export interface YandexMetrikaProviderOptions {
  /**
   * Когда загружать счётчик и скрипт Метрики.
   *
   * - `immediate` — при старте приложения (`APP_INITIALIZER`), как раньше.
   * - `deferred` — не загружать до явного вызова {@link YMInitService.initializeAll}
   *   (например после согласия на cookies).
   *
   * @default 'immediate'
   */
  initialization?: 'immediate' | 'deferred';

  /**
   * Максимальное число вызовов {@link YMService}, которые копятся в очереди при
   * `initialization: 'deferred'` до {@link YMInitService.initializeAll}.
   * После инициализации очередь воспроизводится по порядку. Самые старые вызовы
   * вытесняются при переполнении. `0` — не копить (вызовы до согласия отбрасываются).
   *
   * Не влияет на режим `immediate`.
   *
   * @default 100
   */
  maxQueueSize?: number;

  /**
   * Режим отладки: выводит в консоль (`console.debug`, префикс библиотеки) инициализацию
   * счётчиков, каждый вызов `ym(...)`, постановку в очередь и её воспроизведение/сброс,
   * а также вызовы, пропущенные из-за недоступного `ym`.
   * Работает независимо от `isDevMode()`; в продакшене держите выключенным.
   *
   * @default false
   */
  debug?: boolean;
}
