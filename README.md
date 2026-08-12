#  GirlGame

## Requirements

Необходимы следующие библиотеки:

- `mysql2` &ndash; библиотека для работы с `MySQL`
- `dotenv` &ndash; библиотека для конфигурации серверов
  
Для установки упомянутых библиотек нужно запустить данный bash скрипт:

```shell
npm install mysql2

npm install dotenv
```

Для установки [Node.js](https://nodejs.org/en/download)
___

### Как работает система

1.  Читает доступы к MySQL и ключи API из `.env`, поднимает пул соединений. Любой неизвестный роут или `/iframe` перенаправляет на `index.html`.
2. Берет ID агрегатора из инпута, достает из БД только тех провайдеров, у которых есть активные игры (`status = 1`), и забивает их в `<select>`.
3. **Запуск игр:** 
   * Запрашивает из БД общее количество активных игр для связки агрегатор + провайдер.
   * Выводит `confirm` с числом игр. Если ок — запрашивает ID этих игр.
   * В цикле шлет POST-запросы на внешний шлюз (`dgs.infra.work:777/game`) с `session-uuid` и `X-Api-Key`.
   * Получает ссылки и рендерит под каждую игру `<iframe>`.
4. Очистка: После подтверждения обнуляет инпуты, выпадающий список и полностью удаляет фреймы со страницы.

### Переменные окружения (.env)
```shell
# server config
PORT=
HOST=

# database config
DB_PASSWORD=
DATABASE=
DB_USER=

# api config
SESSION_UUID=
X_API_KEY=
X_REAL_IP=
```

### Запуск
```bash
node index.js # доступно на http://localhost:PORT/iframe
```
___

### To do list
- [ ] Работа
- [X]  Мы крутые
  

### Developers
* [ссылка на Лину](https://gitlab.gbx.digital/l.lebedevskaya)

* [ссылка на Катю](https://gitlab.gbx.digital/e.shapurova)

![](https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLmBjVOBaECJso1QKkLwnQj1MxRWrYssxB12CgLROhHA&s=10)