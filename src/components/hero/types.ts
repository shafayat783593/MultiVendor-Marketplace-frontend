/** The 15 colours that re-theme the whole hero when the shoe changes. */
export const THEME_KEYS = [
  'bgA', // stage top and bottom
  'bgB', // light band in the middle
  'bgDeep', // top glow and darkest edge
  'glow', // band highlight
  'ink', // body text
  'sub', // small capital subtitles
  'esp', // dark fills: pill, select dot, progress bar
  'gold', // pill text and rings
  'burnt', // "new" dots and bag badge
  'tip', // progress tip and drop shadows
  'pale', // the big heading word
  'sh', // every soft shadow
  'disc', // thumbnail circle
  'keyInk', // icons inside white circles
  'hexS', // hexagon outline
] as const;

export type ThemeKey = (typeof THEME_KEYS)[number];
export type Theme = Record<ThemeKey, string>;

export interface Slide {
  colourway: string;
  name: string;
  isNew: boolean;
  image: string;
  /** size of the image file in pixels */
  width: number;
  height: number;
  /** where the shoe is inside the image: [left, top, right, bottom], each 0..1 */
  bbox: [number, number, number, number];
  price: number;
  /** real product that "Add to bag" puts in the cart. Empty = open the shop instead. */
  productId: string;
  theme: Theme;
}

/** Everything an admin can change from the dashboard. */
export interface HeroConfig {
  enabled: boolean;
  wheelSteps: boolean;
  autoplay: boolean;
  startIndex: number;
  heading: string;
  category: string;
  descriptionLine1: string;
  descriptionLine2: string;
  accountLabel: string;
  badge: string;
  deliveryText: string;
  features: { title: string; subtitle: string }[];
  slides: Slide[];
}
