import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../functions/api/tts.js',import.meta.url),'utf8');
const {onRequestPost}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('TTS blocks paid upstream when cache unavailable or limit exceeded',async()=>{
 const oldCache=globalThis.caches,oldFetch=globalThis.fetch;
 let calls=0;
 globalThis.fetch=async()=>{calls++;return new Response('audio')};
 const invoke=()=>onRequestPost({request:new Request('https://example.test/api/tts',{method:'POST',body:JSON.stringify({text:'Merhaba'})}),env:{AZURE_SPEECH_KEY:'test',AZURE_SPEECH_REGION:'northeurope'}});
 try{
  globalThis.caches=undefined;
  assert.equal((await invoke()).status,429);
  globalThis.caches={default:{match:async()=>{throw Error('cache down')}}};
  assert.equal((await invoke()).status,429);
  globalThis.caches={default:{match:async()=>new Response('30'),put:async()=>{}}};
  assert.equal((await invoke()).status,429);
  assert.equal(calls,0);
  globalThis.caches={default:{match:async()=>undefined,put:async()=>{}}};
  assert.equal((await invoke()).status,200);
  assert.equal(calls,1);
 }finally{globalThis.caches=oldCache;globalThis.fetch=oldFetch}
});
