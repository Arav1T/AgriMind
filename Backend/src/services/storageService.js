const fs = require('fs');
const path = require('path');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const AppError = require('../utils/AppError');

class StorageService {
  async uploadFile(file) {
    if (!file) throw new AppError('No file provided', 400);

    if (isCloudinaryConfigured) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'agrimind',
        resource_type: 'auto',
      });
      // fs.unlink(file.path, () => {});
      return { url: result.secure_url, publicId: result.public_id, format: result.format };
    }

    const baseUrl = process.env.API_URL || 'http://localhost:7000';
    return {
      url: `${baseUrl}/uploads/${path.basename(file.path)}`,
      publicId: path.basename(file.path),
      format: path.extname(file.originalname).slice(1),
      local: true,
    };
  }

  async uploadBuffer(buffer, filename, mimetype) {
    if (isCloudinaryConfigured) {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'agrimind', resource_type: 'auto' },
          (error, result) => {
            if (error) reject(error);
            else resolve({ url: result.secure_url, publicId: result.public_id });
          }
        );
        stream.end(buffer);
      });
    }

    const uploadDir = path.join(__dirname, '../../uploads');
    const filepath = path.join(uploadDir, `${Date.now()}-${filename}`);
    fs.writeFileSync(filepath, buffer);
    const baseUrl = process.env.API_URL || 'http://localhost:7000';
    return { url: `${baseUrl}/uploads/${path.basename(filepath)}`, local: true };
  }
}

module.exports = new StorageService();
