// Проверка авторизации
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser || currentUser.role !== 'admin') {
    window.location.href = 'index.html';
}

document.getElementById('userName').textContent = currentUser.fullName;

let allRecords = [];
let filteredRecords = [];
let charts = {};

// Выход
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Загрузка данных
function loadData() {
    allRecords = JSON.parse(localStorage.getItem('clientRecords') || '[]');
    filteredRecords = [...allRecords];
    updateStatistics();
    updateFilters();
    displayData();
}

// Обновление статистики
function updateStatistics() {
    document.getElementById('totalRecords').textContent = allRecords.length;
    
    const cities = new Set(allRecords.map(r => r.city));
    document.getElementById('totalCities').textContent = cities.size;
    
    const interested = allRecords.filter(r => r.interests && r.interests.length > 0).length;
    document.getElementById('totalInterested').textContent = interested;
    
    const ratings = allRecords.filter(r => r.providerRating).map(r => parseInt(r.providerRating));
    const avgRating = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '0';
    document.getElementById('avgRating').textContent = avgRating;
}

// Обновление фильтров
function updateFilters() {
    const cities = [...new Set(allRecords.map(r => r.city))];
    const citySelect = document.getElementById('filterCity');
    citySelect.innerHTML = '<option value="">Все города</option>' + 
        cities.map(city => `<option value="${city}">${city}</option>`).join('');
}

// Применение фильтров
function applyFilters() {
    const cityFilter = document.getElementById('filterCity').value;
    const addressFilter = document.getElementById('filterAddress').value.toLowerCase();
    const interestFilter = document.getElementById('filterInterest').value;
    
    filteredRecords = allRecords.filter(record => {
        const cityMatch = !cityFilter || record.city === cityFilter;
        const addressMatch = !addressFilter || record.address.toLowerCase().includes(addressFilter);
        const interestMatch = !interestFilter || (record.interests && record.interests.includes(interestFilter));
        
        return cityMatch && addressMatch && interestMatch;
    });
    
    displayData();
}

// Сброс фильтров
function resetFilters() {
    document.getElementById('filterCity').value = '';
    document.getElementById('filterAddress').value = '';
    document.getElementById('filterInterest').value = '';
    filteredRecords = [...allRecords];
    displayData();
}

