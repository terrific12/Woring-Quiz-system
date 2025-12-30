// admin-auth-simple.js - Simple Admin Authentication
document.addEventListener('DOMContentLoaded', initAdminAuth);

const ADMIN_KEY = 'quiz_admin_user';

function initAdminAuth() {
    // Check if we're on admin login page
    if (window.location.pathname.includes('admin-login')) {
        initAdminLoginPage();
    }

    // Check if we need to protect an admin page
    if (window.location.pathname.includes('admin-dashboard') ||
        window.location.pathname.includes('add-quiz')) {
        protectAdminPage();
    }
}

function initAdminLoginPage() {
    const loginBtn = document.getElementById('loginButton');
    if (loginBtn) {
        loginBtn.addEventListener('click', handleAdminLogin);
    }

    // Create default admin if none exists
    createDefaultAdmin();

    // Redirect if already logged in as admin
    if (getCurrentAdmin()) {
        window.location.href = 'admin-dashboard.html';
    }
}

function createDefaultAdmin() {
    const adminUser = {
        id: 'admin_1',
        username: 'admin',
        password: 'admin123',
        fullname: 'Administrator',
        role: 'admin',
        createdAt: new Date().toISOString()
    };

    // Save to localStorage if not exists
    if (!localStorage.getItem('quiz_admins')) {
        localStorage.setItem('quiz_admins', JSON.stringify([adminUser]));
    }
}

function handleAdminLogin() {
    const username = getInputValue('username');
    const password = getInputValue('password');

    if (!username || !password) {
        showMessage('Please enter both username and password!', 'error');
        return;
    }

    const admins = JSON.parse(localStorage.getItem('quiz_admins') || '[]');
    const admin = admins.find(a =>
        a.username === username &&
        a.password === password &&
        a.role === 'admin'
    );

    if (admin) {
        localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
        showMessage('Admin login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'admin-dashboard.html';
        }, 1000);
    } else {
        showMessage('Invalid admin credentials!', 'error');
    }
}

function protectAdminPage() {
    if (!getCurrentAdmin()) {
        window.location.href = 'admin-login.html';
    }
}

function getCurrentAdmin() {
    const adminJson = localStorage.getItem(ADMIN_KEY);
    return adminJson ? JSON.parse(adminJson) : null;
}

function getInputValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : '';
}

function showMessage(text, type) {
    const messageElement = document.getElementById('login-message');

    if (messageElement) {
        messageElement.textContent = text;
        messageElement.className = `message-area message-${type}`;
    }
}

// Navigation functions
window.logoutAdmin = function() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem(ADMIN_KEY);
        window.location.href = 'index.html';
    }
};

window.goToHome = function() {
    window.location.href = 'index.html';
};