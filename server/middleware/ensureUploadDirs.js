const fs = require('fs');
const path = require('path');

/**
 * Ensures that the upload directories exist
 * Creates them if they don't exist
 */
const ensureUploadDirectories = () => {
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  const avatarsDir = path.join(uploadsDir, 'avatars');
  
  // Create uploads directory if it doesn't exist
  if (!fs.existsSync(uploadsDir)) {
    console.log('Creating uploads directory');
    fs.mkdirSync(uploadsDir);
  }
  
  // Create avatars directory if it doesn't exist
  if (!fs.existsSync(avatarsDir)) {
    console.log('Creating avatars directory');
    fs.mkdirSync(avatarsDir);
  }
  
  console.log('Upload directories ensured');
};

module.exports = { ensureUploadDirectories };
