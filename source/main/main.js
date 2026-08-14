const userIdInput = document.getElementById('user_id');
const authButtons = document.querySelectorAll('.authBtn');
const selectElement = document.getElementById('my-select');

authButtons.forEach(button => {
    button.addEventListener('click', async () => {
        const clickedCat = button.getAttribute('data-cat-id');
        const userId = userIdInput.value ? Number(userIdInput.value) : 25;

        if (clickedCat === 'cat_toothbrush') {
            const userAgreed = confirm('Очистить все поля?');
            if (userAgreed) {
                userIdInput.value = '';
                selectElement.innerHTML = '<option value="">transaction_id</option>';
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

                if (data.success && data.userId) {
                    selectElement.innerHTML = '<option value="">transaction_id</option>';

                    data.userId.forEach((item) => {
                        const option = document.createElement('option');
                        option.value = item.id;
                        option.textContent = item.id;
                        selectElement.appendChild(option);
                    });
                    console.log('Список провайдеров обновлен');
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
