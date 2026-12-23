# jepret

Render file HTML, folder, atau URL menjadi PNG, JPG, dan PDF.

## Pasang (dari kode sumber)

    npm ci
    npx playwright install chromium
    npm link

## Terminal

    jepret examples/index.html -o hasil.png -w "#siap"
    jepret https://example.com -o halaman.pdf
    jepret ./dist -o poster.jpg -W 1080 -H 1350 -s 2

`jepret --help` untuk semua opsi.

## Dari aplikasi Node.js

    import { render } from 'jepret';
    await render({ input: './dist', output: 'hasil.png' });

## Catatan

- Untuk React/Vue/Svelte, build dulu lalu arahkan ke folder hasilnya.
- Halaman yang dirender menjalankan JavaScript-nya, dan bisa membaca file di folder yang sama.
  Jangan pakai untuk input dari orang asing tanpa isolasi tambahan.
