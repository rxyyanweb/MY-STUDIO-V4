import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import * as T from '../../public/vendor/three/three.module.js'
import { newLayout, drawLabel, headPoint, rememberLens, overlayCamera } from '../lib/blocky/labels.js'
import { chooseGlide, segmentHits, resetHistory } from '../lib/blocky/shot-safety.js'
import { safeCaptionY } from '../lib/blocky/captions.js'
import callout from '../custom/callout-label.js'
import speech from '../custom/speech-bubble.js'
import { createReport, inspect } from '../../public/quality.js'

registerHooks({resolve(name, context, next) {
  if (name === 'three' || name.startsWith('three/addons/')) {
    const path = name === 'three' ? 'three.module.js' : 'jsm/'+name.slice(13)
    return { shortCircuit:true, url:new URL('../../public/vendor/three/'+path,import.meta.url).href }
  }
  return next(name,context)
}})
const {propContact} = await import('../lib/blocky/check.js')
function canvas() {
  const drawn = []
  return new Proxy({ drawn, measureText(t) { return {width: Array.from(t).length*Number(this.font.match(/([.\d]+)px/)[1])*0.65} },
    fillText(t){drawn.push(t)},createLinearGradient() {return {addColorStop(){}}}
  },{get(o,k) {return k in o ? o[k] : () => {}}})
}
for (const [W,H] of [[1080,1920],[1920,1080],[1080,1080],[720,1280],[1280,720]]) {
  test('Names, dialogue and callouts stay in frame '+W+'x'+H, () => {
    const layout = newLayout(W,H), ctx = canvas(), at=[W*0.5,H*0.49], r=0.07*H
    const first = drawLabel(ctx,layout,{at,r,title:'RAYYAN', sub:'Team captain'})
    const second = drawLabel(ctx,layout,{at,r,title:'Maya'})
    assert.ok(first.y+first.h < at[1]-r)
    assert.ok(second.y+second.h <= first.y || first.y+first.h <= second.y || second.x >= first.x+first.w || first.x >= second.x+second.w)
    callout.draw(ctx,{layout,W,H,at,r,label:'Data '.repeat(40),sub:'Text '.repeat(50),badge:'ALERT'.repeat(20),targetX:0.99,targetY:0.92})
    speech.draw(ctx,{layout,at,r,W,H,text:'X'.repeat(100)})
    assert.equal(layout.cards.length,4)
    assert.ok(ctx.drawn.some(t => t.endsWith('…')))
    for (const b of layout.cards) assert.ok(b.x>=0 && b.y>=0 && b.x+b.w <= W && b.y+b.h <= H)
  })
}
test('Callout respects legacy text and invisible owners', () => {
  const ctx=canvas(), opts={ W:1080,H:1920,hasOwner:true,at:null,label:'Key',sub:'Locker 3' }
  callout.draw(ctx,opts)
  assert.deepEqual(ctx.drawn,[])
  callout.draw(ctx,{...opts,targetX:0.4,targetY:0.2})
  assert.deepEqual(ctx.drawn,['Key','Locker 3'])
})
test('Captions react to moving labels without a camera move', () => {
  const env = {camera:{}, W:1000,H:1000,labelLayout:newLayout(1000,1000)}
  assert.equal(safeCaptionY(env,0.68,0.03,0.2),0.68)
  env.labelLayout.cards.push({x:300,y:600,w:400,h:140})
  assert.notEqual(safeCaptionY(env,0.68,0.03,0.2),0.68)
})
test('Rendered lens drives projection and rejects heads behind the camera', () => {
  const cam = new T.PerspectiveCamera(40, 1, 0.1, 100), head=new T.Object3D()
  const person={parts:{head}, root:head}
  head.position.set(1,0,-6)
  rememberLens(cam)
  cam.fov=90; cam.updateProjectionMatrix()
  assert.ok(headPoint(person,overlayCamera(cam),1000,1000).at[0] > headPoint(person,cam,1000,1000).at[0])
  head.position.z=6
  assert.equal(headPoint(person,cam,1000,1000),null)
})
test('Swept camera detects a thin wall, tries straight path, then cuts', () => {
  const a = new T.Vector3(0,1,0), b=new T.Vector3(10,1,0), arc=new T.Vector3(0,0,2)
  const wall = new T.Box3(new T.Vector3(4.99,0,-1),new T.Vector3(5,2,3))
  assert.ok(segmentHits(a,b,wall))
  assert.equal(chooseGlide(a,b,arc,[wall]),null)
  wall.min.z=1.5
  assert.equal(chooseGlide(a,b,arc,[wall]).lengthSq(),0)
  wall.min.z=-1; wall.max.z=0.5
  assert.equal(chooseGlide(a,b,arc,[wall]),arc)
})
test('Lens history resets on seeks, cuts and scene changes at all output rates', () => {
  for (const fps of [30,48,60]) {
    const base={fps,dt:1/fps,distance:0.16}
    assert.equal(resetHistory(base),false)
    for (const change of [{cut:true},{changedScene:true},{dt:-0.1},{dt:0.14},{changedShot:true}]) assert.ok(resetHistory({...base,...change}))
    assert.equal(resetHistory({...base,changedShot:true,transition:true}),false)
  }
})
test('Hollow props, rotated local centers and invisible pieces', () => {
  const part=new T.Mesh(new T.BoxGeometry(0.5,1,0.5))
  const group=new T.Group()
  for(const sign of [-1,1]) group.add(new T.Mesh(new T.BoxGeometry(0.3,3,2).translate(sign*2,0,0)))
  group.rotation.y=Math.PI/2; group.updateMatrixWorld(true)
  assert.equal(propContact(part,group),false)
  part.position.z=-2; part.updateMatrixWorld(true)
  assert.equal(propContact(part,group),true)
  group.children[1].visible=false
  assert.equal(propContact(part,group),false)
})
test('Frame report keeps first time and separates warnings and unverified frames',async () => {
  const runner={inspectFrames:async (a,b)=>Array.from({length:b-a},(_,i)=>({shot:1,covered:a+i>0,
    errors:[6,7,8].includes(a+i)?['CLIP']:[],warnings:a+i===2?['HAND']:[]}))}
  const r=await inspect(runner,19,createReport(60),()=>{},()=>false)
  assert.deepEqual([r.frames,r.errors,r.warnings,r.unchecked,r.rows[0].time,r.rows[0].count],[19,1,1,1,0.1,3])
  await assert.rejects(inspect(runner,30,createReport(30),()=>{},()=>true),/aborted/)
  await assert.rejects(inspect({inspectFrames:async()=>[]},30,createReport(30),()=>{},()=>false),/Incomplete/)
})
test('Browser scripts parse and quality checks precede writable output', () => {
  for (const file of ['studio','engine-runner']) {
    const html=readFileSync(new URL('../../public/'+file+'.html',import.meta.url),'utf8')
    const src=file==='studio'?readFileSync(new URL('../../public/studio.js',import.meta.url),'utf8'):html.split('<script type="module">')[1].split('</script>')[0]
    const syntax=spawnSync(process.execPath,['--input-type=module','--check'],{input:src,encoding:'utf8'})
    assert.equal(syntax.status,0,syntax.stderr)
    if (file === 'studio') {
      assert.ok(src.indexOf('await inspect(')>0 && src.indexOf('await inspect(')<src.indexOf('customWritable = await'))
      assert.ok(src.indexOf('if (rw.FK_ISSUES?.length)')>0 && src.indexOf('if (rw.FK_ISSUES?.length)')<src.indexOf('videoEncoder.encode(vf'))
    }
  }
})

