
async function mainReq(req, res, pool) {
    
    if (req.method === 'POST' && req.url === '/get-transaction-id') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
        try {
            const parsedBody = JSON.parse(body);
            const userId = (parsedBody.userId && parsedBody.userId !== '') ? parsedBody.userId : 25;

            const [IdsUsers] = await pool.query(
                "SELECT id FROM transactions WHERE user_id = ?",
                [userId]
            );

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                success: true,
                userId: IdsUsers
            }));
        } catch (err) {
            console.error('Ошибка на бэкенде (get-game-name):', err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Не удалось получить провайдеров' }));
        }
    });
    return true;
}

    return false; 
}

module.exports = mainReq;
