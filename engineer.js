// Проверка авторизации
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser || currentUser.role !== 'engineer') {
    window.location.href = 'index.html';
}

document.getElementById('userName').textContent = currentUser.fullName;

// Выход
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Получение геолокации
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                document.getElementById('latitude').value = position.coords.latitude.toFixed(6);
                document.getElementById('longitude').value = position.coords.longitude.toFixed(6);
                showNotification('Координаты определены!', 'success');
            },
            error => {
                showNotification('Не удалось получить координаты', 'error');
            }
        );
    } else {
        showNotification('Геолокация не поддерживается', 'error');
    }
}

// Показать уведомление
function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white ${type === 'success' ? 'bg-green-500' : 'bg-red-500'}`;
    notification.classList.remove('hidden');
    setTimeout(() => notification.classList.add('hidden'), 3000);
}

// Сохранение данных
document.getElementById('clientForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const services = Array.from(document.querySelectorAll('.services:checked')).map(cb => cb.value);
    const interests = Array.from(document.querySelectorAll('.interests:checked')).map(cb => cb.value);
    
    const clientData = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        engineer: currentUser.fullName,
        city: document.getElementById('city').value,
        address: document.getElementById('address').value,
        apartment: document.getElementById('apartment').value,
        phone: document.getElementById('phone').value,
        clientProfile: document.getElementById('clientProfile').value,
        currentServices: services,
        providerRating: document.getElementById('providerRating').value,
        interests: interests,
        contactTime: document.getElementById('contactTime').value,
        desiredPrice: document.getElementById('desiredPrice').value,
        notes: document.getElementById('notes').value,
        latitude: document.getElementById('latitude').value,
        longitude: document.getElementById('longitude').value
    };
    
    const records = JSON.parse(localStorage.getItem('clientRecords') || '[]');
    records.push(clientData);
    localStorage.setItem('clientRecords', JSON.stringify(records));
    
    showNotification('Данные успешно сохранены!', 'success');
    this.reset();
    loadRecentRecords();
});

// Загрузка последних записей
function loadRecentRecords() {
    const records = JSON.parse(localStorage.getItem('clientRecords') || '[]');
    const engineerRecords = records.filter(r => r.engineer === currentUser.fullName)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);
    
    const container = document.getElementById('recentRecords');
    
    if (engineerRecords.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-sm">Нет записей</p>';
        return;
    }
    
    container.innerHTML = engineerRecords.map(record => `
        <div class="border border-gray-200 rounded-lg p-3 hover:shadow-md transition">
            <div class="flex justify-between items-start mb-2">
                <div>
                    <p class="font-medium text-gray-800">${record.address}, кв. ${record.apartment}</p>
                    <p class="text-xs text-gray-500">${record.city}</p>
                </div>
                <span class="text-xs text-gray-400">${new Date(record.timestamp).toLocaleDateString()}</span>
            </div>
            ${record.interests.length > 0 ? `
                <div class="flex flex-wrap gap-1 mt-2">
                    ${record.interests.map(int => `<span class="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">${int}</span>`).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Загрузка при открытии страницы
loadRecentRecords();

// Создание тестовых данных при первом запуске
if (!localStorage.getItem('clientRecords')) {
    const testData = [
        {
            id: 1,
            timestamp: new Date().toISOString(),
            engineer: 'Тестовый Инженер',
            city: 'Махачкала',
            address: 'ул. Ленина, д. 10',
            apartment: '25',
            phone: '+79888888888',
            clientProfile: 'Женщина, 55 лет, домохозяйка',
            currentServices: ['Интернет', 'ТВ'],
            providerRating: '3',
            interests: ['Видеонаблюдение'],
            contactTime: '18:00-20:00',
            desiredPrice: '500',
            notes: 'Заинтересована в подключении видеонаблюдения',
            latitude: '42.9849',
            longitude: '47.5047'
        }
    ];
    localStorage.setItem('clientRecords', JSON.stringify(testData));
}