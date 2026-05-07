// Gemini API Service - Frontend client for question generation

// On Vercel, use relative URL (same domain). Locally, use the Express server.
const isLocalDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const API_BASE_URL = isLocalDev ? 'http://localhost:3001' : '';

export const GeminiService = {
    /**
     * Generate questions using the Gemini API via backend
     * @param {string} topic - The topic for question generation
     * @param {number} numQuestions - Number of questions to generate
     * @returns {Promise<{success: boolean, questions: Array, error?: string}>}
     */
    async generateQuestions(topic, numQuestions) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/generate-questions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    topic: topic,
                    num_questions: numQuestions
                })
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    questions: [],
                    error: data.error || 'Failed to generate questions'
                };
            }

            return {
                success: true,
                questions: data.questions,
                difficulty: data.difficulty
            };

        } catch (error) {
            console.error('GeminiService error:', error);

            // Check if it's a network error (server not running)
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                return {
                    success: false,
                    questions: [],
                    error: 'Cannot connect to server. Make sure the backend is running.'
                };
            }

            return {
                success: false,
                questions: [],
                error: error.message || 'An unexpected error occurred'
            };
        }
    },

    /**
     * Check if the backend server is healthy
     * @returns {Promise<boolean>}
     */
    async checkHealth() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/health`);
            return response.ok;
        } catch {
            return false;
        }
    }
};
