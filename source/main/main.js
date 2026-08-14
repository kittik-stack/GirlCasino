let currentUserTransactions = [];

const userIdInput = document.getElementById('user_id');
const authButtons = document.querySelectorAll('.authBtn');
const selectElement = document.getElementById('my-select');

const tableContainer = document.getElementById('transaction-table-container');
const tableBody = document.getElementById('table-body');

authButtons.forEach(button => {
    button.addEventListener('click', async () => {
        const clickedCat = button.getAttribute('data-cat-id');
        const userId = userIdInput.value ? Number(userIdInput.value) : 25;

        if (clickedCat === 'cat_toothbrush') {
            const userAgreed = confirm('Очистить все поля?');
            if (userAgreed) {
                userIdInput.value = '';
                selectElement.innerHTML = '<option value="">transaction_id</option>';
                currentUserTransactions = [];
                if (tableBody) tableBody.innerHTML = '';
                if (tableContainer) tableContainer.style.display = 'none';
            }
            return;
        }

        if (clickedCat === 'cat_orange') {
            if (!userIdInput.value) {
                alert('Укажите id пользователя.');
                return;
            }

            const request = {
                catId: clickedCat,
                clientTimestamp: Date.now(),
                project: "easyrocket",
                userId: userId,
            };

            try {
                authButtons.forEach(btn => btn.style.opacity = '0.5');

                const responseID = await fetch('/get-transaction-id', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(request)
                });

                if (!responseID.ok) throw new Error('Ошибка сервера при получении ID');
                const data = await responseID.json();

                if (data.success && data.transactions) {
                    currentUserTransactions = data.transactions;
                    selectElement.innerHTML = '<option value="">transaction_id</option>';

                    const uniqueTransactionIds = [...new Set(data.transactions.map(item => item.transaction))];

                    uniqueTransactionIds.forEach((transactionId) => {
                        if (transactionId) {
                            const option = document.createElement('option');
                            option.value = transactionId;
                            option.textContent = transactionId;
                            selectElement.appendChild(option);
                        }
                    });
                }



            } catch (error) {
                console.error('Ошибка отправки запроса к Node.js:', error);
                alert('Не удалось получить данные от бэкенда.');
            } finally {
                authButtons.forEach(btn => btn.style.opacity = '1');
            }
        }
    });
});

selectElement.addEventListener('change', (event) => {
    const selectedTransactionId = event.target.value;
    
    if (!selectedTransactionId) {
        tableContainer.style.display = 'none';
        tableBody.innerHTML = '';
        return;
    }

    const foundRow = currentUserTransactions.find(item => String(item.transaction) === String(selectedTransactionId));
    if (!foundRow) return;
    const targetRoundId = foundRow.round;
    const relatedRows = currentUserTransactions.filter(item => item.round === targetRoundId);

    tableBody.innerHTML = '';

    const totalRowsForRound = relatedRows.length;

    relatedRows.forEach((row, index) => {
        const tr = document.createElement('tr');

        if (index === 0) {
            tr.innerHTML = `
                <td rowspan="${totalRowsForRound}">${row.round}</td>
                <td>${row.operation}</td>
                <td>${row.transaction}</td>
            `;
        } else {
            tr.innerHTML = `
                <td>${row.operation}</td>
                <td>${row.transaction}</td>
            `;
        }
        
        tableBody.appendChild(tr);
    });

    tableContainer.style.display = 'block';
});