// Отображение данных
function displayData() {
    const tbody = document.getElementById('dataTable');
    
    if (filteredRecords.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="px-6 py-4 text-center text-gray-500">Нет данных</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredRecords.map(record => `
        <tr class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${new Date(record.timestamp).toLocaleDateString()}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.city}</td>
            <td class="px-6 py-4 text-sm text-gray-900">${record.address}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.apartment}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${record.phone}</td>
            <td class="px-6 py-4 text-sm">
                ${record.interests && record.interests.length > 0 
                    ? record.interests.map(int => `<span class="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mr-1 mb-1">${int}</span>`).join('')
                    : '<span class="text-gray-400">Нет</span>'}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${record.providerRating ? '⭐'.repeat(parseInt(record.providerRating)) : '-'}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
                <button onclick="viewRecord(${record.id})" class="text-purple-600 hover:text-purple-900 font-medium">
                    Просмотр
                </button>
            </td>
        </tr>
    `).join('');
}

// Просмотр записи
function viewRecord(id) {
    const record = allRecords.find(r => r.id === id);
    if (!record) return;
    
    const modalContent = document.getElementById('modalContent');
    modalContent.innerHTML = `
        <div class="grid grid-cols-2 gap-4">
            <div><strong>Дата:</strong> ${new Date(record.timestamp).toLocaleString()}</div>
            <div><strong>Инженер:</strong> ${record.engineer}</div>
            <div><strong>Город:</strong> ${record.city}</div>
            <div><strong>Адрес:</strong> ${record.address}</div>
            <div><strong>Квартира:</strong> ${record.apartment}</div>
            <div><strong>Телефон:</strong> ${record.phone}</div>
            <div class="col-span-2"><strong>Портрет клиента:</strong> ${record.clientProfile || '-'}</div>
            <div class="col-span-2">
                <strong>Текущие услуги:</strong> 
                ${record.currentServices && record.currentServices.length > 0 ? record.currentServices.join(', ') : 'Нет'}
            </div>
            <div><strong>Оценка провайдера:</strong> ${record.providerRating ? '⭐'.repeat(parseInt(record.providerRating)) : '-'}</div>
            <div><strong>Желаемая цена:</strong> ${record.desiredPrice ? record.desiredPrice + ' руб/мес' : '-'}</div>
            <div class="col-span-2">
                <strong>Интересы:</strong> 
                ${record.interests && record.interests.length > 0 ? record.interests.join(', ') : 'Нет'}
            </div>
            <div class="col-span-2"><strong>Удобное время:</strong> ${record.contactTime || '-'}</div>
            <div class="col-span-2"><strong>GPS:</strong> ${record.latitude && record.longitude ? `${record.latitude}, ${record.longitude}` : '-'}</div>
            <div class="col-span-2">
                <strong>Примечание:</strong><br>
                <p class="mt-1 text-gray-700">${record.notes || 'Нет'}</p>
            </div>
        </div>
    `;
    
    document.getElementById('viewModal').classList.remove('hidden');
}

// Закрыть модальное окно
function closeModal() {
    document.getElementById('viewModal').classList.add('hidden');
}

// Экспорт в Excel
function exportToExcel() {
    const data = filteredRecords.map(record => ({
        'Дата': new Date(record.timestamp).toLocaleString(),
        'Инженер': record.engineer,
        'Город': record.city,
        'Адрес': record.address,
        'Квартира': record.apartment,
        'Телефон': record.phone,
        'Портрет клиента': record.clientProfile || '',
        'Текущие услуги': record.currentServices ? record.currentServices.join(', ') : '',
        'Оценка провайдера': record.providerRating || '',
        'Интересы': record.interests ? record.interests.join(', ') : '',
        'Удобное время': record.contactTime || '',
        'Желаемая цена': record.desiredPrice || '',
        'GPS (широта)': record.latitude || '',
        'GPS (долгота)': record.longitude || '',
        'Примечание': record.notes || ''
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Клиенты');
    
    const fileName = `clients_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

// Показать/скрыть графики
function toggleCharts() {
    const section = document.getElementById('chartsSection');
    if (section.classList.contains('hidden')) {
        section.classList.remove('hidden');
        createCharts();
    } else {
        section.classList.add('hidden');
    }
}

// Создание графиков
function createCharts() {
    // График интересов
    const interestCounts = {};
    allRecords.forEach(record => {
        if (record.interests) {
            record.interests.forEach(interest => {
                interestCounts[interest] = (interestCounts[interest] || 0) + 1;
            });
        }
    });
    
    if (charts.interest) charts.interest.destroy();
    charts.interest = new Chart(document.getElementById('interestChart'), {
        type: 'bar',
        data: {
            labels: Object.keys(interestCounts),
            datasets: [{
                label: 'Количество заинтересованных',
                data: Object.values(interestCounts),
                backgroundColor: 'rgba(124, 58, 237, 0.6)',
                borderColor: 'rgba(124, 58, 237, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // График оценок
    const ratingCounts = [0, 0, 0, 0, 0];
    allRecords.forEach(record => {
        if (record.providerRating) {
            ratingCounts[parseInt(record.providerRating) - 1]++;
        }
    });
    
    if (charts.rating) charts.rating.destroy();
    charts.rating = new Chart(document.getElementById('ratingChart'), {
        type: 'doughnut',
        data: {
            labels: ['1 звезда', '2 звезды', '3 звезды', '4 звезды', '5 звезд'],
            datasets: [{
                data: ratingCounts,
                backgroundColor: [
                    'rgba(239, 68, 68, 0.6)',
                    'rgba(251, 146, 60, 0.6)',
                    'rgba(250, 204, 21, 0.6)',
                    'rgba(34, 197, 94, 0.6)',
                    'rgba(59, 130, 246, 0.6)'
                ]
            }]
        },
        options: {
            responsive: true
        }
    });
}

// Загрузка данных при открытии страницы
loadData();