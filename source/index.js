require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const mysql = require("mysql2/promise");

const iframeReq = require('./iframe/req.js');
const mainReq = require('./main/req.js');

const PORT = process.env.PORT;
const HOST = process.env.HOST;

const db_name = process.env.DB_NAME;
const db_host = process.env.DB_HOST;
const db_port = process.env.DB_PORT;
const db_user = process.env.DB_USER;
const db_password = process.env.DB_PASSWORD;


const pool = mysql.createPool({
    host: db_host,
    user: db_user,
    port: db_port,
    database: db_name,
    password: db_password,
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

const server = http.createServer(async (req, res) => {
    console.log(req.url);
     
    const ismainReq = await mainReq(req, res, pool);
    if (ismainReq) return;

    const isiframeReq = await iframeReq(req, res, pool);
    if (isiframeReq) return;

    let filePath = './source/' + req.url;

    if (req.url === '/iframe') filePath = './source/iframe/index.html';
    if (req.url === '/main') filePath = './source/main/main.html';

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

server.listen(PORT, HOST, () => {
    console.log(`Сервер запущен: http://${HOST}:${PORT}`);
    console.log(`try server on http://${HOST}:${PORT}/iframe`);
});
