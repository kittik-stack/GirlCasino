const http = require('http');
const fs = require('fs');
const path = require('path');
const mysql = require("mysql2/promise");
// require('dotenv').config();

const PORT = 3000;
// const password = process.env.DB_PASSWORD;

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    database: "my_database",
    password: "!Amur1311",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection()
    .then(conn => {
        console.log("Подключение к серверу MySQL успешно установлено");
        conn.release();
    })
    .catch(err => console.error("Ошибка подключения к БД: " + err.message));

const server = http.createServer((req, res) => {

    if (req.method === 'POST' && req.url === '/get-game-url') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const parsedBody = JSON.parse(body);
                const catId = parsedBody.catId;

                const providerId = parsedBody.providerId || 1001;
                const aggregator = parsedBody.aggregator !== undefined ? parsedBody.aggregator : 19;

                const [countResult] = await pool.query(
                    "SELECT COUNT(*) FROM games WHERE provider_id = ? AND aggregator = ? AND `status` = 1",
                    [providerId, aggregator]
                );
                const count = countResult[0]['COUNT(*)'];

                const [results] = await pool.query(
                    "SELECT id FROM games WHERE provider_id = ? AND aggregator = ? AND `status` = 1",
                    [providerId, aggregator]
                );

                const gameIds = results.map(row => row.id);
                const urls = [];

                for (const gameId of gameIds) {
                    const formData = new URLSearchParams();
                    formData.append('session-uuid', 'd400b467-8998-4580-8a87-7218b61fae3a');
                    formData.append('game-id', gameId);
                    formData.append('device', '0');

                    const apiResponse = await fetch('http://dgs.infra.work:777/game', {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/x-www-form-urlencoded',
                            'X-Real-IP': '192.168.15.162',
                            'X-Api-Key': '6284a927-97d1-4d60-bdcc-35195903f6d2'
                        },
                        body: formData.toString()
                    });

                    if (!apiResponse.ok) {
                        throw new Error(`Ошибка внешнего API: ${apiResponse.status}`);
                    }

                    const apiData = await apiResponse.json();
                    urls.push(apiData.gameUrl);
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                     success: true,
                      urls: urls,
                      count:count

                     }));

            } catch (err) {
                console.error('Ошибка на бэкенде:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Не удалось получить данные' }));
            }
        });
        return;
    }

    let filePath = '.' + req.url;
    if (filePath === './') filePath = './index.html';

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'text/javascript'
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(404);
            res.end('404 Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });

});

server.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});