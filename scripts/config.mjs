import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));

export const options = (production) => ({
  absWorkingDir: root,
  entryPoints: { main: 'src/main.jsx' },
  outdir: 'dist/assets',
  bundle: true,
  format: 'esm',
  splitting: true,
  chunkNames: 'chunk-[name]-[hash]',
  jsx: 'automatic',
  target: ['es2022', 'safari16'],
  external: ['../fonts/*'],
  minify: production,
  sourcemap: !production,
  define: { 'process.env.NODE_ENV': JSON.stringify(production ? 'production' : 'development') },
  logLevel: 'info',
});

/** Fresh dist/ with index.html and everything in public/. */
export async function prepare() {
  await rm(new URL('../dist', import.meta.url), { recursive: true, force: true });
  await mkdir(new URL('../dist', import.meta.url), { recursive: true });
  await cp(new URL('../public', import.meta.url), new URL('../dist', import.meta.url), { recursive: true });
  await cp(new URL('../index.html', import.meta.url), new URL('../dist/index.html', import.meta.url));
}
