// Переключение между формами
function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginTab').classList.add('bg-white', 'text-purple-600', 'shadow');
    document.getElementById('loginTab').classList.remove('text-gray-600');
    document.getElementById('registerTab').classList.remove('bg-white', 'text-purple-600', 'shadow');
    document.getElementById('registerTab').classList.add('text-gray-600');
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('registerTab').classList.add('bg-white', 'text-purple-600', 'shadow');
    document.getElementById('registerTab').classList.remove('text-gray-600');
    document.getElementById('loginTab').classList.remove('bg-white', 'text-purple-600', 'shadow');
    document.getElementById('loginTab').classList.add('text-gray-600');
}

// Показать сообщение
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `mt-4 p-3 rounded-lg text-sm ${type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`;
    messageDiv.classList.remove('hidden');
    setTimeout(() => messageDiv.classList.add('hidden'), 3000);
}

// Вход
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        if (user.role === 'engineer') {
            window.location.href = 'engineer.html';
        } else if (user.role === 'admin') {
            window.location.href = 'admin.html';
        }
    } else {
        showMessage('Неверный логин или пароль', 'error');
    }
});

// Регистрация
document.getElementById('registerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;
    const fullName = document.getElementById('registerFullName').value;
    const role = document.getElementById('registerRole').value;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.username === username)) {
        showMessage('Пользователь с таким логином уже существует', 'error');
        return;
    }
    
    users.push({ username, password, fullName, role });
    localStorage.setItem('users', JSON.stringify(users));
    
    showMessage('Регистрация успешна! Войдите в систему', 'success');
    
    setTimeout(() => {
        showLogin();
        document.getElementById('registerForm').reset();
    }, 1500);
});

// Создание тестовых пользователей при первом запуске
if (!localStorage.getItem('users')) {
    const defaultUsers = [
        { username: 'engineer', password: '123', fullName: 'Тестовый Инженер', role: 'engineer' },
        { username: 'admin', password: '123', fullName: 'Тестовый Админ', role: 'admin' }
    ];
    localStorage.setItem('users', JSON.stringify(defaultUsers));
}