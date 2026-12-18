import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CLIENT_ORIGIN = 'http://localhost:5173,http://127.0.0.1:5173';
const { default: app } = await import('../src/app.js');

test('health check allows the Vite localhost development origin', async (context) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/health`, {
    headers: { Origin: 'http://127.0.0.1:5173' },
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5173');
  assert.deepEqual(await response.json(), { status: 'ok' });
});
