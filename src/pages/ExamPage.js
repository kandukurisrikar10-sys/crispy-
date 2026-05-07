// Exam Page Component
import { TestState } from '../utils/testState.js';
import { Timer } from '../utils/timer.js';

let timerUpdateCallback = null;

export function renderExamPage(onSubmitTest) {
    const app = document.querySelector('#app');

    app.innerHTML = `
    <div class="exam-page">
      <!-- Header with Timer -->
      <header class="exam-header">
        <div class="exam-header-left">
          <h1 class="exam-title">${TestState.config.topic}</h1>
          <span class="exam-badge">${TestState.config.questionCount} Questions</span>
        </div>
        <div class="exam-header-right">
          <div class="timer-container" id="timer-container">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span id="timer-display">${Timer.formatTime(TestState.timer.remainingSeconds)}</span>
          </div>
          <button id="submit-test-btn" class="btn-submit-header">
            Submit Test
          </button>
        </div>
      </header>
      
      <!-- Main Content Area -->
      <div class="exam-content">
        <!-- Left Side: Question Area -->
        <main class="question-area">
          <div class="question-header">
            <span class="question-number">Question <span id="current-q-num">1</span> of ${TestState.config.questionCount}</span>
            <span id="question-status-badge" class="status-badge"></span>
          </div>
          
          <div class="question-content">
            <p id="question-text" class="question-text"></p>
          </div>
          
          <div id="options-container" class="options-container">
            <!-- Options will be rendered here -->
          </div>
          
          <div class="question-actions">
            <button id="btn-clear" class="btn-action btn-clear">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6h18"/>
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              </svg>
              Clear Response
            </button>
            <button id="btn-mark-review" class="btn-action btn-mark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
              <span id="mark-review-text">Mark for Review</span>
            </button>
            <button id="btn-save-next" class="btn-action btn-primary-action">
              Save & Next
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          </div>
        </main>
        
        <!-- Right Side: Question Palette -->
        <aside class="question-palette-sidebar">
          <div class="palette-header">
            <h3>Question Palette</h3>
          </div>
          
          <div class="palette-legend">
            <div class="legend-item">
              <span class="legend-dot answered"></span>
              <span>Answered</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot not-answered"></span>
              <span>Not Answered</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot marked"></span>
              <span>Marked for Review</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot marked-answered"></span>
              <span>Answered & Marked</span>
            </div>
          </div>
          
          <div id="question-palette" class="question-palette">
            <!-- Palette buttons will be rendered here -->
          </div>
          
          <div class="palette-summary">
            <div class="summary-row">
              <span>Answered:</span>
              <span id="summary-answered">0</span>
            </div>
            <div class="summary-row">
              <span>Not Answered:</span>
              <span id="summary-not-answered">${TestState.config.questionCount}</span>
            </div>
            <div class="summary-row">
              <span>Marked:</span>
              <span id="summary-marked">0</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
    
    <!-- Submit Confirmation Modal -->
    <div id="submit-modal" class="modal-overlay hidden">
      <div class="modal-content">
        <h2>Submit Test?</h2>
        <div class="modal-summary">
          <p>Are you sure you want to submit your test?</p>
          <div class="modal-stats">
            <div class="stat">
              <span class="stat-value" id="modal-answered">0</span>
              <span class="stat-label">Answered</span>
            </div>
            <div class="stat">
              <span class="stat-value" id="modal-unanswered">0</span>
              <span class="stat-label">Unanswered</span>
            </div>
            <div class="stat">
              <span class="stat-value" id="modal-marked">0</span>
              <span class="stat-label">Marked</span>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button id="modal-cancel" class="btn-modal btn-cancel">Continue Test</button>
          <button id="modal-confirm" class="btn-modal btn-confirm">Submit</button>
        </div>
      </div>
    </div>
  `;

    // Initialize the exam
    initializeExam(onSubmitTest);
}

function initializeExam(onSubmitTest) {
    // Render initial question
    renderQuestion();
    renderPalette();
    updateSummary();

    // Start the timer
    const timerDisplay = document.getElementById('timer-display');
    const timerContainer = document.getElementById('timer-container');

    timerUpdateCallback = (remainingSeconds) => {
        timerDisplay.textContent = Timer.formatTime(remainingSeconds);
        timerContainer.className = 'timer-container ' + Timer.getTimeClass(remainingSeconds, TestState.timer.totalSeconds);
    };

    Timer.start(TestState, timerUpdateCallback, () => {
        // Auto-submit when time is up
        TestState.status = 'completed';
        if (onSubmitTest) onSubmitTest();
    });

    // Set up event listeners
    setupEventListeners(onSubmitTest);
}

