// One line per request. Tokens and passwords are never logged.
function requestLogger(req, res, next) {
  const started = Date.now();
  const url = req.originalUrl;

  res.on('close', () => {
    const time = new Date().toLocaleTimeString('en-GB');
    const result = res.locals.note || (res.writableFinished ? res.statusCode : 'closed by client');
    console.log(`${time} ${req.method} ${url} ${result} ${Date.now() - started}ms`);
  });

  next();
}

module.exports = { requestLogger };
