// admin-login.js - Clean & Functional Login/Logout System

// Admin credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initApp);

// Main initialization function
function initApp() {
    // Check current page type and initialize accordingly
    if (isLoginPage()) {
        initLoginPage();
    } else if (isProtectedPage()) {
        checkAuth();
    }

    // Always setup logout buttons
    setupLogoutButtons();
}

// Check if current page is login page
function isLoginPage() {
    return !!document.getElementById('login-message');
}

// Check if current page requires authentication
function isProtectedPage() {
    const path = window.location.pathname;
    return path.includes('admin-dashboard') || path.includes('add-quiz');
}

// Initialize login page
function initLoginPage() {
    // Redirect if already logged in
    if (isLoggedIn()) {
        redirectToDashboard();
        return;
    }

    setupLoginForm();
}

// Setup login form event listeners
function setupLoginForm() {
    const loginBtn = document.getElementById('loginButton') || document.querySelector('.btn.primary');

    if (loginBtn) {
        loginBtn.addEventListener('click', handleLogin);
    }

    // Enter key support
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleLogin();
        });
    }
}

// Handle login form submission
function handleLogin(e) {
    if (e) e.preventDefault();

    const username = getInputValue('username');
    const password = getInputValue('password');

    clearMessage();

    if (!username || !password) {
        showMessage('Please enter both username and password.', 'error');
        return;
    }

    if (validateCredentials(username, password)) {
        loginSuccess(username);
    } else {
        showMessage('Invalid username or password.', 'error');
    }
}

// Get input value by ID
function getInputValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : '';
}

// Validate credentials
function validateCredentials(username, password) {
    return username === ADMIN_CREDENTIALS.username &&
        password === ADMIN_CREDENTIALS.password;
}

// Handle successful login
function loginSuccess(username) {
    setUserSession(username);
    showMessage('Login successful! Redirecting...', 'success');

    setTimeout(redirectToDashboard, 1000);
}

// Set user session in localStorage
function setUserSession(username) {
    localStorage.setItem('adminLoggedIn', 'true');
    localStorage.setItem('adminUsername', username);
}

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('adminLoggedIn') === 'true';
}

// Check authentication for protected pages
function checkAuth() {
    if (!isLoggedIn()) {
        redirectToLogin();
        return false;
    }

    updateWelcomeMessage();
    return true;
}

// Update welcome message on dashboard
function updateWelcomeMessage() {
    const welcomeElement = document.querySelector('.admin-welcome h2');
    if (welcomeElement) {
        const username = localStorage.getItem('adminUsername') || 'Admin';
        welcomeElement.textContent = `Welcome, ${username}!`;
    }
}

// Setup logout buttons
function setupLogoutButtons() {
    const logoutButtons = document.querySelectorAll('a.btn.danger');

    logoutButtons.forEach(button => {
        button.addEventListener('click', handleLogout);
    });
}

// Handle logout button click
function handleLogout(e) {
    e.preventDefault();

    if (confirm('Are you sure you want to logout?')) {
        clearUserSession();
        redirectToLogin();
    }
}

// Clear user session
function clearUserSession() {
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminUsername');
}

// Redirect functions
function redirectToDashboard() {
    window.location.href = 'admin-dashboard.html';
}

function redirectToLogin() {
    window.location.href = 'admin-login.html';
}

// Message functions
function showMessage(text, type) {
    const messageArea = document.getElementById('login-message');
    if (!messageArea) return;

    messageArea.textContent = text;
    messageArea.className = `message-area message-${type}`;
}

function clearMessage() {
    const messageArea = document.getElementById('login-message');
    if (messageArea) {
        messageArea.textContent = '';
        messageArea.className = 'message-area';
    }
}

// Global functions for HTML onclick attributes
window.goToQuiz = function(e) {
    if (e) e.preventDefault();
    window.location.href = 'index.html';
    return false;
};