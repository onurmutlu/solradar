import {Keypair,PublicKey,SystemProgram,Transaction,sendAndConfirmTransaction} from '@solana/web3.js';
import {MINT_SIZE,TOKEN_PROGRAM_ID,createInitializeMintInstruction,getAssociatedTokenAddressSync,createAssociatedTokenAccountInstruction,createMintToInstruction,createSetAuthorityInstruction,AuthorityType,getMint} from '@solana/spl-token';
import {createCreateMetadataAccountV3Instruction} from '@metaplex-foundation/mpl-token-metadata';
import {readFileSync} from 'node:fs';
import {devnet,metadata,units} from './core.js';
async function main(){
 const data=metadata('SOLRADAR AI','SRAD',process.env.METADATA_URI||'https://example.invalid/token.json');
 const amount=units('100000000',6);
 if(process.env.EXECUTE_DEVNET!=='yes'){console.log(JSON.stringify({mode:'dry-run',data,amount:amount.toString(),network:'devnet'}));return;}
 if(!process.env.METADATA_URI||!process.env.DEVNET_KEYPAIR)throw Error('Metadata URI and dedicated devnet wallet required');
 const connection=await devnet();
 const payer=Keypair.fromSecretKey(Uint8Array.from(JSON.parse(readFileSync(process.env.DEVNET_KEYPAIR,'utf8'))));
 const mint=Keypair.generate(),ata=getAssociatedTokenAddressSync(mint.publicKey,payer.publicKey);
 const program=new PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');
 const [pda]=PublicKey.findProgramAddressSync([Buffer.from('metadata'),program.toBuffer(),mint.publicKey.toBuffer()],program);
 const rent=await connection.getMinimumBalanceForRentExemption(MINT_SIZE);
 const tx=new Transaction().add(
 SystemProgram.createAccount({fromPubkey:payer.publicKey,newAccountPubkey:mint.publicKey,space:MINT_SIZE,lamports:rent,programId:TOKEN_PROGRAM_ID}),
 createInitializeMintInstruction(mint.publicKey,6,payer.publicKey,null),
 createAssociatedTokenAccountInstruction(payer.publicKey,ata,payer.publicKey,mint.publicKey),
 createMintToInstruction(mint.publicKey,ata,payer.publicKey,amount),
 createCreateMetadataAccountV3Instruction({metadata:pda,mint:mint.publicKey,mintAuthority:payer.publicKey,payer:payer.publicKey,updateAuthority:payer.publicKey},{createMetadataAccountArgsV3:{data,isMutable:false,collectionDetails:null}}),
 createSetAuthorityInstruction(mint.publicKey,payer.publicKey,AuthorityType.MintTokens,null));
 const sig=await sendAndConfirmTransaction(connection,tx,[payer,mint]);
 const result=await getMint(connection,mint.publicKey);
 if(result.supply!==amount||result.mintAuthority||result.freezeAuthority)throw Error('Postcondition failed');
 console.log(JSON.stringify({mint:mint.publicKey.toBase58(),signature:sig,metadata:pda.toBase58(),network:'devnet'}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
