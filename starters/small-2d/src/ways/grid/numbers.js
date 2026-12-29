// A board, one move at a time. "board": "groups" (touching ones of a kind are taken together, the rest falls down) or "pairs" (turn two, find the like).
export const N = {
  groups: { cols: 7, rows: 8, least: 2, big: 6, moves: [0.4, 0.4, 0.4, 0.55, 0.9, 1.4, 2], free: 16 }, // six or more at once leave a bright one, which takes all round it; moves for each one asked for, by how many kinds lie there
  pairs: { sizes: [[3, 4], [4, 4], [4, 5], [5, 6]], back: 0.75 },      // two unlike lie open so long, or until the next is turned: nobody waits
  hold: { take: 0.02, big: 0.055, match: 0.03 },
};
export const OWN = {
  name: 'Tide Market', line: 'Clear the stall crate by crate: take the touching ones together and bring the crab trader her shells.', play: 'grid', board: 'groups',
  world: { kind: 'sea' }, hero: { body: 'crab' }, things: [{ thing: 'shell' }, { thing: 'fish' }, { thing: 'star' }, { thing: 'bubble' }, { thing: 'gem' }],
  levels: 3, goal: { kind: 'gather', what: 'shell', count: 16, say: 'Bring me shells!', won: 'A good tide for trade.', lost: 'The tide is out. Once more?' },
};
export const KNOWN = ['board', 'moves', 'size', 'thing'];
