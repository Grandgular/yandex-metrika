# Changelog

Все заметные изменения библиотеки `@grandgular/yandex-metrika` описаны в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/), версии следуют [SemVer](https://semver.org/lang/ru/).

## [1.10.0] - 2026-12-07

### Added

- **Режим отладки.** `provideYandexMetrika(config, { debug: true })` выводит через `console.debug` инициализацию счётчиков, каждый вызов `ym(...)`, постановку в очередь, её воспроизведение и сброс, а также пропущенные вызовы. По умолчанию выключен и не зависит от `isDevMode()`.
- **Директива `ymGoal`** (`YMGoalDirective`). Отправляет `reachGoal` по DOM-событию на элементе. Входы: `ymGoal`, `ymGoalParams`, `ymGoalEvent` (по умолчанию `click`), `ymGoalCounter`.
- **Очередь вызовов до согласия.** При `initialization: 'deferred'` вызовы `YMService` (в том числе pageview из `provideYandexMetrikaRouter()`) копятся в памяти и воспроизводятся по порядку после `YMInitService.initializeAll()`. Опция `maxQueueSize` (по умолчанию `100`, `0` — отбрасывать), метод `YMInitService.discardQueue()` для сброса очереди при отказе от трекинга.

### Changed

- `console.log` («скрипт загружен», «счётчики пропущены из-за prodOnly») выводится только в dev-режиме.
- Тип `YandexMetrikaRouterOptions` экспортируется из `ym-router-options` (публичный API не изменился).

### Repository

- Showcase показывает очередь до согласия, директиву `ymGoal` и режим отладки.
- Добавлены CI (тесты, сборка библиотеки и showcase, проверка пакета) и workflow релиза: публикация в npm, тег `vX.Y.Z` и GitHub Release с заметками из этого файла.
- Убрана неиспользуемая `file:`-зависимость от собственного `dist` из корневого `package.json`, из-за которой не работал `npm ci`.

## [1.7.0] - 2026-04-27

### Added

- **`provideYandexMetrikaRouter()`** — автоматические virtual pageview при навигации (`NavigationEnd` → `hit(urlAfterRedirects)`). Опции `ignoreInitialNavigation` (по умолчанию `true`) и `includePageTitle` (по умолчанию `true`). Совместим с `initialization: 'deferred'`.
- Peer-зависимости `@angular/router` и `@angular/platform-browser`.

## [1.6.0] - 2026-04-08

### Added

- **Отложенная инициализация.** Второй аргумент `provideYandexMetrika(config, { initialization: 'deferred' })` и `YMInitService.initializeAll()` для запуска после согласия пользователя (GDPR / 152-ФЗ).
- Опция `includeNoscriptFallback: false` для отключения noscript-пикселя.

## [1.5.0] - 2025-10-24

### Added

- **Специализированные типобезопасные методы** для всех вызовов API Метрики (`hit`, `reachGoal`, `setUserID`, `userParams`, `params`, `extLink`, `file`, `notBounce`, `getClientID`, `firstPartyParams`, `addFileExtension` и др.) и их версии `*WithCounter` с выбором счётчика.
- Chaining для всех специализированных методов.
- Универсальные `execute()` и `executeWithCounter()`; `ym()` помечен как deprecated.
