const container = document.getElementById('frames-container');
const authButtons = document.querySelectorAll('.authBtn');
const selectElement = document.getElementById('my-select');
const aggregatorInput = document.getElementById('aggregator');

function renderFrames(urls) {
    container.innerHTML = '';

    urls.forEach((url) => {
        const iframe = document.createElement('iframe');
        iframe.src = url;
        container.appendChild(iframe);
    });
}

authButtons.forEach(button => {
    button.addEventListener('click', async () => {
        const clickedCat = button.getAttribute('data-cat-id');

        if (clickedCat === 'cat_toothbrush') {
            const userAgreed = confirm('Очистить все поля и фреймы?');
            if (userAgreed) {
                aggregatorInput.value = '';
                container.innerHTML = '';
                selectElement.innerHTML = '<option value="">provider_id</option>';
                console.log('Поля очищены.');
            }
            return;
        }

        const providerId = selectElement.value ? Number(selectElement.value) : 1001;
        const aggregator = aggregatorInput.value ? Number(aggregatorInput.value) : 19;

        const request = {
            catId: clickedCat,
            clientTimestamp: Date.now(),
            project: "easyrocket",
            providerId: providerId,
            aggregator: aggregator
        };

        try {
            authButtons.forEach(btn => btn.style.opacity = '0.5');

            if (clickedCat === 'cat_orange') {
                if (!aggregatorInput.value) {
                    alert('Укажите номер агрегатора.');
                    return;
                }

                const responseID = await fetch('/get-game-name', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(request)
                });

                if (!responseID.ok) throw new Error('Ошибка сервера при получении имен');
                const data = await responseID.json();

                if (data.success && data.providers) {
                    selectElement.innerHTML = '<option value="">provider_id</option>';

                    data.providers.forEach((item) => {
                        const option = document.createElement('option');
                        option.value = item.id;
                        option.textContent = item.name;
                        selectElement.appendChild(option);
                    });
                    console.log('Список провайдеров успешно обновлен!');
                }

                return;
            }

            const response = await fetch('/get-game-count', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request)
            });

            if (!response.ok) throw new Error('Ошибка сервера');

            const countData = await response.json();

            if (clickedCat === 'cat_owl') {
                const userAgreed = confirm(`Буде загружено ${countData.count} игр. Хотите запустить?`);
                if (!userAgreed) {
                    console.log('Пользователь отменил загрузку.');
                    return;
                }
            }

            const urlsResponse = await fetch('/get-game-urls', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request)
            });

            if (!urlsResponse.ok) throw new Error('Ошибка сервера при получении ссылок');
            const urlsData = await urlsResponse.json();

            if (urlsData.urls && urlsData.urls.length > 0) {
                renderFrames(urlsData.urls);
            } else {
                alert('Бэкенд не вернул ссылки на игры (массив пуст)');
            }
        } catch (error) {
            console.error('Ошибка отправки запроса к Node.js:', error);
            alert('Не удалось получить данные от бэкенда.');
        } finally {
            authButtons.forEach(btn => btn.style.opacity = '1');
        }
    });
});