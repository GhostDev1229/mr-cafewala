import { context } from 'esbuild';
import { options, prepare } from './config.mjs';

await prepare();
const ctx = await context(options(false));
await ctx.watch();
const { port } = await ctx.serve({ servedir: 'dist', port: Number(process.env.PORT) || 5173 });
console.log(`Dev server: http://localhost:${port}  (reload the page after edits; restart after changing public/ or index.html)`);
