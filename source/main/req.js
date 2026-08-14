
async function mainReq(req, res, pool) {

    if (req.method === 'POST' && req.url === '/get-transaction-id') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', async () => {
            try {
                const parsedBody = JSON.parse(body);
                const userId = (parsedBody.userId && parsedBody.userId !== '') ? parsedBody.userId : 25;

                const [transactionsData] = await pool.query(
                    `SELECT 
                gbx_round.id AS round, 
                gbx_operation.id AS operation, 
                gbx_transaction.id AS transaction, 
                gbx_round.users_id 
                FROM gbx_round 
                JOIN gbx_operation ON gbx_round.id = gbx_operation.gbx_round_id
                JOIN gbx_transaction ON gbx_operation.id = gbx_transaction.gbx_operation_id
                WHERE gbx_round.users_id = ?
                ORDER BY gbx_round.id`,
                    [userId]
                );

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    transactions: transactionsData
                }));
            } catch (err) {
                console.error('Ошибка на бэкенде (get-transaction-id):', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Не удалось получить данные транзакций' }));
            }
        });
        return true;
    }

    return false;
}

module.exports = mainReq;