function renderQuestion() {
    const question = TestState.questions[TestState.currentQuestionIndex];
    if (!question) return;

    // Update question number
    document.getElementById('current-q-num').textContent = TestState.currentQuestionIndex + 1;

    // Update question text
    document.getElementById('question-text').textContent = question.question;

    // Update status badge
    const statusBadge = document.getElementById('question-status-badge');
    const status = TestState.getQuestionStatus(question.id);
    statusBadge.className = 'status-badge ' + status;
    statusBadge.textContent = getStatusText(status);

    // Update mark for review button text
    const markReviewText = document.getElementById('mark-review-text');
    const isMarked = TestState.markedForReview.has(question.id);
    markReviewText.textContent = isMarked ? 'Unmark Review' : 'Mark for Review';

    // Render options
    const optionsContainer = document.getElementById('options-container');
    const selectedOption = TestState.responses[question.id];

    optionsContainer.innerHTML = question.options.map((option, index) => `
    <label class="option-label ${selectedOption === index ? 'selected' : ''}">
      <input 
        type="radio" 
        name="question-option" 
        value="${index}"
        ${selectedOption === index ? 'checked' : ''}
      />
      <span class="option-marker">${String.fromCharCode(65 + index)}</span>
      <span class="option-text">${option}</span>
    </label>
  `).join('');

    // Add option change listeners
    const optionInputs = optionsContainer.querySelectorAll('input[type="radio"]');
    optionInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            const optionIndex = parseInt(e.target.value);
            TestState.saveResponse(question.id, optionIndex);
            renderQuestion();
            renderPalette();
            updateSummary();
        });
    });
}

function renderPalette() {
    const palette = document.getElementById('question-palette');

    palette.innerHTML = TestState.questions.map((q, index) => {
        const status = TestState.getQuestionStatus(q.id);
        const isCurrent = index === TestState.currentQuestionIndex;
        return `
      <button 
        class="palette-btn ${status} ${isCurrent ? 'current' : ''}" 
        data-index="${index}"
      >
        ${index + 1}
      </button>
    `;
    }).join('');

    // Add click listeners to palette buttons
    const paletteButtons = palette.querySelectorAll('.palette-btn');
    paletteButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const index = parseInt(btn.dataset.index);
            TestState.currentQuestionIndex = index;
            renderQuestion();
            renderPalette();
        });
    });
}

function updateSummary() {
    const answered = Object.keys(TestState.responses).length;
    const notAnswered = TestState.config.questionCount - answered;
    const marked = TestState.markedForReview.size;

    document.getElementById('summary-answered').textContent = answered;
    document.getElementById('summary-not-answered').textContent = notAnswered;
    document.getElementById('summary-marked').textContent = marked;
}

function getStatusText(status) {
    switch (status) {
        case 'answered': return 'Answered';
        case 'marked': return 'Marked';
        case 'marked-answered': return 'Answered & Marked';
        default: return 'Not Answered';
    }
}

function setupEventListeners(onSubmitTest) {
    const currentQuestion = () => TestState.questions[TestState.currentQuestionIndex];

    // Clear Response
    document.getElementById('btn-clear').addEventListener('click', () => {
        TestState.clearResponse(currentQuestion().id);
        renderQuestion();
        renderPalette();
        updateSummary();
    });

    // Mark for Review
    document.getElementById('btn-mark-review').addEventListener('click', () => {
        TestState.toggleMarkForReview(currentQuestion().id);
        renderQuestion();
        renderPalette();
        updateSummary();
    });

    // Save & Next
    document.getElementById('btn-save-next').addEventListener('click', () => {
        if (TestState.currentQuestionIndex < TestState.config.questionCount - 1) {
            TestState.currentQuestionIndex++;
            renderQuestion();
            renderPalette();
        }
    });

    // Submit Test Button (Header)
    document.getElementById('submit-test-btn').addEventListener('click', () => {
        showSubmitModal();
    });

    // Modal Cancel
    document.getElementById('modal-cancel').addEventListener('click', () => {
        hideSubmitModal();
    });

    // Modal Confirm
    document.getElementById('modal-confirm').addEventListener('click', () => {
        Timer.stop(TestState);
        TestState.status = 'completed';
        if (onSubmitTest) onSubmitTest();
    });

    // Close modal on overlay click
    document.getElementById('submit-modal').addEventListener('click', (e) => {
        if (e.target.id === 'submit-modal') {
            hideSubmitModal();
        }
    });
}

function showSubmitModal() {
    const modal = document.getElementById('submit-modal');
    const answered = Object.keys(TestState.responses).length;
    const unanswered = TestState.config.questionCount - answered;
    const marked = TestState.markedForReview.size;

    document.getElementById('modal-answered').textContent = answered;
    document.getElementById('modal-unanswered').textContent = unanswered;
    document.getElementById('modal-marked').textContent = marked;

    modal.classList.remove('hidden');
}

function hideSubmitModal() {
    document.getElementById('submit-modal').classList.add('hidden');
}
