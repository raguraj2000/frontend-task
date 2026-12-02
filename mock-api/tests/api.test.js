const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { after, before, describe, test } = require('node:test');
const { setTimeout: wait } = require('node:timers/promises');
const { createApp } = require('../src/app');

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

// Starts a separate copy of the API with its own data and photo folder.
async function start(options = {}) {
  const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mock-api-'));
  const app = createApp({
    uploadDir,
    logRequests: false,
    accessTokenSeconds: 30,
    refreshTokenSeconds: 600,
    ...options,
  });
  const server = await new Promise((resolve) => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  const json = (url, body) =>
    fetch(base + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const login = async () => {
    const response = await json('/auth/login', {
      email: 'driver@example.com',
      password: 'driver123',
    });
    return response.json();
  };

  const get = (url, token) =>
    fetch(base + url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

  const patch = (id, token, fields, photo) => {
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) form.append(name, value);
    if (photo) form.append('photo', new Blob([photo]), 'note.jpg');
    return fetch(`${base}/deliveries/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
  };

  const stop = () => {
    server.closeAllConnections();
    server.close();
    fs.rmSync(uploadDir, { recursive: true, force: true });
  };

  return { base, uploadDir, json, login, get, patch, stop };
}

describe('auth', () => {
  let api;
  before(async () => {
    api = await start({ accessTokenSeconds: 1, refreshTokenSeconds: 3 });
  });
  after(() => api.stop());

  test('rejects wrong login details and bad JSON', async () => {
    const wrong = await api.json('/auth/login', { email: 'driver@example.com', password: 'no' });
    assert.equal(wrong.status, 401);

    const broken = await fetch(`${api.base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });
    assert.equal(broken.status, 400);
  });

  test('rejects missing and unknown tokens', async () => {
    assert.equal((await api.get('/deliveries')).status, 401);
    assert.equal((await api.get('/deliveries/1001', 'unknown')).status, 401);
    assert.equal((await api.json('/auth/refresh', { refreshToken: 'unknown' })).status, 401);
    assert.equal((await api.json('/auth/refresh', {})).status, 401);
  });

  test('expires both tokens', async () => {
    const tokens = await api.login();
    assert.equal((await api.get('/deliveries', tokens.accessToken)).status, 200);

    await wait(1100);
    assert.equal((await api.get('/deliveries', tokens.accessToken)).status, 401);

    const refreshed = await api.json('/auth/refresh', { refreshToken: tokens.refreshToken });
    assert.equal(refreshed.status, 200);
    const { accessToken } = await refreshed.json();
    assert.equal((await api.get('/deliveries', accessToken)).status, 200);

    await wait(2100);
    const expired = await api.json('/auth/refresh', { refreshToken: tokens.refreshToken });
    assert.equal(expired.status, 401);
  });
});

describe('delivery list', () => {
  let api;
  let token;
  before(async () => {
    api = await start();
    token = (await api.login()).accessToken;
  });
  after(() => api.stop());

  const list = async (query) => (await api.get(`/deliveries${query}`, token)).json();

  test('has 500 records in order, 10 per page', async () => {
    const first = await list('');
    assert.equal(first.total, 500);
    assert.equal(first.page, 1);
    assert.equal(first.limit, 10);
    assert.deepEqual(
      first.items.map((item) => item.orderNumber),
      Array.from({ length: 10 }, (_, i) => `DO-${1001 + i}`),
    );

    const all = [];
    for (let page = 1; page <= 5; page += 1) {
      all.push(...(await list(`?limit=100&page=${page}`)).items);
    }
    assert.equal(new Set(all.map((item) => item.id)).size, 500);
    const keys = all.map((item) => `${item.scheduledDate} ${item.orderNumber}`);
    assert.deepEqual(keys, [...keys].sort());

    assert.deepEqual((await list('?page=51')).items, []);
  });

  test('searches and filters', async () => {
    assert.equal((await list('?search=do-1003')).items[0].customer, 'Neithal Demo Cafe');
    assert.equal((await list('?search=KURINJI')).total, 1);
    assert.equal((await list('?search=nothing-here')).total, 0);

    const pending = await list('?status=Pending&limit=100');
    assert.ok(pending.total > 0);
    assert.ok(pending.items.every((item) => item.status === 'Pending'));

    const inTransit = await list('?status=In%20transit&search=kurinji');
    assert.equal(inTransit.total, 1);
  });

  test('rejects bad query values', async () => {
    for (const query of ['?page=0', '?page=abc', '?limit=101', '?status=Lost', '?search=a&search=b']) {
      assert.equal((await api.get(`/deliveries${query}`, token)).status, 400, query);
    }
  });

  test('returns one delivery or 404', async () => {
    assert.equal((await (await api.get('/deliveries/1001', token)).json()).orderNumber, 'DO-1001');
    assert.equal((await api.get('/deliveries/9999', token)).status, 404);
    assert.equal((await api.get('/nothing', token)).status, 404);
  });
});

