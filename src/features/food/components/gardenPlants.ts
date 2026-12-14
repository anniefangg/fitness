/**
 * The garden's plants: small marks drawn at one stroke on a 24-unit field, in the hand of
 * the tab glyphs. Path data only, so the year page and anything that renders the garden
 * elsewhere (a widget image) draw the same plants. Which one a day grows is fixed by its
 * date (`plantFor`), so a day always looks the same.
 */
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

export const PLANTS: readonly string[] = [
  // sprout
  'M12 21V11M12 13c-4 0-6-2-6-5 4 0 6 2 6 5ZM12 11c0-3 2-5 6-5 0 3-2 5-6 5Z',
  // round flower
  'M12 21v-8M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 18c-1.5 0-3-1-3-2.5',
  // tulip
  'M12 21v-8M8 5c0 5 1.5 8 4 8s4-3 4-8l-2 2-2-3-2 3-2-2Z',
  // mushroom
  'M5 12a7 7 0 0 1 14 0ZM10.5 12v6a1.5 1.5 0 0 0 3 0v-6',
  // grass
  'M6 21c0-5 1-8 2-10M12 21c0-7 0-10 0-14M18 21c0-5-1-8-2-10M9 21c0-3 .5-5 1-6M15 21c0-3-.5-5-1-6',
  // apple
  'M12 8c-4-2-7 1-7 5 0 4 3 8 7 7 4 1 7-3 7-7 0-4-3-7-7-5ZM12 8c0-2 1-4 3-5',
  // daisy
  `M12 21v-9.5${circle(12, 8, 1.4)}${circle(12, 4.4, 1.6)}${circle(15.4, 6.9, 1.6)}${circle(14.1, 10.9, 1.6)}${circle(9.9, 10.9, 1.6)}${circle(8.6, 6.9, 1.6)}`,
  // cactus
  'M10 21V7a2 2 0 0 1 4 0v14M10 14H8a2 2 0 0 1-2-2v-2M14 16h2a2 2 0 0 0 2-2v-3M7 21h10',
  // round tree
  'M12 21v-7M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 17l2.5-2M9 21h6',
  // pine
  'M12 3 8 9h2.5L7 14h3l-3.5 4.5h11L14 14h3l-3.5-5H16ZM12 18.5V21',
  // pumpkin
  'M12 8c-5 0-8 2.5-8 6s3 6 8 6 8-2.5 8-6-3-6-8-6ZM12 8c-2 1.5-3 3.5-3 6s1 4.5 3 6M12 8c2 1.5 3 3.5 3 6s-1 4.5-3 6M12 8c0-2 .5-3 2-4',
  // snail
  'M3 19h14c2 0 3-1 3-3v-4M20 12l1-2.5M20 12l-1.5-2.5M14 19a5.5 5.5 0 1 0-5.5-5.5c0 2 1.5 3.5 3.5 3.5a2.5 2.5 0 0 0 0-5',
  // carrot
  'M8 9h8l-3 12h-2ZM12 9V4M12 9 9 5M12 9l3-4M10 13h3M10.5 17h2',
  // leaf
  'M6 20C5 12 9 5 19 4c1 9-4 15-13 16ZM6 20c3-6 7-10 12-14',
  // bells
  'M8 21c0-8 3-13 9-15M13 9.5a2 2 0 1 0 4 0ZM10 13a2 2 0 1 0 4 0ZM8.5 16.5a1.7 1.7 0 1 0 3.4 0Z',
  // clover
  `M12 13v8${circle(12, 7, 3)}${circle(8.5, 12, 3)}${circle(15.5, 12, 3)}`,
  // reeds
  'M10.5 21V11M9 5.5a1.5 1.5 0 0 1 3 0v4a1.5 1.5 0 0 1-3 0ZM10.5 4V2.5M16 21c0-6 .5-9 2-12M6 21c0-4-.5-6-1.5-8',
  // spiral flower
  'M12 21v-9M12 12a4.5 4.5 0 1 1 4.5-4.5 3 3 0 1 1-6 0 1.5 1.5 0 0 1 3 0M12 17c2 0 3.5-1 4-2.5',
  // cherries
  `${circle(8, 17, 2.5)}${circle(16, 18, 2.5)}M8 14.5c1-5 3-8 6-10M16 15.5c0-5-1-8-2-11M14 4.5c2-1 4-.5 5 1-2 1-4 .5-5-1Z`,
  // pear
  'M12 6c-1.5 0-2.5 1.5-2.5 3.5 0 2-3 3-3 6.5 0 3 2.5 5 5.5 5s5.5-2 5.5-5c0-3.5-3-4.5-3-6.5C14.5 7.5 13.5 6 12 6ZM12 6c0-1.5.500-2.5 1.5-3.5',
  // sunflower
  `M12 21v-8${circle(12, 10, 3)}M12 4.5V3M16.2 5.8l1.1-1.1M7.8 5.8 6.7 4.7M17.5 10H19M5 10h1.5M16.2 14.2l1.1 1.1M7.8 14.2l-1.1 1.1M12 18c-2 0-3.5-1-4-2.5`,
  // fern
  'M12 21V4M12 7 9 5M12 7l3-2M12 10.5 8 8M12 10.5 16 8M12 14l-5-3M12 14l5-3M12 17.5l-5.5-3M12 17.5l5.5-3',
  // bush
  'M5 20h14M7 20a4 4 0 0 1-1-7.5 4.5 4.5 0 0 1 8-3 4 4 0 0 1 4 6.5A3 3 0 0 1 17 20',
  // strawberry
  'M12 8c-4-2-7 0-7 4 0 4 4 8 7 9 3-1 7-5 7-9 0-4-3-6-7-4ZM12 8 9 5M12 8V4M12 8l3-3M9.5 13v.01M14.5 13v.01M12 16.5v.01',
  // rainbow
  'M4 19a8 8 0 0 1 16 0M7.5 19a4.5 4.5 0 0 1 9 0M11 19a1 1 0 0 1 2 0',
];
