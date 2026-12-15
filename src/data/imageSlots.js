import { STUDIO_PORTRAIT_URL, WORKS } from './works';

export const IMAGE_SLOTS = [
  {
    id: 'hero-portrait',
    label: 'Homepage Hero Image',
    location: 'Hero Section · Right Portrait Frame',
    defaultUrl: STUDIO_PORTRAIT_URL,
  },
  {
    id: 'artist-portrait',
    label: 'Artist Profile Image',
    location: 'About Harsha Section · Studio Portrait',
    defaultUrl: STUDIO_PORTRAIT_URL,
  },
  {
    id: 'work-0',
    label: 'Tattoo Gallery Image 1',
    location: 'Selected Works · Serpent & Dagger (Neo-Traditional)',
    defaultUrl: WORKS[0].img,
  },
  {
    id: 'work-1',
    label: 'Tattoo Gallery Image 2',
    location: 'Selected Works · Chrysanthemum Sleeve (Neo-Japanese)',
    defaultUrl: WORKS[1].img,
  },
  {
    id: 'work-2',
    label: 'Tattoo Gallery Image 3',
    location: 'Selected Works · Single-Needle Study (Fine Line)',
    defaultUrl: WORKS[2].img,
  },
  {
    id: 'work-3',
    label: 'Tattoo Gallery Image 4',
    location: 'Selected Works · Stipple Armor (Blackwork)',
    defaultUrl: WORKS[3].img,
  },
];
