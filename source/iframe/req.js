const session_uuid = process.env.SESSION_UUID;
const X_Api_Key = process.env.X_API_KEY;
const X_Real_IP = process.env.X_REAL_IP || '127.0.0.1';

async function iframeReq(req, res, pool) {
    
if (req.method === 'POST' && req.url === '/get-game-name') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
        try {
            const parsedBody = JSON.parse(body);
            const aggregator = parsedBody.aggregator !== undefined ? parsedBody.aggregator : 19;

            const [idsResult] = await pool.query(
                "SELECT games_providers.id, games_providers.name FROM games JOIN games_providers ON games.provider_id = games_providers.id WHERE games.aggregator = ? AND games.`status` = 1 GROUP BY games.provider_id",
                [aggregator]
            );

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                success: true,
                providers: idsResult
            }));
        } catch (err) {
            console.error('Ошибка на бэкенде (get-game-name):', err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Не удалось получить провайдеров' }));
        }
    });
    return true;
}

if (req.method === 'POST' && req.url === '/get-game-count') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', async () => {
            try {
                const parsedBody = JSON.parse(body);
                const providerId = parsedBody.providerId || 1001;
                const aggregator = parsedBody.aggregator !== undefined ? parsedBody.aggregator : 19;

                const [countResult] = await pool.query(
                    "SELECT COUNT(*) FROM games WHERE provider_id = ? AND aggregator = ? AND `status` = 1",
                    [providerId, aggregator]
                );
                const count = countResult[0]['COUNT(*)'];

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    count: count
                }));
            } catch (err) {
                console.error('Ошибка на бэкенде (count):', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Не удалось получить количество' }));
            }
        });
        return true;
    }

if (req.method === 'POST' && req.url === '/get-game-urls') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', async () => {
            try {
                const parsedBody = JSON.parse(body);
                const providerId = parsedBody.providerId || 1001;
                const aggregator = parsedBody.aggregator !== undefined ? parsedBody.aggregator : 19;

                const [results] = await pool.query(
                    "SELECT id FROM games WHERE provider_id = ? AND aggregator = ? AND `status` = 1",
                    [providerId, aggregator]
                );

                const gameIds = results.map(row => row.id);
                const urls = [];

                for (const gameId of gameIds) {
                    const formData = new URLSearchParams();
                    formData.append('session-uuid', session_uuid);
                    formData.append('game-id', gameId);
                    formData.append('device', '0');

                    console.log(formData.toString());

                    const apiResponse = await fetch('http://dgs.infra.work:777/game', {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/x-www-form-urlencoded',
                            'X-Real-IP': X_Real_IP,
                            'X-Api-Key': X_Api_Key
                        },
                        body: formData.toString()
                    });

                    if (!apiResponse.ok) {
                        throw new Error(`Ошибка внешнего API: ${apiResponse.status}`);
                    }

                    const apiData = await apiResponse.json();
                    urls.push(apiData.gameUrl);
                    console.log(apiData.gameUrl);
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    urls: urls
                }));
            } catch (err) {
                console.error('Ошибка на бэкенде (urls):', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Не удалось получить ссылки' }));
            }
        });
        return true;
    }

    return false; 
}

module.exports = iframeReq;
