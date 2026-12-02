const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ApiError } = require('./errors');

const SAVED_PHOTO = /^[0-9a-f-]{36}\.(jpg|png)$/;
const JPEG_START = Buffer.from([0xff, 0xd8, 0xff]);
const PNG_START = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function startsWith(buffer, start) {
  return buffer.length > start.length && buffer.subarray(0, start.length).equals(start);
}

// Checks the file content, because the type sent by the client can be wrong.
function checkPhoto(file) {
  if (startsWith(file.buffer, JPEG_START)) return 'jpg';
  if (startsWith(file.buffer, PNG_START)) return 'png';
  throw new ApiError(400, 'photo must be a JPEG or PNG image');
}

function savePhoto(uploadDir, buffer, extension) {
  const name = `${crypto.randomUUID()}.${extension}`;
  fs.writeFileSync(path.join(uploadDir, name), buffer);
  return `/uploads/${name}`;
}

// Photos from an earlier run no longer belong to any record.
function clearPhotos(uploadDir) {
  fs.mkdirSync(uploadDir, { recursive: true });
  for (const name of fs.readdirSync(uploadDir)) {
    if (SAVED_PHOTO.test(name)) fs.unlinkSync(path.join(uploadDir, name));
  }
}

module.exports = { checkPhoto, savePhoto, clearPhotos };
