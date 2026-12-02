const { Router } = require('express');
const multer = require('multer');
const { ApiError } = require('../utils/errors');
const { checkPhoto, savePhoto } = require('../utils/photos');
const validation = require('../utils/validation');

function deliveryRoutes({ store, uploadDir, maxPhotoBytes }) {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxPhotoBytes, files: 1, fields: 20, fieldSize: 10 * 1024 },
  }).single('photo');

  function findDelivery(id) {
    const delivery = store.findById(id);
    if (!delivery) throw new ApiError(404, 'Delivery not found');
    return delivery;
  }

  function readForm(req, res, next) {
    if (!req.is('multipart/form-data')) {
      return next(new ApiError(415, 'Send the update as multipart/form-data'));
    }
    return upload(req, res, (error) => {
      if (!error) return next();
      if (error instanceof multer.MulterError) return next(error);
      return next(new ApiError(400, 'The form data could not be read'));
    });
  }

  router.get('/', (req, res) => {
    res.json(store.list(validation.parseListQuery(req.query)));
  });

  router.get('/:id', (req, res) => {
    res.json(findDelivery(req.params.id));
  });

  router.patch('/:id', readForm, (req, res) => {
    const delivery = findDelivery(req.params.id);
    const body = req.body || {};
    const changeId = validation.parseChangeId(body);

    // A repeated changeId succeeds without changing anything.
    if (store.isProcessed(changeId)) return res.json(delivery);

    // Check everything before saving, so a rejected update changes nothing.
    const status = validation.checkStatus(validation.text(body.status, 'status'));
    const remarks = validation.parseRemarks(body);
    const location = validation.parseLocation(body);
    const extension = req.file ? checkPhoto(req.file) : null;

    if (status === 'Delivered' && delivery.status !== 'Delivered' && !req.file) {
      throw new ApiError(400, 'A photo is required to mark a delivery as Delivered');
    }

    if (req.file) delivery.photoUrl = savePhoto(uploadDir, req.file.buffer, extension);
    delivery.status = status;
    if (remarks !== undefined) delivery.remarks = remarks;
    if (location) delivery.location = location;
    store.markProcessed(changeId);

    if (store.takeDrop()) {
      // The update is saved, but the client never receives a response.
      res.locals.note = 'saved, response dropped';
      return req.socket.destroy();
    }

    return res.json(delivery);
  });

  return router;
}

module.exports = { deliveryRoutes };
