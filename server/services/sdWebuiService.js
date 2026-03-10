const axios = require('axios');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');
const { SD_WEBUI_URL } = require('../config/env');

const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'generated');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function generateImage({
  prompt,
  negative_prompt = 'low quality, blurry, distorted, watermark, bad lighting, noisy background',
  width = 1024,
  height = 1024,
  cfg_scale = 7,
  steps = 25,
  seed = -1,
  batch_size = 1,
}) {
  const baseUrl = SD_WEBUI_URL || 'http://127.0.0.1:7860';

  const payload = {
    prompt,
    negative_prompt,
    width: Math.min(width, 1536),
    height: Math.min(height, 1536),
    cfg_scale,
    steps,
    seed,
    batch_size: Math.min(batch_size, 4),
    sampler_name: 'DPM++ 2M',
    scheduler: 'Karras',
  };

  try {
    logger.info(`[SD-WebUI] Generating image: "${prompt.substring(0, 80)}..."`);

    const response = await axios.post(`${baseUrl}/sdapi/v1/txt2img`, payload, {
      timeout: 120000,
      headers: { 'Content-Type': 'application/json' },
    });

    const { images, parameters, info } = response.data;

    if (!images || images.length === 0) {
      throw new Error('No images returned from Stable Diffusion');
    }

    const savedImages = [];
    const timestamp = Date.now();

    for (let i = 0; i < images.length; i++) {
      const filename = `img_${timestamp}_${i}.png`;
      const filepath = path.join(OUTPUT_DIR, filename);
      const buffer = Buffer.from(images[i], 'base64');
      fs.writeFileSync(filepath, buffer);
      savedImages.push({
        filename,
        url: `/generated/${filename}`,
        size: buffer.length,
      });
    }

    logger.info(`[SD-WebUI] Generated ${savedImages.length} image(s)`);

    return {
      success: true,
      images: savedImages,
      parameters: parameters || {},
      seed: info ? JSON.parse(info).seed : seed,
    };
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      logger.error('[SD-WebUI] Connection refused - is Stable Diffusion WebUI Forge running?');
      throw new Error('Stable Diffusion WebUI is not running. Start it at ' + baseUrl);
    }
    logger.error(`[SD-WebUI] Error: ${error.message}`);
    throw error;
  }
}

async function checkHealth() {
  const baseUrl = SD_WEBUI_URL || 'http://127.0.0.1:7860';
  try {
    const res = await axios.get(`${baseUrl}/sdapi/v1/sd-models`, { timeout: 5000 });
    return { available: true, models: res.data.map((m) => m.title) };
  } catch {
    return { available: false, models: [] };
  }
}

module.exports = { generateImage, checkHealth };
