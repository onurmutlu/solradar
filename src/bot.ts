import {analyze} from './core.js';
export const packages=[{code:'launch',name:'Devnet Launch Setup',usd:49},{code:'site',name:'Token + Website Setup',usd:149},{code:'pro',name:'Analysis Bot (monthly)',usd:9.99}];
export async function reply(text:string,scan=analyze){
 const [cmd,arg]=text.trim().split(/\s+/);
 switch(cmd?.split('@')[0]){
 case '/start':return 'SOLRADAR Devnet demo. /scan MINT | /plans | /order launch. No live payments.';
 case '/plans':return packages.map(p=>p.code+': '+p.name+' — $'+p.usd).join('\n');
 case '/order':return packages.some(p=>p.code===arg)?'Demo quote requested; no order or payment created. Contact the operator.':'Unknown plan. Use /plans.';
 case '/scan':if(!arg)return 'Usage: /scan MINT';try{return JSON.stringify(await scan(arg));}catch{return 'Devnet mint lookup failed.';}
 default:return 'Use /start';
 }
}
async function run(){
 const token=process.env.TELEGRAM_BOT_TOKEN;
 if(!token||process.env.ENABLE_BOT!=='yes') throw Error('Explicit enable and bot token required');
 async function api(method:string,data:object){
 const r=await fetch('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(40000)});
 const j=await r.json() as any;if(!r.ok||!j.ok)throw Error('Telegram API request failed');return j.result;
 }
 let offset=0;while(true){for(const u of await api('getUpdates',{offset,timeout:25,allowed_updates:['message']})){
 offset=u.update_id+1;if(u.message?.chat?.type==='private'&&typeof u.message.text==='string')await api('sendMessage',{chat_id:u.message.chat.id,text:await reply(u.message.text)});
 }}
}
if(process.argv[1]?.endsWith('/bot.js'))run().catch(e=>{console.error(e.message);process.exitCode=1});
