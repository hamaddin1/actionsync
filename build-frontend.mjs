// Builds the Custom UI bundle into static/app/build (the manifest resource).
import { build } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';

await mkdir('static/app/build', { recursive: true });
await build({
  entryPoints: ['static/app/src/index.jsx'],
  bundle: true,
  outfile: 'static/app/build/main.js',
  jsx: 'automatic',
  loader: { '.css': 'css' },
  logLevel: 'info',
});
await copyFile('static/app/index.html', 'static/app/build/index.html');
console.log('Frontend built -> static/app/build');
