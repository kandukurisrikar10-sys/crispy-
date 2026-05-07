// Result Page Component
import { TestState } from '../utils/testState.js';

export function renderResultPage(onRetakeTest) {
    const app = document.querySelector('#app');
    const results = TestState.calculateResults();

    // Calculate performance level
    const performanceLevel = getPerformanceLevel(parseFloat(results.accuracy));

    app.innerHTML = `
    <div class="result-page">
      <div class="result-container">
        <div class="result-header">
          <div class="result-icon ${performanceLevel.class}">
            ${performanceLevel.icon}
          </div>
          <h1>Test Completed!</h1>
          <p class="result-topic">${TestState.config.topic}</p>
        </div>
        
        <div class="score-card">
          <div class="score-main">
            <div class="score-circle ${performanceLevel.class}">
              <span class="score-value">${results.score}</span>
              <span class="score-max">/ ${results.maxScore}</span>
            </div>
            <div class="score-label">Your Score</div>
          </div>
          
          <div class="accuracy-bar">
            <div class="accuracy-label">
              <span>Accuracy</span>
              <span class="accuracy-value">${results.accuracy}%</span>
            </div>
            <div class="accuracy-track">
              <div class="accuracy-fill ${performanceLevel.class}" style="width: ${results.accuracy}%"></div>
            </div>
          </div>
        </div>
        
        <div class="stats-grid">
          <div class="stat-card correct">
            <div class="stat-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">${results.correct}</span>
              <span class="stat-label">Correct</span>
            </div>
          </div>
          
          <div class="stat-card wrong">
            <div class="stat-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">${results.wrong}</span>
              <span class="stat-label">Wrong</span>
            </div>
          </div>
          
          <div class="stat-card unattempted">
            <div class="stat-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">${results.unattempted}</span>
              <span class="stat-label">Unattempted</span>
            </div>
          </div>
        </div>
        
        <div class="result-message ${performanceLevel.class}">
          <p>${performanceLevel.message}</p>
        </div>
        
        <div class="result-actions">
          <button id="btn-retake" class="btn-retake">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 4v6h6"/>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
            Take New Test
          </button>
        </div>
      </div>
      
      <div class="result-decoration">
        <div class="confetti-container" id="confetti"></div>
      </div>
    </div>
  `;

    // Add retake button listener
    document.getElementById('btn-retake').addEventListener('click', () => {
        TestState.reset();
        if (onRetakeTest) onRetakeTest();
    });

    // Trigger confetti for good performance
    if (parseFloat(results.accuracy) >= 70) {
        triggerConfetti();
    }
}

function getPerformanceLevel(accuracy) {
    if (accuracy >= 90) {
        return {
            class: 'excellent',
            icon: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>`,
            message: 'Outstanding! You have mastered this topic!'
        };
    } else if (accuracy >= 70) {
        return {
            class: 'good',
            icon: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>`,
            message: 'Great job! Keep up the good work!'
        };
    } else if (accuracy >= 50) {
        return {
            class: 'average',
            icon: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
        <line x1="9" y1="9" x2="9.01" y2="9"/>
        <line x1="15" y1="9" x2="15.01" y2="9"/>
      </svg>`,
            message: 'Good effort! A bit more practice will help.'
        };
    } else {
        return {
            class: 'needs-work',
            icon: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>`,
            message: 'Keep practicing! Every attempt makes you better.'
        };
    }
}

function triggerConfetti() {
    const container = document.getElementById('confetti');
    const colors = ['#6366f1', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6'];

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        container.appendChild(confetti);
    }

    // Remove confetti after animation
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}
