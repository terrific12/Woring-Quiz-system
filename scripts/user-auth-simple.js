// user-auth.js - Complete Authentication System (Users & Admins)
document.addEventListener('DOMContentLoaded', initAuthSystem);

// Storage keys
const USERS_KEY = 'quiz_system_users';
const CURRENT_USER_KEY = 'current_quiz_user';
const RESULTS_KEY = 'quiz_system_results';
const QUIZZES_KEY = 'quiz_system_quizzes';

// Initialize authentication system
function initAuthSystem() {
    // Initialize sample data if needed
    initSampleData();

    // Check current page and initialize accordingly
    if (document.getElementById('register-message')) {
        initRegisterPage();
    } else if (document.getElementById('login-message')) {
        if (window.location.pathname.includes('admin-login')) {
            initAdminLoginPage();
        } else {
            initUserLoginPage();
        }
    }

    // Update UI based on login status
    updateAuthUI();
}

// Initialize sample data
function initSampleData() {
    // Create sample users if none exist
    if (!localStorage.getItem(USERS_KEY)) {
        const sampleUsers = [{
                id: 'user_1',
                fullname: 'Demo User',
                email: 'demo@example.com',
                username: 'demo',
                password: 'demo123',
                role: 'user',
                createdAt: new Date().toISOString()
            },
            {
                id: 'admin_1',
                fullname: 'Admin User',
                email: 'admin@example.com',
                username: 'admin',
                password: 'admin123',
                role: 'admin',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem(USERS_KEY, JSON.stringify(sampleUsers));
    }

    // Create sample quizzes if none exist
    if (!localStorage.getItem(QUIZZES_KEY)) {
        const sampleQuizzes = [{
            id: 'quiz_1',
            title: 'General Knowledge',
            description: 'Test your general knowledge with basic questions',
            category: 'General',
            questions: [{
                    id: 'q1',
                    text: 'What is the capital of France?',
                    options: ['London', 'Berlin', 'Paris', 'Madrid'],
                    correctAnswer: 2
                },
                {
                    id: 'q2',
                    text: 'Which planet is known as the Red Planet?',
                    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
                    correctAnswer: 1
                }
            ],
            createdAt: new Date().toISOString()
        }];
        localStorage.setItem(QUIZZES_KEY, JSON.stringify(sampleQuizzes));
    }
}

// Initialize registration page
function initRegisterPage() {
    const registerBtn = document.getElementById('registerButton');
    if (registerBtn) {
        registerBtn.addEventListener('click', handleRegister);
    }

    // Redirect if already logged in
    if (isLoggedIn()) {
        redirectToDashboard();
    }
}

// Initialize user login page
function initUserLoginPage() {
    const loginBtn = document.getElementById('userLoginButton') || document.getElementById('loginButton');
    if (loginBtn) {
        loginBtn.addEventListener('click', handleUserLogin);
    }

    // Enter key support
    const passwordInput = document.getElementById('password') || document.getElementById('login-password');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleUserLogin();
        });
    }

    // Redirect if already logged in
    if (isLoggedIn()) {
        redirectToDashboard();
    }
}

// Initialize admin login page
function initAdminLoginPage() {
    const loginBtn = document.getElementById('loginButton');
    if (loginBtn) {
        loginBtn.addEventListener('click', handleAdminLogin);
    }

    // Enter key support
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleAdminLogin();
        });
    }

    // Redirect if already logged in as admin
    if (isAdminLoggedIn()) {
        window.location.href = 'admin-dashboard.html';
    }
}

// Handle user registration
function handleRegister() {
    const fullname = getInputValue('fullname');
    const email = getInputValue('email');
    const username = getInputValue('username');
    const password = getInputValue('password');
    const confirmPassword = getInputValue('confirm-password');

    // Validation
    if (!fullname || !email || !username || !password || !confirmPassword) {
        showMessage('Please fill in all fields!', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Password must be at least 6 characters!', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Passwords do not match!', 'error');
        return;
    }

    if (!validateEmail(email)) {
        showMessage('Please enter a valid email address!', 'error');
        return;
    }

    // Check if user already exists
    if (userExists(email, username)) {
        showMessage('User with this email or username already exists!', 'error');
        return;
    }

    // Register user
    const user = {
        id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        fullname: fullname,
        email: email,
        username: username,
        password: password, // Note: In production, hash passwords!
        role: 'user',
        createdAt: new Date().toISOString()
    };

    if (registerUser(user)) {
        // Auto login after registration
        loginUser(user);
        showMessage('Registration successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'user-dashboard.html';
        }, 1500);
    } else {
        showMessage('Registration failed. Please try again.', 'error');
    }
}

