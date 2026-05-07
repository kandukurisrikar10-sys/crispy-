// Test State Management
export const TestState = {
    // Test configuration
    config: {
        topic: '',
        questionCount: 10,
        timePerQuestion: 60, // seconds per question
    },

    // Questions data
    questions: [],

    // User responses: { questionId: selectedOptionIndex | null }
    responses: {},

    // Marked for review: Set of question IDs
    markedForReview: new Set(),

    // Current question index (0-based)
    currentQuestionIndex: 0,

    // Timer state
    timer: {
        totalSeconds: 0,
        remainingSeconds: 0,
        intervalId: null,
    },

    // Test status
    status: 'setup', // 'setup' | 'running' | 'completed'

    // Reset the test state
    reset() {
        this.config = {
            topic: '',
            questionCount: 10,
            timePerQuestion: 60,
        };
        this.questions = [];
        this.responses = {};
        this.markedForReview = new Set();
        this.currentQuestionIndex = 0;
        if (this.timer.intervalId) {
            clearInterval(this.timer.intervalId);
        }
        this.timer = {
            totalSeconds: 0,
            remainingSeconds: 0,
            intervalId: null,
        };
        this.status = 'setup';
    },

    // Initialize test with config
    initTest(topic, questionCount, questions) {
        this.config.topic = topic;
        this.config.questionCount = questionCount;
        this.questions = questions;
        this.responses = {};
        this.markedForReview = new Set();
        this.currentQuestionIndex = 0;
        this.timer.totalSeconds = questionCount * this.config.timePerQuestion;
        this.timer.remainingSeconds = this.timer.totalSeconds;
        this.status = 'running';
    },

    // Save response for current question
    saveResponse(questionId, optionIndex) {
        this.responses[questionId] = optionIndex;
    },

    // Clear response for a question
    clearResponse(questionId) {
        delete this.responses[questionId];
    },

    // Toggle mark for review
    toggleMarkForReview(questionId) {
        if (this.markedForReview.has(questionId)) {
            this.markedForReview.delete(questionId);
        } else {
            this.markedForReview.add(questionId);
        }
    },

    // Get question status for palette
    getQuestionStatus(questionId) {
        const isAnswered = this.responses[questionId] !== undefined;
        const isMarked = this.markedForReview.has(questionId);
        const isCurrent = this.questions[this.currentQuestionIndex]?.id === questionId;

        if (isMarked && isAnswered) return 'marked-answered';
        if (isMarked) return 'marked';
        if (isAnswered) return 'answered';
        if (isCurrent) return 'current';
        return 'not-visited';
    },

    // Calculate results
    calculateResults() {
        let correct = 0;
        let wrong = 0;
        let unattempted = 0;

        this.questions.forEach(q => {
            const response = this.responses[q.id];
            if (response === undefined) {
                unattempted++;
            } else if (response === q.correctAnswer) {
                correct++;
            } else {
                wrong++;
            }
        });

        const total = this.questions.length;
        const score = correct; // +1 for correct, 0 otherwise
        const accuracy = total > 0 ? ((correct / total) * 100).toFixed(1) : 0;

        return {
            total,
            correct,
            wrong,
            unattempted,
            score,
            accuracy,
            maxScore: total,
        };
    },
};
