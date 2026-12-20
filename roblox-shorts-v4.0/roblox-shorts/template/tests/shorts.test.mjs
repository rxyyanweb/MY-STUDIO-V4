import assert from 'node:assert/strict'
import test from 'node:test'
import {draftWords, wordAt, shortsGlide, shortsLook, shortsTravel} from '../lib/blocky/shorts.js'
import {renderCaptions, resolveCaptionStyle} from '../lib/blocky/captions.js'

test('Narration words follow the timestamps and clear during a pause',()=>{
  const w=[{word:'“First!”',start:0.12,end:0.3},{word:"can't",start:0.35,end:0.68}]
  assert.equal(wordAt(w,0),'')
  assert.equal(wordAt(w,0.131),'First')
  assert.equal(wordAt(w,.35),"can't")
  assert.equal(wordAt(w,.92),'')
  assert.equal(wordAt(w,.2),'First')
})
test('Draft timing covers the beat without replacing real direction cues',()=>{
  assert.deepEqual(draftWords('',2),[])
  const words=draftWords('The train left.',2.31)
  assert.equal(words.length,3)
  assert.ok(Math.abs(words.at(-1).end-2.31)<1e-6)
  assert.equal(words[1].start,words[0].end)
})
test('Camera defaults to a cut and respects explicit transitions and travel limits',()=>{
  assert.equal(shortsGlide({}),false)
  assert.equal(shortsGlide({transition:'glide'}),true)
  assert.equal(shortsGlide({transition:'whip',cut:'hard'}),false)
  assert.equal(shortsTravel(0,9,'face',1),0)
  assert.equal(shortsTravel(20,12,'wide',.31),.31)
  assert.ok(shortsTravel(.5,10,'face',1)<shortsTravel(.5,10,'medium',1))
})
test('Classic can override Shorts and explicit caption preferences survive',()=>{
  try {
    globalThis.FK_SHORTS=false
    assert.equal(resolveCaptionStyle({visualPreset:'shorts'}).style,'viral-pop')
    globalThis.FK_SHORTS=true
    assert.equal(resolveCaptionStyle({}).style,'shorts')
    assert.equal(resolveCaptionStyle({caption:'game'}).style,'game')
  } finally { delete globalThis.FK_SHORTS }
})
test('Portrait text is a single centered white word with a dark outline',()=>{
  const marks=[]
  const ctx={save(){},restore(){},measureText(t){return {width:t.length*55}},
    strokeText(...args){marks.push([this.strokeStyle,...args])},fillText(...args){marks.push([this.fillStyle,...args])}}
  renderCaptions({ctx,story:{caption:'shorts'},words:draftWords('A night train',2),W:1080,H:1920,raw:.89})
  assert.equal(marks.length,2)
  assert.deepEqual(marks[0].slice(0,3),['#08070c','night',540])
  assert.equal(marks[1][0],'#ffffff')
  assert.ok(Math.abs(marks[1][3]/1920-.745)<.006)
})
test('Day, neon and night grades use separate shadow and practical light settings',()=>{
  const day=shortsLook('day','day','street'),night=shortsLook('cinematic','night','street'),lab=shortsLook('neon','night','lab')
  assert.ok(lab.bloom>night.bloom && night.bloom>day.bloom)
  assert.ok(night.shadow[2]>day.shadow[2])
})