// Handle user login
function handleUserLogin() {
    const usernameOrEmail = getInputValue('login-username') || getInputValue('username');
    const password = getInputValue('login-password') || getInputValue('password');

    if (!usernameOrEmail || !password) {
        showMessage('Please enter both username/email and password!', 'error');
        return;
    }

    const user = authenticateUser(usernameOrEmail, password);

    if (user) {
        if (user.role === 'admin') {
            showMessage('Please use admin login page for admin accounts', 'error');
            return;
        }

        loginUser(user);
        showMessage('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'user-dashboard.html';
        }, 1000);
    } else {
        showMessage('Invalid username/email or password!', 'error');
    }
}

// Handle admin login
function handleAdminLogin() {
    const username = getInputValue('username');
    const password = getInputValue('password');

    if (!username || !password) {
        showMessage('Please enter both username and password!', 'error');
        return;
    }

    const user = authenticateUser(username, password);

    if (user && user.role === 'admin') {
        loginUser(user);
        showMessage('Admin login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'admin-dashboard.html';
        }, 1000);
    } else {
        showMessage('Invalid admin credentials!', 'error');
    }
}

// Register new user
function registerUser(user) {
    try {
        const users = getUsers();
        users.push(user);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        return true;
    } catch (error) {
        console.error('Registration error:', error);
        return false;
    }
}

// Authenticate user
function authenticateUser(usernameOrEmail, password) {
    const users = getUsers();
    return users.find(user =>
        (user.email === usernameOrEmail || user.username === usernameOrEmail) &&
        user.password === password
    );
}

// Login user (set session)
function loginUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

// Logout user
function logoutUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = 'index.html';
}

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem(CURRENT_USER_KEY) !== null;
}

// Check if admin is logged in
function isAdminLoggedIn() {
    const user = getCurrentUser();
    return user && user.role === 'admin';
}

// Get current user
function getCurrentUser() {
    const userJson = localStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
}

// Check if user exists
function userExists(email, username) {
    const users = getUsers();
    return users.some(user => user.email === email || user.username === username);
}

// Get all users
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

// Show message
function showMessage(text, type) {
    const messageElement = document.getElementById('register-message') ||
        document.getElementById('login-message');

    if (messageElement) {
        messageElement.textContent = text;
        messageElement.className = `message-area message-${type}`;
    }
}

// Get input value by ID
function getInputValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : '';
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Update UI based on auth status
function updateAuthUI() {
    const user = getCurrentUser();

    // Update welcome message on dashboard
    const welcomeElement = document.getElementById('welcome-message');
    if (welcomeElement && user) {
        welcomeElement.textContent = `Welcome, ${user.fullname.split(' ')[0]}!`;
    }

    // Update navigation
    updateNavigation();
}

// Update navigation links
function updateNavigation() {
    const user = getCurrentUser();
    const navLinks = document.querySelector('.nav-in-header');

    if (!navLinks) return;

    if (user) {
        if (user.role === 'admin') {
            navLinks.innerHTML = `
                <a href="index.html">Home</a>
                <a href="admin-dashboard.html">Dashboard</a>
                <a href="#" onclick="logout()" class="btn danger">Logout</a>
            `;
        } else {
            navLinks.innerHTML = `
                <a href="index.html">Home</a>
                <a href="user-dashboard.html">Dashboard</a>
                <a href="quiz-list.html">Take Quiz</a>
                <a href="#" onclick="logout()" class="btn danger">Logout</a>
            `;
        }
    } else {
        navLinks.innerHTML = `
            <a href="user-login.html">User Login</a>
            <a href="user-register.html">Register</a>
            <a href="admin-login.html">Admin Login</a>
        `;
    }
}

// Redirect to appropriate dashboard
function redirectToDashboard() {
    const user = getCurrentUser();
    if (!user) return;

    if (user.role === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else {
        window.location.href = 'user-dashboard.html';
    }
}

// Navigation functions
window.goToRegister = function(e) {
    if (e) e.preventDefault();
    window.location.href = 'user-register.html';
    return false;
};

window.goToLogin = function(e) {
    if (e) e.preventDefault();
    window.location.href = 'user-login.html';
    return false;
};

window.goToAdminLogin = function(e) {
    if (e) e.preventDefault();
    window.location.href = 'admin-login.html';
    return false;
};

window.goToHome = function(e) {
    if (e) e.preventDefault();
    window.location.href = 'index.html';
    return false;
};

window.logout = function(e) {
    if (e) e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
        logoutUser();
    }
    return false;
};

// Make functions available globally
window.getCurrentUser = getCurrentUser;
window.isLoggedIn = isLoggedIn;
window.isAdminLoggedIn = isAdminLoggedIn;