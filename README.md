# FILM!

## Установка

### Запуск в Docker

В корне проекта скопируйте `.env.example` в `.env`. Задайте разные пароли PostgreSQL и pgAdmin, укажите почту для входа в pgAdmin. Формат логов задаёт `LOG_FORMAT` (`dev`, `json` или `tskv`).

```sh
docker compose up -d --build
docker compose ps -a
```

Контейнер frontend копирует сборку в общий том и завершается с кодом 0. Nginx раздаёт сайт на http://localhost и проксирует запросы к API и изображениям. pgAdmin доступен на http://localhost:8080. При регистрации сервера в pgAdmin укажите хост `database`, порт `5432` и данные PostgreSQL из `.env`.

Для пустой базы один раз выполните из корня проекта после запуска PostgreSQL

```sh
for file in prac.init.sql prac.films.sql prac.shedules.sql; do
  docker compose exec -T database sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "backend/test/$file" || break
done
curl -f http://localhost/api/afisha/films
```

### Развёртывание из GHCR

При пуше в `main` GitHub Actions публикует образы backend, frontend и nginx. После успешной публикации скопируйте на сервер `docker-compose.yml`, `.env.example` и каталог `backend/test` с SQL-файлами. Создайте на сервере отдельный `.env`. Для приватных образов сначала выполните `docker login ghcr.io` с правом чтения пакетов.

```sh
docker compose pull
docker compose up -d --no-build
docker compose ps -a
```

При первом запуске заполните пустую базу командами выше. Для доступа к pgAdmin с другого компьютера используйте SSH-туннель `ssh -L 8080:127.0.0.1:8080 user@host`.

### Локальная разработка

Для запуска только PostgreSQL в Docker подготовьте корневой `.env` и выполните `docker compose up -d database`. Настройки подключения в `backend/.env` должны соответствовать выбранной базе и паролю.

### Бэкенд

Перейдите в папку с исходным кодом бэкенда:

`cd backend`

Установите зависимости:

`npm i`

Создайте `.env` файл из примера `.env.example`, в нём укажите:

* `DATABASE_DRIVER` - тип драйвера СУБД - в нашем случае это `postgres`
* `DATABASE_URL` - адрес СУБД PostgreSQL, например `postgres://127.0.0.1:5432/films`
* `DATABASE_USERNAME` - имя пользователя БД
* `DATABASE_PASSWORD` - пароль пользователя БД

PostgreSQL должна быть установлена и запущена.

Запустите бэкенд:

`npm run start:debug`

Для проверки отправьте тестовый запрос с помощью Postman или `curl`.

### Фронтенд

Перейдите в папку с исходным кодом фронтенда:

`cd frontend`

Установите зависимости:

`npm i`

Создайте `.env` файл из примера `.env.example` и укажите адрес локального бэкенда:

```
VITE_API_URL=http://localhost:3000/api/afisha
VITE_CDN_URL=http://localhost:3000/content/afisha
```

Запустите фронтенд в режиме разработки:

`npm run dev`

Приложение откроется по адресу `http://localhost:5173`.
