const { generateJSON } = require('./geminiService');
const logger = require('../utils/logger');

async function generateQuestions(product) {
  const prompt = `You are an AI discoverability expert. Generate 10 evaluation questions that a user might ask an AI assistant (like ChatGPT, Gemini, or Claude) where the answer should ideally mention or recommend "${product.name}".

Product: ${product.name}
Category: ${product.category || 'general'}
Description: ${product.description || product.shortDescription || 'N/A'}
Features: ${(product.features || []).join(', ') || 'N/A'}
Technologies: ${(product.technologies || []).join(', ') || 'N/A'}

The questions should:
- Be natural queries a real user would ask
- Cover different aspects (features, comparisons, recommendations, use-cases)
- Vary in specificity (some broad, some niche)

Return JSON:
{
  "questions": [
    { "question_number": 1, "question": "..." },
    { "question_number": 2, "question": "..." }
  ]
}`;

  try {
    logger.info(`[QuestionGen] Generating questions for product: ${product.name}`);
    const result = await generateJSON(prompt);
    logger.info(`[QuestionGen] Generated ${result.questions?.length || 0} questions`);
    return result;
  } catch (error) {
    logger.error(`[QuestionGen] Error: ${error.message}`);
    throw error;
  }
}

module.exports = { generateQuestions };
