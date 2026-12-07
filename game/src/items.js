// The item registry: every thing Pippa can carry, in one place. Scenes and
// the engine refer to items by id; the name, the line Pippa says when she
// looks at it, and the icon the inventory paints all live here, so adding
// an item never means teaching the engine a new trick.
//
// `icon` names a painter in paint.js (drawItemIcon). GAME_FACTS.items in
// config.js counts these entries and scenes.js checks the two agree.

export const ITEM_SPECTACLES = 'spectacles';
export const ITEM_DRAWER_KEY = 'drawer-key';
export const ITEM_MATCHES = 'matches';
export const ITEM_SHED_KEY = 'shed-key';
export const ITEM_FISH = 'fish';
export const ITEM_OIL_CAN = 'oil-can';
export const ITEM_OIL_CAN_FULL = 'oil-can-full';
export const ITEM_CRANK = 'crank-handle';
export const ITEM_LENS_CLOTH = 'lens-cloth';

export const ITEMS = {
  [ITEM_SPECTACLES]: {
    name: "Grandpa's Spectacles",
    icon: 'spectacles',
    blurb: 'Grandpa Bram can read a tide table through these — and very little without them.',
  },
  [ITEM_DRAWER_KEY]: {
    name: 'Drawer Key',
    icon: 'drawer-key',
    blurb: 'A small brass key, warm from Grandpa Bram\'s waistcoat pocket.',
  },
  [ITEM_MATCHES]: {
    name: 'Matches',
    icon: 'matches',
    blurb: 'A box of long lighthouse matches. One good strike is all a lamp asks.',
  },
  [ITEM_SHED_KEY]: {
    name: 'Shed Key',
    icon: 'shed-key',
    blurb: 'A heavy iron key, green at the edges from the sea air.',
  },
  [ITEM_FISH]: {
    name: 'A Mackerel',
    icon: 'fish',
    blurb: 'Still flapping. Miso the cat would trade a whole drawer for this.',
  },
  [ITEM_OIL_CAN]: {
    name: 'Oil Can (empty)',
    icon: 'oil-can',
    blurb: 'The lamp oil can, bone dry. The barrel down at the dock is full, though.',
  },
  [ITEM_OIL_CAN_FULL]: {
    name: 'Oil Can (full)',
    icon: 'oil-can-full',
    blurb: 'Full of lamp oil, heavy and sloshing. Enough to light the night.',
  },
  [ITEM_CRANK]: {
    name: 'Crank Handle',
    icon: 'crank-handle',
    blurb: 'The handle that turns the lens. Without it the light stands still.',
  },
  [ITEM_LENS_CLOTH]: {
    name: "Grandma's Lens Cloth",
    icon: 'lens-cloth',
    blurb: 'Linen, soft as breath, with Grandma\'s G stitched in red. Salt film fears it.',
  },
};

/** The registry entry for an id, or null when the id is not an item. */
export function itemDef(id) {
  return ITEMS[id] ?? null;
}