test('High and ultra use a higher bitrate with a standard fallback', async () => {
  const { exportBitrates } = await import('../../public/quality.js')
  for (const fps of [30,48,60]) {
    const [base] = exportBitrates(1080,1920,fps,'balanced')
    const [high] = exportBitrates(1080,1920,fps,'high')
    const [ultra,fallback] = exportBitrates(1080,1920,fps,'ultra')
    assert.ok(ultra > high && high > base)
    assert.equal(fallback,base)
  }
})
test('Quality UI stops a failed export before opening a file and seeks to the bad frame', async () => {
  const html=readFileSync(new URL('../../public/studio.js',import.meta.url),'utf8')
  const source=html.slice(html.indexOf("    const qualityButton ="),html.indexOf("    qualityButton.addEventListener('click'"))
  const makeElement=()=>({style:{},dataset:{},disabled:false,children:[],classList:{add(){},remove(){}},
    replaceChildren(){this.children=[]},append(x){this.children.push(x)},addEventListener(k,f){this[k]=f}})
  const elements = {}, get = id => elements[id] ??= makeElement()
  let writes=0,position=-1,error=''
  const runner={FPS:30,seek:async t=>{position=t},inspectFrames:async (a,b)=>
    Array.from({length:b-a},(_,i)=>({covered:true,errors:a+i===4?['CLIP: arm']:[]}))}
  const state={isRendering:false,engineReady:true,size:[720,1280],fps:30,dur:0.6,supportedVideoCfg:{},
    chosenFileHandle:{createWritable:async()=>{writes++;throw Error('Unexpected write')}}}
  const bindings={state,createReport,inspect,$:get,document:{createElement:makeElement},getRunnerWin:()=>runner,
    getRunnerCanvas:()=>({width:720,height:1280}),getCleanFilename:()=>'mock.mp4',showError:m=>{error=m},
    clearError(){},stopPreview(){},pauseAllStandaloneAudio(){},syncReadout(){},showToast(){},jumpToTime:runner.seek}
  for(const id of ['btnRender','btnPlay','scrubber','btnChooseLocation','outputFilenameInput',
    'btnAbort','progressWrap','renderResult','progressFill','progressFrames','progressSpeed','previewAudio','saveMp4Link']) bindings[id]=get(id)
  const run=new Function(...Object.keys(bindings),source+'; return renderMp4Gpu;')(...Object.values(bindings))
  await run(false)
  assert.match(error,/flagged/)
  assert.equal(writes,0)
  assert.equal(position,4/30)
  assert.equal(state.isRendering,false)
  assert.equal(get('qualityButton').disabled,false)
  position=-1
  await get('qualityList').children[0].click()
  assert.equal(position,4/30)
  runner.inspectFrames=async(a,b)=>Array.from({length:b-a},()=>({covered:true}))
  await run(true)
  assert.equal(writes,0)
  assert.equal(get('qualityList').children.length,0)
  assert.equal(get('qualitySummary').dataset.level,'ok')
})
