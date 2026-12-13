// Simplified illustrations. x = sideways, y = up, z = forward. Units are metres.
// pelvis: hip position. lean: trunk angle from upright (90 = face down, -90 = lying on the back).
// hR/hL: hand targets, fR/fL: ankle targets. Left side mirrors the right unless given.
// arch: middle of the back pushed to the front (+) or rounded (-). e/k: elbow and knee direction.
const stand = { pelvis: [0, .9, 0], lean: 2, hR: [.26, .86, .05], fR: [.13, .06, 0], e: [.2, -.3, -1], k: [0, 0, 1] };
const seat = { pelvis: [0, .52, 0], lean: -5, hR: [.22, .6, .2], fR: [.17, .06, .44], e: [1, -.4, -.6], k: [0, 1, .3] };
const box = (size, pos, rx = 0) => ({ type: 'box', size, pos, rx });
const SEAT = box([.42, .1, .38], [0, .39, -.02]);
const BACK = box([.36, .7, .08], [0, .85, -.2], -.09);

export const DEMOS = {
  'Machine chest press': {
    a: { ...seat, hR: [.27, .92, .15] }, b: { ...seat, hR: [.2, .94, .52] },
    props: [SEAT, BACK, { type: 'grips' }],
    checks: ['Handles at middle of chest', 'Shoulder blades on the pad', 'Soft elbows at the end'],
    mistake: { label: 'Shoulders shrugged, elbows flared high', part: 'arms', a: { shrug: .09, e: [1, .7, -.2] }, b: { shrug: .09, e: [1, .7, -.2] } }
  },
  'Lat pulldown': {
    a: { ...seat, lean: -8, hR: [.36, 1.56, .08], e: [1, -.6, 0] }, b: { ...seat, lean: -10, hR: [.3, 1.08, .14], e: [1, -1, 0] },
    props: [SEAT, box([.5, .1, .12], [0, .68, .34]), { type: 'bar' }, { type: 'cable', anchor: [0, 2.05, .2] }],
    checks: ['Chest up', 'Pull elbows down to your sides', 'Bar in front, to upper chest'],
    mistake: { label: 'Swinging the body back', part: 'torso', b: { lean: -42 } }
  },
  'Seated cable row': {
    a: { ...seat, pelvis: [0, .5, 0], lean: 10, hR: [.09, .8, .56], fR: [.14, .3, .74], e: [.6, -.3, -1] },
    b: { ...seat, pelvis: [0, .5, 0], lean: -3, hR: [.13, .76, .14], fR: [.14, .3, .74], e: [.6, -.3, -1] },
    props: [box([.3, .1, .8], [0, .36, .1]), box([.45, .3, .06], [0, .28, .83], -.3), { type: 'grips' }, { type: 'cable', anchor: [0, .7, 1.25] }],
    checks: ['Sit tall', 'Pull to lower ribs', 'Squeeze shoulder blades'],
    mistake: { label: 'Rounding the back', part: 'torso', a: { lean: 26, arch: -.11 }, b: { lean: 18, arch: -.11 } }
  },
  'Face pull': {
    a: { ...stand, hR: [.08, 1.45, .52], e: [1, .1, -.2] }, b: { ...stand, hR: [.3, 1.57, .12], e: [1, .1, -.2] },
    props: [{ type: 'grips' }, { type: 'cable', anchor: [0, 1.6, 1.1] }],
    checks: ['Rope at face height', 'Elbows high', 'Stand tall, do not lean'],
    mistake: { label: 'Leaning back with too much weight', part: 'torso', b: { lean: -24 } }
  },
  'Biceps curl': {
    a: stand, b: { ...stand, hR: [.24, 1.33, .2] },
    props: [{ type: 'dumbbells' }],
    checks: ['Elbows stay by your sides', 'Wrists straight', 'Lower slowly'],
    mistake: { label: 'Swinging from the hips', part: 'torso', b: { lean: -20, hR: [.24, 1.38, .08] } }
  },
  'Triceps pushdown': {
    a: { ...stand, lean: 8, hR: [.11, 1.22, .34] }, b: { ...stand, lean: 8, hR: [.13, .84, .18] },
    props: [{ type: 'bar' }, { type: 'cable', anchor: [0, 2.05, .5] }],
    checks: ['Elbows pinned to ribs', 'Only forearms move', 'Straighten fully, no snap'],
    mistake: { label: 'Elbows drifting forward', part: 'arms', b: { hR: [.13, 1.08, .52], e: [.2, -1, .3] } }
  },
  'Leg press': {
    a: { pelvis: [0, .45, 0], lean: -40, hR: [.27, .42, .02], fR: [.15, .74, .46], e: [1, 0, -.5], k: [0, 1, -.3] },
    b: { pelvis: [0, .45, 0], lean: -40, hR: [.27, .42, .02], fR: [.15, .96, .68], e: [1, 0, -.5], k: [0, 1, -.3] },
    start: 'Bottom', end: 'Top',
    props: [box([.45, .1, .34], [0, .33, -.02]), box([.4, .72, .08], [0, .66, -.36], -.7), { type: 'footplate' }],
    checks: ['Hips stay on the seat', 'Knees follow toes', 'Do not lock the knees'],
    mistake: { label: 'Going so deep that hips lift', part: 'torso', a: { pelvis: [0, .54, .02], fR: [.15, .66, .3], arch: -.08 } }
  },
  'Goblet squat': {
    a: { pelvis: [0, .9, 0], lean: 4, hR: [.06, 1.24, .2], fR: [.17, .06, .03], e: [.5, -1, 0], k: [.3, 0, 1] },
    b: { pelvis: [0, .5, -.18], lean: 33, hR: [.06, .8, .36], fR: [.17, .06, .03], e: [.5, -1, 0], k: [.3, 0, 1] },
    props: [{ type: 'goblet' }],
    checks: ['Heels flat', 'Knees follow toes', 'Chest up'],
    mistake: { label: 'Chest drops and heels lift', part: 'torso', b: { lean: 68, arch: -.1, fR: [.17, .15, .03], toe: [0, -.13, .11], hR: [.06, .6, .55] } }
  },
  'Leg curl': {
    a: { pelvis: [0, .66, 0], lean: 90, hR: [.22, .45, .55], fR: [.11, .66, -.86], toe: [0, -.13, -.03], e: [1, -.3, 0], k: [0, -1, -.3] },
    b: { pelvis: [0, .66, 0], lean: 90, hR: [.22, .45, .55], fR: [.11, 1.05, -.36], toe: [0, -.03, -.14], e: [1, -.3, 0], k: [0, -1, -.3] },
    props: [box([.34, .12, 1.15], [0, .5, .07]), { type: 'ankleRoll' }],
    checks: ['Knees just off the bench edge', 'Hips pressed down', 'Return slowly'],
    mistake: { label: 'Hips lifting off the pad', part: 'torso', b: { pelvis: [0, .82, 0], lean: 104 } }
  },
  'Calf raise': {
    a: { ...stand, fR: [.12, .08, 0], toe: [0, -.06, .14] }, b: { ...stand, pelvis: [0, 1.01, .02], hR: [.26, .97, .07], fR: [.12, .19, .02], toe: [0, -.17, .1] },
    props: [],
    checks: ['Rise straight up', 'Pause 1 second on top', 'Full stretch at the bottom'],
    mistake: { label: 'Bending forward and bouncing', part: 'torso', b: { lean: 24 } }
  },
  'Plank': {
    a: { pelvis: [0, .27, 0], lean: 80, hR: [.13, .05, .78], fR: [.11, .12, -.855], toe: [0, -.1, .06], e: [0, -1, -.3], k: [0, -1, 0] },
    hold: true,
    props: [{ type: 'mat' }],
    checks: ['Elbows under shoulders', 'Straight line head to heels', 'Keep breathing'],
    mistake: { label: 'Hips sagging', part: 'torso', a: { pelvis: [0, .17, 0], lean: 74, arch: .09 } }
  },
  'Bird dog': {
    a: { pelvis: [0, .5, 0], lean: 88, hR: [.2, .05, .52], fR: [.11, .08, -.43], hL: [-.2, .05, .52], fL: [-.11, .08, -.43], toe: [0, -.05, -.13], e: [1, 0, -.3], k: [0, -1, .6] },
    b: { pelvis: [0, .5, 0], lean: 88, hR: [.14, .55, 1.08], fR: [.11, .08, -.43], hL: [-.2, .05, .52], fL: [-.11, .52, -.86], toe: [0, -.05, -.13], e: [1, 0, -.3], k: [0, -1, .6] },
    props: [{ type: 'mat' }],
    checks: ['Back flat like a table', 'Opposite arm and leg', 'Hold 2 seconds'],
    mistake: { label: 'Reaching too high and arching', part: 'torso', b: { hR: [.14, .9, .98], fL: [-.11, .92, -.72], arch: .11 } }
  },
  'Incline dumbbell press': {
    view: 'Side',
    a: { pelvis: [0, .5, .1], lean: -55, hR: [.33, .84, -.12], fR: [.22, .06, .52], e: [1, -.7, .3], k: [0, 1, .3] },
    b: { pelvis: [0, .5, .1], lean: -55, hR: [.18, 1.34, -.3], fR: [.22, .06, .52], e: [1, -.7, .3], k: [0, 1, .3] },
    props: [box([.3, .08, .28], [0, .39, .12]), box([.3, .78, .09], [0, .54, -.24], -.96), { type: 'dumbbells', side: true }],
    checks: ['Bench at about 30°', 'Elbows slightly tucked', 'Feet flat'],
    mistake: { label: 'Elbows flared and too deep', part: 'arms', a: { hR: [.46, .7, -.36], e: [1, 0, -.6] }, b: { e: [1, 0, -.6] } }
  },
  'Chest-supported row': {
    view: 'Side',
    a: { pelvis: [0, .7, -.1], lean: 45, hR: [.23, .52, .3], fR: [.17, .06, -.55], e: [.5, .2, -1], k: [0, 0, 1] },
    b: { pelvis: [0, .7, -.1], lean: 45, hR: [.25, .86, .08], fR: [.17, .06, -.55], e: [.5, .2, -1], k: [0, 0, 1] },
    props: [box([.22, .72, .08], [0, .7, .2], .785), { type: 'dumbbells' }],
    checks: ['Chest stays on the bench', 'Pull to your hips', 'Neck relaxed'],
    mistake: { label: 'Chest lifting off the bench', part: 'torso', b: { lean: 18 } }
  },
  'Light lateral raise': {
    a: stand, b: { ...stand, hR: [.77, 1.37, .11], e: [0, -1, -.3] },
    props: [{ type: 'dumbbells', side: true }],
    checks: ['Very light weight', 'Stop at shoulder height', 'Arms slightly in front'],
    mistake: { label: 'Going above the shoulders and shrugging', part: 'arms', b: { hR: [.67, 1.76, .08], shrug: .08 } }
  },
  'Hammer curl': {
    a: stand, b: { ...stand, hR: [.24, 1.33, .2] },
    props: [{ type: 'dumbbells', upright: true }],
    checks: ['Palms face each other', 'Elbows still', 'No swinging'],
    mistake: { label: 'Using momentum', part: 'torso', b: { lean: -20, hR: [.24, 1.38, .08] } }
  },
  'Incline push-up': {
    a: { pelvis: [0, .73, 0], lean: 44, hR: [.27, .57, .46], fR: [.11, .11, -.6], toe: [0, -.09, .07], e: [.7, -.2, -1], k: [0, 0, 1] },
    b: { pelvis: [0, .51, .17], lean: 62, hR: [.27, .57, .46], fR: [.11, .11, -.6], toe: [0, -.09, .07], e: [.7, -.2, -1], k: [0, 0, 1] },
    props: [box([.8, .1, .3], [0, .5, .52]), box([.7, .45, .08], [0, .22, .6])],
    checks: ['Body in one straight line', 'Chest to the edge', 'Elbows angled back'],
    mistake: { label: 'Hips sagging', part: 'torso', a: { pelvis: [0, .6, .06], lean: 36, arch: .1 }, b: { pelvis: [0, .4, .19], lean: 50, arch: .1 } }
  },
  'Light Romanian deadlift': {
    view: 'Side',
    a: { pelvis: [0, .9, 0], lean: 3, hR: [.19, .86, .13], fR: [.13, .06, 0], e: [.3, 0, -1], k: [0, 0, 1] },
    b: { pelvis: [0, .86, -.2], lean: 70, hR: [.19, .48, .2], fR: [.13, .06, 0], e: [.3, 0, -1], k: [0, 0, 1] },
    props: [{ type: 'dumbbells', side: true }],
    checks: ['Push hips back', 'Back flat', 'Weights close to legs'],
    mistake: { label: 'Rounding the back', part: 'torso', b: { pelvis: [0, .88, -.08], lean: 68, arch: -.14, hR: [.19, .34, .52] } }
  },
  'Split squat': {
    a: { pelvis: [0, .85, -.02], lean: 4, hR: [.27, .86, .05], fR: [.13, .06, .38], fL: [-.13, .13, -.45], toeL: [0, -.11, .09], e: [.2, -.3, -1], k: [0, 0, 1], kL: [0, -1, .7] },
    b: { pelvis: [0, .53, -.02], lean: 6, hR: [.27, .54, .08], fR: [.13, .06, .38], fL: [-.13, .13, -.45], toeL: [0, -.11, .09], e: [.2, -.3, -1], k: [0, 0, 1], kL: [0, -1, .7] },
    props: [],
    checks: ['Front foot flat', 'Back knee straight down', 'Chest tall'],
    mistake: { label: 'Front heel lifting, knee shooting forward', part: 'legs', b: { pelvis: [0, .56, .2], fR: [.13, .15, .38], toe: [0, -.13, .1], lean: 18 } }
  },
  'Leg extension': {
    a: { pelvis: [0, .66, 0], lean: -8, hR: [.26, .58, .05], fR: [.13, .22, .42], e: [1, 0, -.6], k: [0, 1, .5] },
    b: { pelvis: [0, .66, 0], lean: -8, hR: [.26, .58, .05], fR: [.13, .64, .86], toe: [0, .09, .11], e: [1, 0, -.6], k: [0, 1, .5] },
    props: [box([.42, .1, .42], [0, .53, .06]), box([.36, .7, .08], [0, .98, -.22], -.14), { type: 'ankleRoll' }],
    checks: ['Knees level with the pivot', 'Straighten and pause', 'Lower slowly'],
    mistake: { label: 'Kicking so hard the hips lift', part: 'torso', b: { lean: -10, pelvis: [0, .8, .06] } }
  },
  'Hip thrust': {
    a: { pelvis: [0, .19, -.07], lean: -55, hR: [.2, .26, -.02], fR: [.16, .06, .5], e: [1, 0, -.5], k: [0, 1, 0] },
    b: { pelvis: [0, .48, .02], lean: -90, hR: [.2, .57, .02], fR: [.16, .06, .5], e: [1, 0, -.5], k: [0, 1, 0] },
    props: [box([.9, .38, .28], [0, .19, -.62])],
    checks: ['Chin tucked', 'Squeeze glutes on top', 'Ribs down'],
    mistake: { label: 'Arching the lower back', part: 'torso', b: { pelvis: [0, .62, .02], lean: -104, arch: .15 } }
  },
  'Side plank': {
    a: { pelvis: [0, .17, 0], spine: [0, .42, .91], front: [1, 0, 0], hR: [0, .3, .02], hL: [.3, .05, .55], fR: [0, .17, -.84], fL: [0, .07, -.84], toe: [.13, 0, 0], e: [0, -1, 0], k: [1, 0, 0] },
    b: { pelvis: [0, .31, 0], spine: [0, .24, .97], front: [1, 0, 0], hR: [0, .45, .02], hL: [.3, .05, .55], fR: [0, .17, -.84], fL: [0, .07, -.84], toe: [.13, 0, 0], e: [0, -1, 0], k: [1, 0, 0] },
    start: 'Rest', end: 'Hold', view: 'Side', long: true,
    props: [{ type: 'mat' }],
    checks: ['Elbow under shoulder', 'Lift hips to a straight line', 'Breathe'],
    mistake: { label: 'Hips dropping', part: 'torso', b: { pelvis: [0, .19, 0], spine: [0, .4, .92] } }
  },
  'Dead bug': {
    a: { pelvis: [0, .13, 0], lean: -90, hR: [.21, .68, -.52], fR: [.11, .55, .43], hL: [-.21, .68, -.52], fL: [-.11, .55, .43], e: [1, 0, 0], k: [0, 1, -.3], toe: [0, .07, .12] },
    b: { pelvis: [0, .13, 0], lean: -90, hR: [.21, .2, -1.08], fR: [.11, .55, .43], hL: [-.21, .68, -.52], fL: [-.11, .2, .85], e: [1, 0, 0], k: [0, 1, -.3], toe: [0, .07, .12] },
    props: [{ type: 'mat' }],
    checks: ['Lower back pressed down', 'Opposite arm and leg', 'Move slowly'],
    mistake: { label: 'Lower back lifting off the floor', part: 'torso', b: { arch: .15 } }
  },

  'Sitting at your desk': {
    view: 'Side',
    posture: true, hold: true,
    a: { pelvis: [0, .52, 0], lean: -4, hR: [.17, .76, .38], fR: [.15, .06, .44], e: [.4, -.6, -1], k: [0, 1, .3] },
    props: [SEAT, BACK, box([.9, .04, .5], [0, .72, .6]), box([.42, .28, .03], [0, 1.12, .76])],
    checks: ['Hips back in the chair', 'Screen top near eye level', 'Feet flat, elbows near 90°'],
    mistake: { label: 'Slouching with head forward', part: 'torso', a: { pelvis: [0, .52, .12], lean: -16, arch: -.14, headFwd: .14 } }
  },
  'Standing tall': {
    view: 'Side',
    posture: true, hold: true,
    a: stand, props: [],
    checks: ['Ears over shoulders', 'Ribs over hips', 'Weight on whole foot'],
    mistake: { label: 'Head forward, upper back rounded', part: 'torso', a: { lean: 8, arch: -.09, headFwd: .13 } }
  },
  'Picking up a weight': {
    view: 'Side',
    posture: true, start: 'Stand', end: 'Reach',
    a: { pelvis: [0, .9, 0], lean: 3, hR: [.2, .86, .12], fR: [.18, .06, 0], e: [.3, 0, -1], k: [.3, 0, 1] },
    b: { pelvis: [0, .46, -.2], lean: 47, hR: [.16, .3, .24], fR: [.18, .06, 0], e: [.3, 0, -1], k: [.3, 0, 1] },
    props: [{ type: 'dumbbells', side: true }],
    checks: ['Bend hips and knees', 'Back flat', 'Keep the weight close'],
    mistake: { label: 'Straight legs and rounded back', part: 'torso', b: { pelvis: [0, .86, -.14], lean: 82, arch: -.14, hR: [.16, .34, .46] } }
  }
};
