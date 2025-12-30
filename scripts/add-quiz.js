// FILE: add-quiz.js
// SAVE AS: C:\xampp\htdocs\quiz_system\scripts\add-quiz.js

let questions = [];

function addQuestion() {
    const questionText = document.getElementById('question-text').value.trim();
    const option1 = document.getElementById('option-1').value.trim();
    const option2 = document.getElementById('option-2').value.trim();
    const option3 = document.getElementById('option-3').value.trim();
    const option4 = document.getElementById('option-4').value.trim();
    const correctOption = document.querySelector('input[name="correct-option"]:checked');

    if (!questionText) {
        showMessage('Please enter a question!', 'error');
        return;
    }

    if (!option1 || !option2 || !option3 || !option4) {
        showMessage('Please fill in all options!', 'error');
        return;
    }

    if (!correctOption) {
        showMessage('Please select the correct answer!', 'error');
        return;
    }

    const question = {
        text: questionText,
        options: [option1, option2, option3, option4],
        correctAnswer: parseInt(correctOption.value)
    };

    questions.push(question);
    updateQuestionList();
    clearQuestionForm();
    showMessage('Question added successfully!', 'success');
}

function clearQuestionForm() {
    document.getElementById('question-text').value = '';
    document.getElementById('option-1').value = '';
    document.getElementById('option-2').value = '';
    document.getElementById('option-3').value = '';
    document.getElementById('option-4').value = '';
    document.querySelectorAll('input[name="correct-option"]').forEach(r => r.checked = false);
}

function updateQuestionList() {
    const list = document.getElementById('questionList');
    const count = document.getElementById('question-count');

    count.textContent = questions.length;

    if (questions.length === 0) {
        list.innerHTML = '<p style="color: rgba(255, 255, 255, 0.7); text-align: center; padding: 30px;">No questions added yet</p>';
        return;
    }

    list.innerHTML = questions.map((q, index) => `
        <div class="question-list-item">
            <div class="question-text">${index + 1}. ${q.text}</div>
            <div style="margin-top: 10px; font-size: 0.9em; color: rgba(255, 255, 255, 0.7);">
                ${q.options.map((opt, i) => `
                    <span style="display: inline-block; margin-right: 15px;">
                        ${i + 1}. ${opt} ${i === q.correctAnswer ? '✓' : ''}
                    </span>
                `).join('')}
            </div>
            <div class="question-actions">
                <button class="btn small danger" onclick="removeQuestion(${index})">Remove</button>
            </div>
        </div>
    `).join('');
}

function removeQuestion(index) {
    if (confirm('Remove this question?')) {
        questions.splice(index, 1);
        updateQuestionList();
        showMessage('Question removed', 'success');
    }
}

function clearAll() {
    if (confirm('Clear entire quiz? This cannot be undone.')) {
        questions = [];
        document.getElementById('quiz-title').value = '';
        document.getElementById('quiz-description').value = '';
        document.getElementById('quiz-category').value = 'General';
        updateQuestionList();
        clearQuestionForm();
        showMessage('Quiz cleared', 'success');
    }
}

function saveQuiz() {
    const title = document.getElementById('quiz-title').value.trim();
    const description = document.getElementById('quiz-description').value.trim();
    const category = document.getElementById('quiz-category').value;
    
    if (!title) {
        showMessage('Please enter a quiz title!', 'error');
        return;
    }
    
    if (questions.length === 0) {
        showMessage('Please add at least one question!', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('action', 'save_quiz');
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('questions', JSON.stringify(questions));
    
    fetch('quiz_api.php', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showMessage('Quiz saved successfully! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'admin-dashboard.php', 1500);
        } else {
            showMessage(data.message, 'error');
        }
    })
    .catch(err => showMessage('Failed to save quiz', 'error'));
}

function showMessage(text, type) {
    const msg = document.getElementById('quiz-message');
    msg.textContent = text;
    msg.style.display = 'block';
    msg.style.padding = '12px';
    msg.style.borderRadius = '8px';
    msg.style.margin = '20px 0';
    msg.style.fontWeight = 'bold';
    
    if (type === 'success') {
        msg.style.color = '#4CAF50';
        msg.style.background = 'rgba(76, 175, 80, 0.1)';
        msg.style.border = '1px solid #4CAF50';
    } else {
        msg.style.color = '#f44336';
        msg.style.background = 'rgba(244, 67, 54, 0.1)';
        msg.style.border = '1px solid #f44336';
    }
    
    setTimeout(() => msg.style.display = 'none', 5000);
}