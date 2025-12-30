// user-dashboard.js - User Dashboard Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'user-login.html';
        return;
    }

    // Load user dashboard data
    loadUserDashboard();
    loadAvailableQuizzes();
});

// Load user dashboard data
function loadUserDashboard() {
    const user = getCurrentUser();
    if (!user) return;

    // Load user quiz results
    const resultsKey = `user_quiz_results_${user.id}`;
    const quizResults = JSON.parse(localStorage.getItem(resultsKey) || '[]');

    // Update stats
    updateUserStats(quizResults);

    // Update recent activity
    updateRecentActivity(quizResults);
}

// Update user statistics
function updateUserStats(results) {
    const quizCount = results.length;
    const avgScore = quizCount > 0 ?
        Math.round(results.reduce((sum, r) => sum + r.score, 0) / quizCount) : 0;
    const bestScore = quizCount > 0 ?
        Math.max(...results.map(r => r.score)) : 0;

    // Update DOM elements
    document.getElementById('quiz-count').textContent = quizCount;
    document.getElementById('avg-score').textContent = avgScore + '%';
    document.getElementById('best-score').textContent = bestScore + '%';

    // Simple rank calculation
    if (quizCount === 0) {
        document.getElementById('user-rank').textContent = '#-';
    } else if (avgScore >= 90) {
        document.getElementById('user-rank').textContent = '#1';
    } else if (avgScore >= 70) {
        document.getElementById('user-rank').textContent = '#2';
    } else if (avgScore >= 50) {
        document.getElementById('user-rank').textContent = '#3';
    } else {
        document.getElementById('user-rank').textContent = '#4';
    }
}

// Update recent activity
function updateRecentActivity(results) {
    const activityList = document.getElementById('activity-list');

    if (results.length === 0) {
        activityList.innerHTML = '<div class="no-activity">No recent activity. Take your first quiz!</div>';
        return;
    }

    // Sort by date (newest first) and take latest 5
    const recentResults = [...results]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    activityList.innerHTML = recentResults.map(result => `
        <div class="activity-item">
            <div class="activity-icon">Q</div>
            <div class="activity-details">
                <div class="activity-text">Completed "${result.quizTitle}"</div>
                <div class="activity-time">Score: ${result.score}% | ${formatDate(result.date)}</div>
            </div>
        </div>
    `).join('');
}

// Load available quizzes
function loadAvailableQuizzes() {
    const quizGrid = document.getElementById('quiz-grid');

    // Get quizzes from localStorage
    const completedQuizzes = JSON.parse(localStorage.getItem('completedQuizzes') || '[]');

    if (completedQuizzes.length === 0) {
        quizGrid.innerHTML = `
            <div class="no-quizzes">
                <p>No quizzes available yet</p>
                <p>Check back later or contact admin</p>
            </div>
        `;
        return;
    }

    // Create quiz cards
    quizGrid.innerHTML = completedQuizzes.map(quiz => `
        <div class="quiz-card" onclick="takeQuiz('${quiz.title}')">
            <h4>${quiz.title}</h4>
            <p>${quiz.description || 'Test your knowledge'}</p>
            <div class="quiz-meta">
                <span>${quiz.questions.length} questions</span>
                <span>${quiz.category || 'General'}</span>
            </div>
            <span class="quiz-tag">Take Quiz</span>
        </div>
    `).join('');
}

// Take quiz function
function takeQuiz(quizTitle) {
    const user = getCurrentUser();
    if (!user) {
        alert('Please login to take quizzes');
        window.location.href = 'user-login.html';
        return;
    }

    // Store selected quiz for the quiz page
    localStorage.setItem('selected_quiz', quizTitle);
    window.location.href = 'quiz-taking.html';
}

// Helper functions
function getCurrentUser() {
    const userJson = localStorage.getItem('current_quiz_user');
    return userJson ? JSON.parse(userJson) : null;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}