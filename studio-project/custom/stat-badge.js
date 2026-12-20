import { newLayout, drawLabel } from '../lib/blocky/labels.js'

export default {
  kind: 'screen',
  draw(ctx, { W,H,layout,shotTe,label = 'POWER', value = 'x2', color = '#ffcd64' }) {
    return drawLabel(ctx,layout ?? newLayout(W,H),{ at:[0,H*0.12], title:String(value), sub:label,
      mode:'value', accent:color, age:shotTe, offset:[0,0] })
  }
}
