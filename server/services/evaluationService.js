const { generateJSON } = require('./geminiService');
const logger = require('../utils/logger');

async function evaluateQuestions(questions) {
  const questionList = questions
    .map((q) => `${q.question_number}. ${q.question}`)
    .join('\n');

  const prompt = `You are simulating how different AI models would respond to user queries about products and services. For each question below, provide answers from 3 different AI model perspectives.

Questions:
${questionList}

For each question, evaluate whether the product in question would be mentioned or recommended. Simulate realistic responses as these AI models would give.

Return JSON:
{
  "evaluations": [
    {
      "question_number": 1,
      "question": "the question text",
      "responses": {
        "gpt": {
          "answer": "GPT-style response...",
          "mentions_product": true,
          "confidence": 0.85,
          "ranking_position": 1
        },
        "gemini": {
          "answer": "Gemini-style response...",
          "mentions_product": true,
          "confidence": 0.78,
          "ranking_position": 2
        },
        "claude": {
          "answer": "Claude-style response...",
          "mentions_product": false,
          "confidence": 0.65,
          "ranking_position": null
        }
      }
    }
  ],
  "summary": {
    "total_questions": ${questions.length},
    "gpt_mentions": 0,
    "gemini_mentions": 0,
    "claude_mentions": 0,
    "overall_visibility_score": 0.0
  }
}`;

  try {
    logger.info(`[Evaluation] Evaluating ${questions.length} questions across model perspectives`);
    const result = await generateJSON(prompt);
    logger.info('[Evaluation] Evaluation complete');
    return result;
  } catch (error) {
    logger.error(`[Evaluation] Error: ${error.message}`);
    throw error;
  }
}

module.exports = { evaluateQuestions };
