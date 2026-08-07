const http = require('http');
const fs = require('fs');
const path = require('path');
const mysql = require("mysql2");

const PORT = 3000;

let iframeSources = [];

function addNewSource(url) {
    if (url && !iframeSources.includes(url)) {
        iframeSources.push(url);
    }
}

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    database: "my_database",
    password: "!Amur1311"
});

connection.connect(function (err) {
    if (err) {
        return console.error("Ошибка: " + err.message);
    }
    else {
        console.log("Подключение к серверу MySQL успешно установлено");
    }
});

const server = http.createServer((req, res) => {


    if (req.method === 'POST' && req.url === '/get-game-url') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const parsedBody = JSON.parse(body)
                const catId = parsedBody.catId;

                connection.query("SELECT id FROM games WHERE provider_id = 232 AND aggregator = 9 AND `status` = 1",
                    function (err, results, fields) {
                        console.log(results);
                    });

                connection.end(function (err) {
                    if (err) {
                        return console.log("Ошибка: " + err.message);
                    }
                    console.log("Подключение закрыто");
                }); 

                const GAME_IDS = {
                    'cat_orange': "8729",
                    'cat_funny': '8669',
                    'cat_owl': '8689',
                    'cat_toothbrush': '8696'
                };

                const targetGameId = GAME_IDS[catId] || '8815';

                const formData = new URLSearchParams();
                formData.append('session-uuid', 'd400b467-8998-4580-8a87-7218b61fae3a');
                formData.append('game-id', targetGameId);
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

                console.log(apiData)
                let targetUrl = apiData.gameUrl;
                

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    url: targetUrl
                }));

            } catch (err) {
                console.error('Ошибка на бэкенде:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Не удалось получить игру от внешнего API' }));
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
