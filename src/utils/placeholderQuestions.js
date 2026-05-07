// Placeholder questions - will be replaced by AI-generated questions
export const generatePlaceholderQuestions = (count, topic) => {
    const questions = [];

    for (let i = 1; i <= count; i++) {
        questions.push({
            id: i,
            question: `[${topic}] Sample Question ${i}: This is a placeholder question that will be replaced by AI-generated content. What is the correct answer?`,
            options: [
                `Option A for question ${i}`,
                `Option B for question ${i}`,
                `Option C for question ${i}`,
                `Option D for question ${i}`
            ],
            correctAnswer: Math.floor(Math.random() * 4) // Random correct answer (0-3)
        });
    }

    return questions;
};
