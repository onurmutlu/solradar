import {devnet} from './core.js';
async function check(){
 const c=await devnet();
 console.log(JSON.stringify({network:'devnet',genesis:await c.getGenesisHash(),slot:await c.getSlot('confirmed'),mintTransaction:'not executed'}));
}
check().catch(e=>{console.error(e.message);process.exitCode=1});