describe('delivery update', () => {
  let api;
  let token;
  before(async () => {
    api = await start();
    token = (await api.login()).accessToken;
  });
  after(() => api.stop());

  const read = async (id) => (await api.get(`/deliveries/${id}`, token)).json();
  const location = {
    latitude: '13.0067',
    longitude: '80.2576',
    accuracy: '8',
    locationRecordedAt: '2026-11-29T09:41:00+05:30',
  };

  test('saves status, remarks, location and photo', async () => {
    const response = await api.patch(
      '1001',
      token,
      { changeId: 'a', status: 'Delivered', remarks: 'Received at front desk', ...location },
      JPEG,
    );
    assert.equal(response.status, 200);
    const saved = await response.json();
    assert.equal(saved.status, 'Delivered');
    assert.equal(saved.remarks, 'Received at front desk');
    assert.deepEqual(saved.location, {
      latitude: 13.0067,
      longitude: 80.2576,
      accuracy: 8,
      recordedAt: '2026-11-29T09:41:00+05:30',
    });
    assert.match(saved.photoUrl, /^\/uploads\/.+\.jpg$/);

    const photo = await fetch(api.base + saved.photoUrl);
    assert.deepEqual(Buffer.from(await photo.arrayBuffer()), JPEG);
  });

  test('applies each changeId only once', async () => {
    await api.patch('1004', token, { changeId: 'b', status: 'In transit' });
    await api.patch('1004', token, { changeId: 'c', status: 'Pending' });

    const repeat = await api.patch('1004', token, { changeId: 'b', status: 'In transit' });
    assert.equal(repeat.status, 200);
    assert.equal((await repeat.json()).status, 'Pending');
  });

  test('needs a photo to change to Delivered', async () => {
    const response = await api.patch('1005', token, { changeId: 'd', status: 'Delivered' });
    assert.equal(response.status, 400);
    assert.equal((await read('1005')).status, 'Pending');

    // A rejected changeId can be used again.
    const retry = await api.patch('1005', token, { changeId: 'd', status: 'Delivered' }, PNG);
    assert.equal(retry.status, 200);
    assert.match((await retry.json()).photoUrl, /\.png$/);
  });

  test('keeps old remarks unless new ones are sent', async () => {
    await api.patch('1006', token, { changeId: 'e', status: 'Pending', remarks: 'Call first' });
    await api.patch('1006', token, { changeId: 'f', status: 'In transit' });
    assert.equal((await read('1006')).remarks, 'Call first');
    await api.patch('1006', token, { changeId: 'g', status: 'In transit', remarks: '' });
    assert.equal((await read('1006')).remarks, null);
  });

  test('rejects bad updates without saving anything', async () => {
    const cases = [
      { status: 'Pending' },
      { changeId: 'h' },
      { changeId: 'h', status: 'Lost' },
      { changeId: 'h', status: 'Pending', latitude: '13' },
      { changeId: 'h', status: 'Pending', ...location, latitude: '200' },
      { changeId: 'h', status: 'Pending', ...location, longitude: '' },
      { changeId: 'h', status: 'Pending', ...location, locationRecordedAt: 'today' },
      { changeId: 'h', status: 'Pending', remarks: 'x'.repeat(501) },
    ];
    for (const fields of cases) {
      const response = await api.patch('1008', token, fields);
      assert.equal(response.status, 400, JSON.stringify(fields).slice(0, 120));
    }

    const notImage = await api.patch(
      '1008',
      token,
      { changeId: 'h', status: 'Delivered' },
      Buffer.from('not an image'),
    );
    assert.equal(notImage.status, 400);

    const tooLarge = Buffer.concat([JPEG, Buffer.alloc(5 * 1024 * 1024)]);
    const large = await api.patch('1008', token, { changeId: 'h', status: 'Delivered' }, tooLarge);
    assert.equal(large.status, 413);

    const asJson = await fetch(`${api.base}/deliveries/1008`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ changeId: 'h', status: 'Pending' }),
    });
    assert.equal(asJson.status, 415);

    assert.equal((await read('1008')).status, 'Pending');
    assert.equal((await read('1008')).photoUrl, null);
    const unknown = await api.patch('9999', token, { changeId: 'i', status: 'Pending' });
    assert.equal(unknown.status, 404);
  });

  test('drops one response after saving', async () => {
    await fetch(`${api.base}/test/drop-next-update`, { method: 'POST' });

    // A rejected update does not use up the setting.
    assert.equal((await api.patch('1009', token, { changeId: 'j', status: 'Lost' })).status, 400);

    await assert.rejects(api.patch('1009', token, { changeId: 'k', status: 'Pending' }));
    assert.equal((await read('1009')).status, 'Pending');

    const retry = await api.patch('1009', token, { changeId: 'k', status: 'Pending' });
    assert.equal(retry.status, 200);

    const next = await api.patch('1009', token, { changeId: 'l', status: 'In transit' });
    assert.equal(next.status, 200);
  });
});
