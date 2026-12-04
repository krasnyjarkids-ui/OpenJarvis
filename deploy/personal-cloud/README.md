# JARVIS в облаке: личный доступ с iPhone и MacBook

## Сервер

Подготовьте Linux VPS с Docker Engine, Docker Compose v2, Git, curl и openssl. Для CPU-инференса модели 4B ориентир: 4–8 vCPU, 16 ГБ RAM, 80 ГБ SSD; это оценка, а не гарантированная производительность. Доступ SSH по ключу, обновления безопасности и резервные копии обязательны. Не открывайте наружу порты 8000 и 11434.

```bash
git clone https://github.com/krasnyjarkids-ui/OpenJarvis.git
cd OpenJarvis
bash deploy/personal-cloud/start.sh
```

Скрипт создаёт секрет в отдельном локальном каталоге, загружает модель, собирает исходники этой копии, запускает контейнеры и проверяет /health. Для смены модели измените JARVIS_MODEL в локальном server.env и повторите запуск. Не добавляйте server.env в Git.

## Доступ с iPhone

1. Установите Tailscale на сервер по https://tailscale.com/download/linux и на iPhone по https://tailscale.com/docs/install/ios. Войдите в личную сеть Tailscale на обоих устройствах.
2. Ограничьте доступ к серверу своим аккаунтом/устройствами в правилах tailnet. На сервере выполните:
   ```bash
   sudo tailscale up
   sudo tailscale serve --bg 8000
   tailscale serve status
   ```
3. Если нужно, разрешите HTTPS в настройках Tailscale. Откройте показанный адрес HTTPS в Safari. Не используйте Tailscale Funnel.
4. В настройках интерфейса OpenJarvis укажите API key из локального server.env, если требуется. Не пересылайте секрет в чат или GitHub.
5. Safari: Поделиться → На экран «Домой». Проверьте отправку сообщения, перезапуск, доступ только через tailnet и сохранение истории.

## Управление

Из корня репозитория (при стандартном XDG_CONFIG_HOME):
```bash
docker compose --env-file "$HOME/.config/jarvis-cloud/server.env" -f deploy/personal-cloud/compose.yaml ps
docker compose --env-file "$HOME/.config/jarvis-cloud/server.env" -f deploy/personal-cloud/compose.yaml logs --tail=100 jarvis
```

Данные в томах jarvis-data и ollama-models; не запускайте down -v без осознанного удаления данных. Организуйте резервные копии с шифрованием. CRM и Google требуют отдельной настройки; не загружайте персональные сведения о детях в публичный GitHub.

Конфигурация подготовлена по исходному Dockerfile и API проекта. Сборка, работоспособность браузерной авторизации, модель и доступ с телефона ещё не проверены на реальном VPS. Интеграции не подключены.
