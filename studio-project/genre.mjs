// Genre profiles (v3.8): the pacing and the checks follow the story's genre (story.json "genre"), not comedy for all.
// Measured comedy numbers come from the reference shorts (research/directing-*.md); the other genres were set from the
// battle test (5 fresh agents: horror, sports, space, heist, pet) where comedy pacing fought the genre.
//   shot      seconds per shot the planner aims for (a line of `dur` s wants about dur / shot shots)
//   faceHold  seconds a face may hold on screen before the "frozen face" note (dread and grief hold longer)
//   onePlace  the most of the lines one place may hold (a match, a heist, a planet live in one venue)
//   ending    "question": end on a comment question; "any": a question or a warm last image is fine
//   wps       the slowest narration (words a second) before the pace note
export const GENRES = {
  comedy: { shot: 1.1, faceHold: 2.0, onePlace: 0.7, ending: 'question', wps: 3.2,
    premise: 'one rule or trait taken literally + its ironic reversal, sayable in 3 s',
    beats: 'hook (over the signature action) -> setup -> escalation x3, each bigger -> reversal -> payoff -> callback gag -> comment question' },
  horror: { shot: 2.0, faceHold: 4.5, onePlace: 1.0, ending: 'any', wps: 2.3,
    premise: 'a threat felt before it is seen; the reveal flips it; a last sting says it is not over',
    beats: 'calm -> first sign (a sound, eyes, a shadow) -> it comes closer -> investigation (held, slow) -> scare (a sudden cut) -> release (it was nothing) -> sting (it was something)' },
  heartfelt: { shot: 2.0, faceHold: 4.5, onePlace: 0.85, ending: 'any', wps: 2.3,
    premise: 'a bond, a loss or a fear, a return; the emotion carried by one object between them',
    beats: 'the bond (warm) -> the loss or the low point (quiet, held) -> waiting or searching -> the return -> the warm image (callback to the object)' },
  action: { shot: 0.9, faceHold: 2.0, onePlace: 1.0, ending: 'question', wps: 3.2,
    premise: 'an underdog, a stake, one big play that goes a way nobody expected',
    beats: 'stakes -> underdog -> setback -> the big play (one held wide that shows the whole move) -> the result -> twist' },
  adventure: { shot: 1.3, faceHold: 3.0, onePlace: 1.0, ending: 'question', wps: 2.8,
    premise: 'a strange world with one rule; the hero bends it; it bends back',
    beats: 'arrival (a wide of the world) -> the want -> obstacle or creature x3 -> the discovery -> twist' },
  heist: { shot: 1.4, faceHold: 3.0, onePlace: 1.0, ending: 'question', wps: 2.8,
    premise: 'a plan with one rule; the rule nearly fails; the twist steals the steal',
    beats: 'the target -> the crew and the guard (who sees what) -> the grab -> the near miss (held, the guard closes in) -> the escape -> twist' },
  thriller: { shot: 1.2, faceHold: 3.2, onePlace: 1.0, ending: 'question', wps: 3.0,
    premise: 'Shape H — true-feeling incident or survival lock-in with ticking clock, 3 escalating obstacles, early detail escape, twist',
    beats: 'date/incident hook -> stuck setup (clock/battery/lock) -> obstacle x3 + CCTV/clock proof -> clever escape with planted detail -> twist -> comment question' },
  mystery: { shot: 1.35, faceHold: 3.5, onePlace: 1.0, ending: 'question', wps: 2.8,
    premise: 'Shape I — myth or urban legend test with 3-2-1 dare, escalating weird proofs, unexpected payoff',
    beats: 'rumor setup -> the dare/test (3-2-1) -> weird proof x3 -> peak anomaly -> unexpected payoff -> comment question' },
  challenge: { shot: 0.95, faceHold: 2.2, onePlace: 1.0, ending: 'question', wps: 3.2,
    premise: 'Shape J — extreme prize challenge or last-to-leave with 3 distinct rivals, 3 eliminations, clever underdog win',
    beats: 'prize hook + glass-box rule -> 3 rivals intro -> elimination x3 (escalating) -> underdog trick win -> comment question' },
  luxury: { shot: 1.05, faceHold: 2.4, onePlace: 0.85, ending: 'question', wps: 3.1,
    premise: 'Shape K — billionaire mansion/supercar flex meets an absurd hidden rule that rivals copy and suffer 3x',
    beats: 'luxury flex hook -> absurd hidden rule -> rival copies x3 & backfires 3x harder -> reversal flex -> comment question' },
}
// the older story "kind" values and v4.0 shapes map onto a genre
const KIND_TO_GENRE = {
  comedy: 'comedy', school: 'comedy', town: 'comedy', chant: 'comedy', own: 'comedy', scary: 'horror',
  survival: 'thriller', thriller: 'thriller', myth: 'mystery', mystery: 'mystery', challenge: 'challenge', luxury: 'luxury',
}
export function genreOf(story = {}) { const g = story.genre ?? KIND_TO_GENRE[story.kind] ?? 'comedy'; return { name: GENRES[g] ? g : 'comedy', ...(GENRES[g] ?? GENRES.comedy) } }
