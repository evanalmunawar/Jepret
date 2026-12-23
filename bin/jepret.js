#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { render } from '../src/index.js';

const HELP = `jepret <input> -o <output> [opsi]

  input                 file HTML, folder (index.html), atau URL
  -o, --output          hasil: .png, .jpg, atau .pdf
  -W, --width <px>      lebar layar (bawaan 1280)
  -H, --height <px>     tinggi layar (bawaan 720)
  -s, --scale <n>       ketajaman, mis. 2
  -f, --full-page       potret seluruh halaman (gambar)
  -w, --wait-for <css>  tunggu elemen muncul
  -d, --delay <ms>      jeda tambahan
  -t, --timeout <ms>    batas waktu (bawaan 30000)
  -h, --help            bantuan`;

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      output: { type: 'string', short: 'o' },
      width: { type: 'string', short: 'W' },
      height: { type: 'string', short: 'H' },
      scale: { type: 'string', short: 's' },
      'full-page': { type: 'boolean', short: 'f' },
      'wait-for': { type: 'string', short: 'w' },
      delay: { type: 'string', short: 'd' },
      timeout: { type: 'string', short: 't' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(HELP);
  } else if (positionals.length !== 1 || !values.output) {
    console.error(HELP);
    process.exitCode = 2;
  } else {
    const num = (v) => (v === undefined ? undefined : Number(v));
    const result = await render({
      input: positionals[0],
      output: values.output,
      width: num(values.width),
      height: num(values.height),
      scale: num(values.scale),
      delay: num(values.delay),
      timeout: num(values.timeout),
      fullPage: values['full-page'],
      waitFor: values['wait-for'],
    });
    console.log(`Selesai: ${result.output}`);
  }
} catch (error) {
  console.error(`jepret: ${error.message}`);
  process.exitCode = 1;
}
