import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { render } from '../src/index.js';

const dir = await mkdtemp(path.join(tmpdir(), 'jepret-'));
test.after(() => rm(dir, { recursive: true, force: true }));
const out = (name) => path.join(dir, name);

test('file HTML ke PNG sesuai ukuran', async () => {
  await render({ input: 'examples/index.html', output: out('a.png'), width: 400, height: 300, scale: 2, waitFor: '#siap' });
  const png = await readFile(out('a.png'));
  assert.equal(png.readUInt32BE(16), 800);
  assert.equal(png.readUInt32BE(20), 600);
});

test('folder ke PDF', async () => {
  await render({ input: 'examples', output: out('a.pdf'), waitFor: '#siap' });
  assert.equal((await readFile(out('a.pdf'))).subarray(0, 4).toString(), '%PDF');
});

test('CLI membuat JPG', async () => {
  await promisify(execFile)(process.execPath, ['bin/jepret.js', 'examples', '-o', out('a.jpg'), '-w', '#siap']);
  assert.equal((await readFile(out('a.jpg')))[0], 0xff);
});

test('pesan error jelas', async () => {
  await assert.rejects(render({ input: 'tidak-ada.html', output: out('b.png') }), /tidak ditemukan/);
  await assert.rejects(render({ input: 'examples', output: out('b.gif') }), /tidak didukung/);
});
