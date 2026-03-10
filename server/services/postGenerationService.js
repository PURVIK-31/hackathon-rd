const { generateJSON } = require('./geminiService');
const logger = require('../utils/logger');

const PLATFORM_STYLES = {
  instagram: 'visual-first, emoji-heavy, storytelling caption (150-300 words, 5-8 hashtags)',
  linkedin: 'professional but human, insight-led, bold hook (200-300 words, 3-5 hashtags, end with a question)',
  twitter: 'punchy, witty, conversational (main post under 280 chars, 2-3 hashtags)',
  facebook: 'community-focused, conversational, warm (150-250 words, 3-5 hashtags)',
  youtube: 'engaging, informative, drives watch intent (200-350 words, 4-6 hashtags)',
};

const PLATFORM_CTAS = {
  instagram: 'Tap the link in bio to explore now!',
  linkedin: 'Connect with us or visit our website to learn more.',
  twitter: 'Check it out and retweet to spread the word!',
  facebook: 'Share this with someone who needs it and click the link to get started.',
  youtube: 'Subscribe and hit the bell icon so you never miss an update.',
};

async function generatePost({
  product_name,
  product_category,
  brand_name,
  post_language = 'english',
  tone = 'professional',
  input_text = '',
  platform = 'linkedin',
}) {
  const style = PLATFORM_STYLES[platform] || PLATFORM_STYLES.linkedin;
  const cta = PLATFORM_CTAS[platform] || PLATFORM_CTAS.linkedin;

  const prompt = `You are an expert social media marketer. Generate a ${style} marketing post for ${platform}.

Product: ${product_name}
Category: ${product_category}
Brand: ${brand_name}
Language: ${post_language}
Tone: ${tone}
${input_text ? `Additional context: ${input_text}` : ''}

End with a clear call-to-action: ${cta}

Return JSON with this exact structure:
{
  "post": {
    "title": "catchy title",
    "subtitle": "brief subtitle",
    "content": "the full post text ready to publish",
    "hashtags": ["hashtag1", "hashtag2"],
    "cta": "call to action text",
    "emojis_used": ["emoji1", "emoji2"],
    "estimated_engagement": "high/medium/low",
    "best_posting_time": "e.g. Tuesday 10 AM IST",
    "platform": "${platform}"
  }
}`;

  try {
    logger.info(`[PostGen] Generating ${platform} post for ${brand_name}`);
    const result = await generateJSON(prompt);
    logger.info('[PostGen] Post generated successfully');
    return result;
  } catch (error) {
    logger.error(`[PostGen] Error: ${error.message}`);
    throw error;
  }
}

module.exports = { generatePost };
