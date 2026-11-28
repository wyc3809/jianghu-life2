import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';

// 同一份受測Node／純核心源碼，產生可直接部署嘅Deno模組；唔包含任何金鑰。
await mkdir('.local-online/edge', { recursive: true });
await build({ stdin: { contents: `import { createPairHandler } from './server/online/pairHttp';
Deno.serve(createPairHandler({ url: Deno.env.get('SUPABASE_URL'), anonKey: Deno.env.get('SUPABASE_ANON_KEY'), serviceKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') }));`, resolveDir: process.cwd(), sourcefile: 'edge-entry.ts' },
  bundle: true, platform: 'neutral', format: 'esm', target: 'es2022', outfile: '.local-online/edge/index.ts', tsconfig: 'tsconfig.json', minify: false });
await writeFile('.local-online/edge/deno.json', JSON.stringify({ compilerOptions: { lib: ['deno.ns', 'dom', 'esnext'] } }));
console.log('二人試場Edge bundle已建立（無憑證）。');

await mkdir('.local-online/world-edge', { recursive: true });
await build({ stdin: { contents: `import { createSharedHandler } from './server/online/sharedHttp';
Deno.serve(createSharedHandler({ url: Deno.env.get('SUPABASE_URL'), anonKey: Deno.env.get('SUPABASE_ANON_KEY'), serviceKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') }));`, resolveDir: process.cwd(), sourcefile: 'world-edge-entry.ts' },
  bundle: true, platform: 'neutral', format: 'esm', target: 'es2022', outfile: '.local-online/world-edge/index.ts', tsconfig: 'tsconfig.json', minify: true });
await writeFile('.local-online/world-edge/deno.json', JSON.stringify({ compilerOptions: { lib: ['deno.ns', 'dom', 'esnext'] } }));
console.log('共用江湖Edge bundle已建立（無憑證）。');

await mkdir('.local-online/sect-edge', { recursive: true });
await build({ stdin: { contents: `import { createSectWarHandler } from './server/online/sectHttp';
Deno.serve(createSectWarHandler({ url: Deno.env.get('SUPABASE_URL'), anonKey: Deno.env.get('SUPABASE_ANON_KEY'), serviceKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') }));`, resolveDir: process.cwd(), sourcefile: 'sect-edge-entry.ts' },
  bundle: true, platform: 'neutral', format: 'esm', target: 'es2022', outfile: '.local-online/sect-edge/index.ts', tsconfig: 'tsconfig.json', minify: true });
await writeFile('.local-online/sect-edge/deno.json', JSON.stringify({ compilerOptions: { lib: ['deno.ns', 'dom', 'esnext'] } }));
console.log('門派會武Edge bundle已建立（無憑證）。');

await mkdir('.local-online/live-edge',{recursive:true});
await build({stdin:{contents:`import { createLiveHandler } from './server/online/liveHttp';
Deno.serve(createLiveHandler({url:Deno.env.get('SUPABASE_URL'),anonKey:Deno.env.get('SUPABASE_ANON_KEY'),serviceKey:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}));`,resolveDir:process.cwd(),sourcefile:'live-entry.ts'},bundle:true,platform:'neutral',format:'esm',target:'es2022',outfile:'.local-online/live-edge/index.ts',tsconfig:'tsconfig.json',minify:true});
await writeFile('.local-online/live-edge/deno.json',JSON.stringify({compilerOptions:{lib:['deno.ns','dom','esnext']}}));
console.log('同遊Edge bundle已建立（無憑證）。');

await mkdir('.local-online/organization-edge',{recursive:true});
await build({stdin:{contents:`import { createOrganizationHandler } from './server/online/organizationHttp';
Deno.serve(createOrganizationHandler({url:Deno.env.get('SUPABASE_URL'),anonKey:Deno.env.get('SUPABASE_ANON_KEY'),serviceKey:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}));`,resolveDir:process.cwd(),sourcefile:'organization-entry.ts'},bundle:true,platform:'neutral',format:'esm',target:'es2022',outfile:'.local-online/organization-edge/index.ts',tsconfig:'tsconfig.json',minify:true});
await writeFile('.local-online/organization-edge/deno.json',JSON.stringify({compilerOptions:{lib:['deno.ns','dom','esnext']}}));
console.log('幫會／組織Edge bundle已建立（無憑證）。');

await mkdir('.local-online/world-boss-edge',{recursive:true});
await build({stdin:{contents:`import { createWorldBossHandler } from './server/online/worldBossHttp';
Deno.serve(createWorldBossHandler({url:Deno.env.get('SUPABASE_URL'),anonKey:Deno.env.get('SUPABASE_ANON_KEY'),serviceKey:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}));`,resolveDir:process.cwd(),sourcefile:'world-boss-entry.ts'},bundle:true,platform:'neutral',format:'esm',target:'es2022',outfile:'.local-online/world-boss-edge/index.ts',tsconfig:'tsconfig.json',minify:true});
await writeFile('.local-online/world-boss-edge/deno.json',JSON.stringify({compilerOptions:{lib:['deno.ns','dom','esnext']}}));
console.log('世界首領Edge bundle已建立（無憑證）。');
