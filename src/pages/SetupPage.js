// Test Setup Page Component
import { TestState } from '../utils/testState.js';
import { GeminiService } from '../utils/geminiService.js';
import { generatePlaceholderQuestions } from '../utils/placeholderQuestions.js';

export function renderSetupPage(onStartTest) {
    const app = document.querySelector('#app');

    app.innerHTML = `
    <div class="setup-page">
      <div class="setup-container">
        <div class="setup-header">
          <div class="logo-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <h1>AI Mock Test Engine</h1>
          <p class="tagline">Competitive Exam Practice Platform</p>
        </div>
        
        <form id="setup-form" class="setup-form">
          <div class="form-group">
            <label for="topic">Topic / Subject <span class="required">*</span></label>
            <input 
              type="text" 
              id="topic" 
              name="topic" 
              placeholder="e.g., Physics – Introduction to Quantum Computing and Qubits"
              required
              autocomplete="off"
            />
            <span class="input-hint">Enter the topic you want to practice</span>
          </div>
          
          <div class="form-group">
            <label>Number of Questions</label>
            <div class="question-count-selector">
              <input type="radio" id="q10" name="questionCount" value="10" checked />
              <label for="q10" class="count-option">
                <span class="count-number">10</span>
                <span class="count-label">Questions</span>
                <span class="count-time">~10 min</span>
              </label>
              
              <input type="radio" id="q20" name="questionCount" value="20" />
              <label for="q20" class="count-option">
                <span class="count-number">20</span>
                <span class="count-label">Questions</span>
                <span class="count-time">~20 min</span>
              </label>
              
              <input type="radio" id="q30" name="questionCount" value="30" />
              <label for="q30" class="count-option">
                <span class="count-number">30</span>
                <span class="count-label">Questions</span>
                <span class="count-time">~30 min</span>
              </label>
            </div>
          </div>
          
          <div class="exam-info">
            <div class="info-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <span>1 minute per question</span>
            </div>
            <div class="info-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              <span>+1 for correct, 0 otherwise</span>
            </div>
            <div class="info-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
              </svg>
              <span>No negative marking</span>
            </div>
          </div>
          
          <!-- Error message container -->
          <div id="error-message" class="error-message hidden"></div>
          
          <button type="submit" id="btn-start" class="btn-start">
            <span id="btn-start-text">Start Test</span>
            <svg id="btn-start-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <div id="btn-start-spinner" class="spinner hidden"></div>
          </button>
        </form>
      </div>
      
      <div class="setup-decoration">
        <div class="floating-shape shape-1"></div>
        <div class="floating-shape shape-2"></div>
        <div class="floating-shape shape-3"></div>
      </div>
    </div>
  `;

    // Handle form submission
    const form = document.getElementById('setup-form');
    const btnStart = document.getElementById('btn-start');
    const btnStartText = document.getElementById('btn-start-text');
    const btnStartIcon = document.getElementById('btn-start-icon');
    const btnStartSpinner = document.getElementById('btn-start-spinner');
    const errorMessage = document.getElementById('error-message');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const topic = document.getElementById('topic').value.trim();
        const questionCount = parseInt(document.querySelector('input[name="questionCount"]:checked').value);

        if (!topic) {
            document.getElementById('topic').focus();
            return;
        }

        // Show loading state
        btnStart.disabled = true;
        btnStartText.textContent = 'Generating Questions...';
        btnStartIcon.classList.add('hidden');
        btnStartSpinner.classList.remove('hidden');
        errorMessage.classList.add('hidden');

        try {
            // Call Gemini API to generate questions
            const result = await GeminiService.generateQuestions(topic, questionCount);

            if (!result.success) {
                // Show error and fall back to placeholder questions
                console.warn('Gemini API failed, using placeholder questions:', result.error);

                // Show error message but continue with placeholder
                showError(`AI unavailable: ${result.error}. Using practice questions instead.`);

                const questions = generatePlaceholderQuestions(questionCount, topic);
                TestState.initTest(topic, questionCount, questions);
            } else {
                // Use AI-generated questions
                TestState.initTest(topic, questionCount, result.questions);
            }

            // Navigate to exam page
            if (onStartTest) {
                onStartTest();
            }

        } catch (error) {
            console.error('Error starting test:', error);
            showError('An unexpected error occurred. Please try again.');
            resetButton();
        }
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
        resetButton();
    }

    function resetButton() {
        btnStart.disabled = false;
        btnStartText.textContent = 'Start Test';
        btnStartIcon.classList.remove('hidden');
        btnStartSpinner.classList.add('hidden');
    }
}
