// 新手步驟同錯誤報告（只讀）。用法：node scripts/report-steps.mjs [日數，預設 14]
// 需要環境變數 SUPABASE_PROJECT_REF、SUPABASE_ACCESS_TOKEN（經代理注入時可留空）；雲端工作環境要加 NODE_USE_ENV_PROXY=1
const days=Math.min(90,Math.max(1,Number(process.argv[2])||14)),ref=process.env.SUPABASE_PROJECT_REF
if(!ref)throw new Error('請設定 SUPABASE_PROJECT_REF')
const query=async sql=>{const token=process.env.SUPABASE_ACCESS_TOKEN
 const r=await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify({query:sql,read_only:true})})
 if(!r.ok)throw new Error(`${r.status} ${await r.text()}`);return r.json()}
const since=`day > (now() at time zone 'Asia/Hong_Kong')::date - ${days}`
const label={open:'開啟遊戲',ready:'載入完成',create:'立卷',month:'過一月',choice:'作出選擇',trial_won:'贏試煉',equip:'換上第一件兵器',practice:'修煉',guide_done:'完成引導',guide_skip:'略過引導',breakthrough:'突破',stage10:'過第 10 關',stage20:'過第 20 關',stage40:'過第 40 關',online:'進入同遊',death:'身故'}
// 只計期內立卷嘅裝置，逐步計有幾多部做到
const funnel=await query(`with fresh as (select device,min(day) as d0 from public.jianghu_steps where step='create' and ${since} group by device)
 select s.step,count(distinct s.device)::int as devices from public.jianghu_steps s join fresh using(device) where s.${since} group by s.step`)
const total=funnel.find(r=>r.step==='create')?.devices??0
console.log(`近 ${days} 日新立卷 ${total} 部裝置`)
for(const step of Object.keys(label)){const n=funnel.find(r=>r.step===step)?.devices??0;console.log(`${label[step]}\t${n}\t${total?Math.round(n/total*100):0}%`)}
const [back]=await query(`with fresh as (select device,min(day) as d0 from public.jianghu_steps where step='create' and ${since} group by device)
 select count(*)::int as base,count(*) filter(where exists(select 1 from public.jianghu_steps s where s.device=fresh.device and s.day=d0+1))::int as back from fresh where d0 < (now() at time zone 'Asia/Hong_Kong')::date`)
console.log(`次日回來 ${back.back}／${back.base}（${back.base?Math.round(back.back/back.base*100):0}%）`)
const errors=await query(`select version,key,min(message) as message,min(source) as source,sum(n)::int as n from public.jianghu_client_errors where ${since} group by version,key order by n desc limit 15`)
console.log(errors.length?'\n最多嘅錯誤':'\n未有錯誤記錄');for(const e of errors)console.log(`${e.n}\t${e.version}\t${e.message}\t${e.source}`)
