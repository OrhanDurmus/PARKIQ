import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=html.indexOf('const boundedDriveCenter='),end=html.indexOf('const startDrive3d=',start);
assert.ok(start>0&&end>start);
const source=html.slice(start,end);
function camera({mode='normal',interval=16.6667,offset=100}={}){
 let now=0,x=0,count=0,max=0,followGps=true,qaCameraState='RETURNING',qaReturnOffset=null,qaResetZoom=false,qaLastCameraZoom=17,returnFrame=null;
 let nextFrame=0;
 const frames=new Map(),requestAnimationFrame=f=>{frames.set(++nextFrame,f);return nextFrame},performance={now:()=>now},document={hidden:false},console={debug(){}};
 const drivePose={lng:offset/100000,lat:0,bearing:0},drive3dReady=true,drive3dVehicle=null,drivingCamera={vehicleY:.65,pitch:45};
 const $=()=>({classList:{contains:()=>true}});
 const drive3d={getZoom:()=>17,isZooming:()=>false,getCenter:()=>({lng:x,lat:0}),project:([lng])=>({x:lng*100000,y:0}),getContainer:()=>({getBoundingClientRect:()=>({width:390,height:800,top:0})}),jumpTo:o=>{assert.equal(o.zoom,17);max=Math.max(max,Math.abs(o.center[0]-x)*100000);x=o.center[0];count++}};
 const update=eval(source+';updateDriveCamera');
 update();if(mode==='double'){update();assert.equal(frames.size,1)}
 if(mode==='pause')followGps=false;
 if(mode==='touch')qaCameraState='USER_INTERACTING';
 if(mode==='hidden')document.hidden=true;
 while(frames.size&&now<9000){now+=interval;const [id,fn]=frames.entries().next().value;frames.delete(id);fn()}
 assert.ok(max<=2.00001,'camera exceeded 2px step: '+max);assert.equal(frames.size,0);
 return {x:Math.round(x*100000),state:qaCameraState,count,now};
}
for(const fps of [20,30,60,120])test('camera returns without a new GPS fix at '+fps+' FPS',()=>{
 const r=camera({interval:1000/fps}); assert.equal(r.x,100);assert.equal(r.state,'FOLLOWING');
});
test('concurrent GPS camera updates do not queue two animation frames',()=>{
 const r=camera({mode:'double'});assert.equal(r.x,100);assert.equal(r.state,'FOLLOWING');
});
for(const mode of ['pause','touch','hidden'])test('camera return respects '+mode,()=>{
 const r=camera({mode});assert.equal(r.x,0);assert.equal(r.count,1);
});
test('large offset stops scheduling after the bounded return window',()=>{
 const r=camera({offset:10000});assert.ok(r.now>=8000&&r.now<8100);assert.equal(r.state,'RETURNING');
});
test('stopping routing cancels an outstanding return frame',()=>{
 assert.match(html,/const stopDrive3d=\(\)=>\{if\(returnFrame!==null\)\{cancelAnimationFrame\(returnFrame\);returnFrame=null;\}/);
});
