const fs = require('fs');
const path = require('path');

const GENERATED_DIR = path.join(__dirname, '..', 'public', 'generated');

exports.listGeneratedImages = async (req, res, next) => {
  try {
    if (!fs.existsSync(GENERATED_DIR)) {
      return res.json({ success: true, data: [] });
    }
    const files = fs.readdirSync(GENERATED_DIR)
      .filter((f) => f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.webp'));
    const images = files
      .map((filename) => {
        const filepath = path.join(GENERATED_DIR, filename);
        const stat = fs.statSync(filepath);
        return {
          filename,
          url: `/generated/${filename}`,
          createdAt: stat.mtime.toISOString(),
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, data: images });
  } catch (error) {
    next(error);
  }
};
