// Vercel Serverless Function - Generate Questions via Groq API

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are Mock_Question_Brain, an expert question generator for competitive exams.

Rules:
- Each question must have exactly 4 options (A, B, C, D)
- Only one option is correct
- All questions must be MEDIUM difficulty - not too easy, not too hard
- Questions should test understanding, not just memorization
- Options should be plausible - no obviously wrong answers
- Keep questions clear and unambiguous

Return ONLY raw JSON in this exact format, with no markdown, no code blocks, no explanation:
{
  "difficulty": "medium",
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_option_index": 0
    }
  ]
}

IMPORTANT: Return ONLY the JSON object. Do not wrap it in markdown code blocks or add any other text.`;

export default async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight request
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { topic, num_questions } = req.body;

        // Validate input
        if (!topic || !num_questions) {
            return res.status(400).json({
                error: 'Missing required fields: topic and num_questions'
            });
        }

        // Check for API key from Vercel environment variable
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            return res.status(500).json({
                error: 'GROQ_API_KEY not configured in environment variables'
            });
        }

        const userPrompt = `Generate exactly ${num_questions} multiple-choice questions on the topic: "${topic}"`;

        // Call Groq API (OpenAI-compatible format)
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    {
                        role: 'system',
                        content: SYSTEM_PROMPT
                    },
                    {
                        role: 'user',
                        content: userPrompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 8192,
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error('Groq API error:', errorData);
            return res.status(response.status).json({
                error: 'Failed to generate questions',
                details: errorData
            });
        }

        const data = await response.json();

        // Extract the text content from Groq response (OpenAI format)
        const textContent = data.choices?.[0]?.message?.content;

        if (!textContent) {
            return res.status(500).json({
                error: 'Invalid response from Groq API'
            });
        }

        // Parse the JSON from the response
        let cleanedContent = textContent.trim();

        // Remove markdown code blocks if present
        if (cleanedContent.startsWith('```json')) {
            cleanedContent = cleanedContent.slice(7);
        } else if (cleanedContent.startsWith('```')) {
            cleanedContent = cleanedContent.slice(3);
        }

        if (cleanedContent.endsWith('```')) {
            cleanedContent = cleanedContent.slice(0, -3);
        }

        cleanedContent = cleanedContent.trim();

        let questionsData;
        try {
            questionsData = JSON.parse(cleanedContent);
        } catch (parseError) {
            console.error('Failed to parse Groq response:', cleanedContent);
            return res.status(500).json({
                error: 'Failed to parse question data',
                rawResponse: cleanedContent
            });
        }

        // Validate the response structure
        if (!questionsData.questions || !Array.isArray(questionsData.questions)) {
            return res.status(500).json({
                error: 'Invalid question format received'
            });
        }

        // Transform to match frontend expected format
        const formattedQuestions = questionsData.questions.map((q, index) => ({
            id: index + 1,
            question: q.question,
            options: q.options,
            correctAnswer: q.correct_option_index
        }));

        res.json({
            success: true,
            difficulty: questionsData.difficulty || 'medium',
            questions: formattedQuestions
        });

    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
}
