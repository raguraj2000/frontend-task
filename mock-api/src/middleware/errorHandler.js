const multer = require('multer');

function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

// Every error is returned as { message }.
function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ message: 'photo can be up to 5 MB' });
    }
    return res.status(400).json({ message: 'Check the form fields. Send one file, named photo' });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body is not valid JSON' });
  }

  if (error.status && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  return res.status(500).json({ message: 'Something went wrong' });
}

module.exports = { notFound, errorHandler };
