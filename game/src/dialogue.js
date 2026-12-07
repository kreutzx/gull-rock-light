// The conversations. Each builder reads the state and returns the lines
// for this meeting — so Bram and Hoot remember: Bram answers one way
// before his spectacles come back and another way after, and Hoot's hints
// always point at the next thing the story needs, because he has been
// watching Pippa work.
//
// A line is [speaker, text]. An empty speaker is narration.

import { hasItem } from './state.js';
import { ITEM_FISH, ITEM_LENS_CLOTH, ITEM_SPECTACLES } from './items.js';

export const PIPPA = 'Pippa';
export const BRAM = 'Grandpa Bram';
export const HOOT = 'Hoot';
export const MISO = 'Miso';
export const NARRATION = '';

/** Talking to Grandpa Bram in his armchair. */
export function bramTalk(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      [BRAM, 'I saw the beam sweep past my window, child. Steady as a heartbeat.'],
      [PIPPA, 'The mail boat saw it too, Grandpa. She\'ll round the point safe.'],
      [BRAM, 'Your grandmother lit that lamp forty years. She\'d say the light is in good hands.'],
    ];
  }
  if (f.spectaclesGiven) {
    if (state.bramSeenWithFish) {
      return [
        [BRAM, 'Still carrying that mackerel? Miso has dreamed of less.'],
        [PIPPA, 'It\'s for the drawer, Grandpa. A fair trade.'],
      ];
    }
    if (hasItem(state, ITEM_LENS_CLOTH) && !f.lensPolished) {
      return [
        [BRAM, 'Is that your grandma\'s polishing cloth you\'ve got there? I\'d know that red G anywhere.'],
        [PIPPA, 'Off its hook by the lamp, Grandpa. The lens is filmed with salt.'],
        [BRAM, 'Then persuade it, don\'t scrub it. That was her whole method — with lenses, and with grandfathers.'],
      ];
    }
    if (f.canFilled && !f.lampLit) {
      return [
        [BRAM, 'Oil aboard, by the smell of you. Then up you go, child: polish her clear, light her, and turn her.'],
        [PIPPA, 'And you, Grandpa?'],
        [BRAM, 'I shall keep the fire — and Miso — company. A keeper\'s work is mostly waiting well.'],
      ];
    }
    if (!f.drawerOpened) {
      return [
        [BRAM, 'The drawer, child — the little brass key. Mind Miso: she has claimed the top of it for a throne.'],
        [PIPPA, 'One mackerel should settle the matter.'],
      ];
    }
    return [
      [BRAM, 'Matches and the shed key — good girl. Remember: the lamp wants oil before flame.'],
      [PIPPA, 'Oil, then flame, then turn the lens. Like you taught me.'],
      [BRAM, 'Like the light taught us both.'],
    ];
  }
  if (hasItem(state, ITEM_SPECTACLES)) {
    return [
      [BRAM, 'Is that a glint of my spectacles you\'ve got there, child?'],
      [PIPPA, 'Right here, Grandpa. Let me put them in your hand.'],
      [NARRATION, 'Use the spectacles on Grandpa Bram to hand them over.'],
    ];
  }
  if (!state.met.bram) {
    return [
      [PIPPA, 'Grandpa? The lamp\'s gone dark, and the mail boat rounds the point at dusk.'],
      [BRAM, 'Who\'s that? ...Pippa? Child, everything past my nose is porridge these days.'],
      [BRAM, 'We\'ll light her, never fear. But first — my spectacles. I left them up by the lamp.'],
      [BRAM, 'Bring them down, and I\'ll read the tide note and tell you what the evening wants.'],
    ];
  }
  return [
    [BRAM, 'My spectacles, child — up in the lamp room, where I left them. Brass and tortoiseshell.'],
    [PIPPA, 'On my way, Grandpa.'],
  ];
}

/** The lines for handing Bram his spectacles — the story's first hinge. */
export function bramSpectaclesGiven(state) {
  return [
    [PIPPA, 'Here, Grandpa. Careful — one arm is loose.'],
    [BRAM, 'Ahh. There\'s the world again. And there\'s you, clear as a bell.'],
    [BRAM, 'Now — the tide note. "Lamp to be lit by dusk. Oil low. Crank in the shed." Just as I feared.'],
    [BRAM, 'Take the drawer key, child. Matches and the shed key are in the parlour drawer.'],
    [PIPPA, 'The one Miso sleeps on?'],
    [BRAM, 'The very throne. You\'ll need diplomacy. Or a fish.'],
  ];
}

/** Talking to Hoot the owl, at the cottage window or on the garden fence. */
export function hootTalk(state) {
  const f = state.flags;
  const lines = [];
  if (!state.met.hoot) {
    lines.push(
      [HOOT, 'Hoo. Hoo. The keeper\'s granddaughter, out at dusk.'],
      [PIPPA, 'Hoot! The lamp\'s dark and the boat is coming.'],
      [HOOT, 'Then I shall watch you mend it. It is my best seat, the dark.'],
    );
  }
  if (f.lampLit) {
    if (!state.hootSeenLit) {
      lines.push(
        [HOOT, 'You turned the night back on. The gulls are complaining. I am not.'],
        [PIPPA, 'Thank you for the hints, Hoot.'],
        [HOOT, 'I merely said what I saw. You did the doing, small keeper.'],
      );
    } else {
      lines.push([HOOT, 'Round and round she goes. All is well at Gull Rock.']);
    }
    return lines;
  }
  if (hasItem(state, ITEM_FISH)) {
    lines.push(
      [HOOT, 'Something smells fishy, and for once it is not the plot.'],
      [PIPPA, 'It\'s a bribe, Hoot. For a cat on a drawer.'],
    );
    return lines;
  }
  if (!f.spectaclesGiven) lines.push([HOOT, 'Bram\'s eyes first, child. Everything at Gull Rock starts with Bram\'s eyes.']);
  else if (!f.drawerOpened) lines.push([HOOT, 'Cats sit on warm secrets. Bribe the cat, open the drawer.']);
  else if (!f.shedOpened) lines.push([HOOT, 'An iron key, a green shed. Even a gull could solve that one.']);
  else if (!f.canFilled) lines.push([HOOT, 'An empty can rattles. A full one sloshes. Yours, I hear, still rattles.']);
  else if (!f.lensPolished) lines.push([HOOT, 'A dim lens is a shy light. The old keeper\'s cloth hangs by the lamp — wipe her clear, small keeper.']);
  else lines.push([HOOT, 'Oil, then flame, then turn the lens. In that order — like a story.']);
  return lines;
}

/** Miso, on being petted without a fish in hand. */
export function misoTalk(state) {
  if (state.flags.catMoved) {
    return [
      [MISO, 'Purr... purr...'],
      [PIPPA, 'Warm fire, full belly. You drive a hard bargain, Miso.'],
    ];
  }
  return [
    [MISO, 'Mrrp.'],
    [PIPPA, 'That drawer is not a bed, your majesty.'],
    [MISO, '...'],
    [PIPPA, 'She\'s not moving for compliments. Something smellier is required.'],
  ];
}
