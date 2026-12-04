# JARVIS — персональная версия OpenJarvis

Русскоязычный помощник на базе оригинального OpenJarvis (Apache 2.0).

## Запуск своей копии

Установите Git, uv (https://docs.astral.sh/uv/), Ollama (https://ollama.com/) и, для веб-интерфейса, Node.js 22+.
Запустите Ollama и выполните в терминале:

```sh
git clone https://github.com/krasnyjarkids-ui/OpenJarvis.git
cd OpenJarvis
uv sync --extra dev
ollama pull qwen3.5:4b
uv run jarvis doctor
uv run jarvis
```

При первом запуске выберите локальный движок Ollama и модель qwen3.5:4b, если мастер предложит выбор. Модель можно подобрать под доступную память; 4b — стартовый вариант, не обязательный для любого компьютера.

Графический интерфейс:

```sh
uv run jarvis gui
```

## Бизнес-навык

Установите дополнительный навык из этого репозитория:

```sh
uv run jarvis skill install github:krasnyjarkids-ui/OpenJarvis/custom-skills/football-school-operations --url https://github.com/krasnyjarkids-ui/OpenJarvis
uv run jarvis skill list
uv run jarvis ask --agent orchestrator "Используй football-school-operations и составь расписание турнира для шести команд"
```

Если импорт не поддерживается конкретной версией CLI, скопируйте папку custom-skills/football-school-operations в каталог skills внутри локального OPENJARVIS_HOME (по умолчанию ~/.openjarvis).

## Интеграции

- Google: встроенная команда `uv run jarvis connect gdrive` открывает настройку OAuth. Подключайте только необходимые разрешения.
- CRM/Chatium: требуется отдельный адаптер к документированному API и авторизация; сейчас не подключено.
- Голос: штатные возможности OpenJarvis зависят от установленных компонентов; отдельный голосовой ассистент ещё не настроен.
- iPhone: для удалённого доступа нужен постоянно работающий компьютер или сервер и защищённое соединение с авторизацией. Не публикуйте локальный API без защиты.

## Проверка и приватность

Репозиторий публичный. Не добавляйте ключи API, файлы .env, журналы CRM, сведения о детях и персональные данные. Локальные настройки хранятся за пределами репозитория. Не включайте выполнение shell-команд или запись во внешние сервисы без проверки разрешений.

Изменения профиля и навык добавлены в исходники; запуск, импорт навыка и интеграционные тесты на целевом компьютере ещё не выполнены.

Документация оригинала: [README.md](README.md), [навыки](docs/user-guide/skills.md).
