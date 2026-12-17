import { build } from 'esbuild';
import { options, prepare } from './config.mjs';

await prepare();
await build(options(true));
console.log('Production build written to dist/');
