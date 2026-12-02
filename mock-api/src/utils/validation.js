const { STATUSES } = require('../data/seed');
const { ApiError } = require('./errors');

const LOCATION_FIELDS = ['latitude', 'longitude', 'accuracy', 'locationRecordedAt'];
const MAX_REMARKS = 500;
const MAX_CHANGE_ID = 100;

function text(value, name) {
  if (value === undefined) return '';
  if (typeof value !== 'string') throw new ApiError(400, `${name} must be a single value`);
  return value.trim();
}

function positiveInteger(value, name, fallback, max) {
  const raw = text(value, name);
  if (!raw) return fallback;
  const number = Number(raw);
  if (!/^\d+$/.test(raw) || number < 1 || number > max) {
    throw new ApiError(400, `${name} must be a whole number from 1 to ${max}`);
  }
  return number;
}

function checkStatus(status) {
  if (!STATUSES.includes(status)) {
    throw new ApiError(400, `status must be one of: ${STATUSES.join(', ')}`);
  }
  return status;
}

function parseListQuery(query) {
  const status = text(query.status, 'status');
  return {
    page: positiveInteger(query.page, 'page', 1, 100000),
    limit: positiveInteger(query.limit, 'limit', 10, 100),
    search: text(query.search, 'search'),
    status: status ? checkStatus(status) : '',
  };
}

function parseChangeId(body) {
  const changeId = text(body.changeId, 'changeId');
  if (!changeId || changeId.length > MAX_CHANGE_ID) {
    throw new ApiError(400, `changeId is required (up to ${MAX_CHANGE_ID} characters)`);
  }
  return changeId;
}

// Returns undefined when remarks were not sent, so the old value is kept.
function parseRemarks(body) {
  if (body.remarks === undefined) return undefined;
  const remarks = text(body.remarks, 'remarks');
  if (remarks.length > MAX_REMARKS) {
    throw new ApiError(400, `remarks can be up to ${MAX_REMARKS} characters`);
  }
  return remarks || null;
}

function coordinate(value, name, min, max) {
  const number = Number(value);
  if (value === '' || !Number.isFinite(number) || number < min || number > max) {
    throw new ApiError(400, `${name} is not valid`);
  }
  return number;
}

// The four location fields are sent together, or not at all.
function parseLocation(body) {
  const sent = LOCATION_FIELDS.filter((field) => body[field] !== undefined);
  if (sent.length === 0) return null;
  if (sent.length !== LOCATION_FIELDS.length) {
    throw new ApiError(400, `Send all of ${LOCATION_FIELDS.join(', ')}, or none of them`);
  }

  const recordedAt = text(body.locationRecordedAt, 'locationRecordedAt');
  if (!/^\d{4}-\d{2}-\d{2}T/.test(recordedAt) || Number.isNaN(Date.parse(recordedAt))) {
    throw new ApiError(400, 'locationRecordedAt must be an ISO 8601 date and time');
  }

  return {
    latitude: coordinate(text(body.latitude, 'latitude'), 'latitude', -90, 90),
    longitude: coordinate(text(body.longitude, 'longitude'), 'longitude', -180, 180),
    accuracy: coordinate(text(body.accuracy, 'accuracy'), 'accuracy', 0, 1000000),
    recordedAt,
  };
}

module.exports = { parseListQuery, parseChangeId, parseRemarks, parseLocation, checkStatus, text };
