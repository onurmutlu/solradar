import {PublicKey, Connection} from '@solana/web3.js';
import {getMint,TOKEN_PROGRAM_ID} from '@solana/spl-token';
export const RPC='https://api.devnet.solana.com';
export const GENESIS='EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG';
export async function devnet(connection=new Connection(RPC,'confirmed')){
 if(connection.rpcEndpoint!==RPC || await connection.getGenesisHash()!==GENESIS) throw Error('Devnet only');
 return connection;
}
export function units(supply:string,decimals:number){
 if(!/^[1-9][0-9]*$/.test(supply)||!Number.isInteger(decimals)||decimals<0||decimals>9)throw Error('Invalid supply/decimals');
 const amount=BigInt(supply)*10n**BigInt(decimals);
 if(amount>2n**64n-1n)throw Error('Supply exceeds u64');
 return amount;
}
export function metadata(name:string,symbol:string,uri:string){
 if(!name.trim()||Buffer.byteLength(name)>32||!/^[A-Z0-9]{1,10}$/.test(symbol)||Buffer.byteLength(uri)>200)throw Error('Invalid metadata');
 const url=new URL(uri);if(url.protocol!=='https:'||url.username||url.password)throw Error('HTTPS metadata required');
 return {name,symbol,uri,sellerFeeBasisPoints:0,creators:null,collection:null,uses:null};
}
export function flags(m:{mintAuthority:unknown;freezeAuthority:unknown;supply:bigint}){
 return [m.mintAuthority?'Mint authority active':null,m.freezeAuthority?'Freeze authority active':null,m.supply===0n?'Zero supply':null].filter(Boolean);
}
export async function analyze(address:string){
 const c=await devnet();const mint=new PublicKey(address);
 const m=await getMint(c,mint,'confirmed',TOKEN_PROGRAM_ID);
 return {network:'devnet',mint:mint.toBase58(),rawSupply:m.supply.toString(),decimals:m.decimals,flags:flags(m),disclaimer:'Authority checks only; not a safety rating or investment advice.'};
}
export function poolPlan(mint:string,quote:string,baseAmount:string,quoteAmount:string){
 const a=new PublicKey(mint),b=new PublicKey(quote);
 if(a.equals(b))throw Error('Distinct mints needed');
 if(units(baseAmount,0)<=0n||units(quoteAmount,0)<=0n)throw Error('Positive raw amounts needed');
 return {network:'devnet',protocol:'Raydium CPMM',mint:a.toBase58(),quote:b.toBase58(),baseAmount,quoteAmount,status:'planning-only',broadcast:false};
}
