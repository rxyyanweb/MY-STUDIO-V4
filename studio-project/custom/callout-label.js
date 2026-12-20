import { drawLabel, newLayout } from '../lib/blocky/labels.js'

// A screen target takes precedence over the speaker. Both historical field sets are supported.
export default {
  kind: 'screen',
  draw(ctx, o) {
    const { W,H,at,r,layout,side,dx,dy,te,shotTe } = o
    const x = o.targetX ?? o.x, y = o.targetY ?? o.y
    const pinned = x != null || y != null
    if (!pinned && o.hasOwner && !at) return
    const target = pinned || !at ? [W*(x ?? 0.52),H*(y ?? 0.44)] : at
    const accent = o.accent ?? ({ alert:'#ff876c', gold:'#ffce65', tech:'#80ceff', success:'#60f3cc' }[o.tone] ?? '#ffce65')
    const sign = side === 'left' ? -1 : side === 'right' ? 1 : target[0] > W/2 ? -1 : 1
    return drawLabel(ctx,layout ?? newLayout(W,H),{
      at: target, r: pinned ? 0 : r, title: o.title ?? o.label ?? 'Clue', sub: o.subtitle ?? o.sub,
      badge: o.badge, accent, age: shotTe ?? te, mode: 'callout',
      offset: [(dx ?? sign*0.23)*W, (dy ?? -0.14)*H]
    })
  }
}
