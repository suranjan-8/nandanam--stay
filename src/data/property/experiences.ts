export type ExperiencePhoto = {
  src: string;
  alt: string;
  position?: string;
};

const images = "/images/illustrative/experience";
const destinations = "/images/destinations/palakkad";

export const pathHero: ExperiencePhoto = {
  src: `${images}/living-path-verandah.webp`,
  alt: "Illustrative Kerala verandah with a tea table and cane chair beside a shaded garden",
};

export const pathInvitation: ExperiencePhoto = {
  src: `${images}/living-path-hibiscus.webp`,
  alt: "Illustrative red hibiscus among shaded garden foliage",
  position: "40% center",
};

export const livingPath = [
  {
    id: "morning",
    title: "Morning Walks",
    description: "Quiet lanes, fields and village paths set the pace for a morning in Palakkad.",
    photos: [{ src: `${images}/morning.webp`, alt: "Illustrative morning sunlight under a canopy of garden trees", position: "52% 44%" }],
    shape: "M .05 .38 C .10 .11 .28 .01 .51 .06 S .89 .03 .96 .24 C 1.01 .38 .93 .58 .92 .75 S .76 .98 .55 .96 C .32 .95 .04 .90 .02 .70 C 0 .59 .01 .50 .05 .38 Z",
  },
  {
    id: "flavours",
    title: "Local Flavours",
    description: "Idli, chutney and banana-leaf meals offer a glimpse of Kerala’s everyday food traditions.",
    photos: [{ src: `${images}/living-path-flavours.webp`, alt: "Illustrative idlis and chutney served on a banana leaf", position: "49% 58%" }],
    shape: "M .06 .45 C .14 .19 .33 .23 .51 .09 S .87 .02 .95 .24 C 1.03 .42 .98 .61 .88 .78 S .64 .98 .47 .93 C .29 .92 .29 .84 .13 .85 S -.01 .66 .06 .45 Z",
  },
  {
    id: "craft",
    title: "Craft & Culture",
    description: "Palm-leaf weaving is one way to look closer at the region’s craft traditions.",
    photos: [{ src: `${images}/living-path-craft.webp`, alt: "Illustrative close-up of hands weaving green palm leaves", position: "55% 54%" }],
    shape: "M .03 .35 C .08 .12 .21 .08 .38 .11 S .61 -.01 .77 .06 C .91 .12 1 .32 .98 .56 S .82 .84 .68 .91 C .50 1.02 .32 .98 .20 .90 S -.02 .61 .03 .35 Z",
  },
  {
    id: "palakkad",
    title: "Explore Palakkad",
    description: "Forts, temple architecture and countryside offer different ways to discover the district.",
    photos: [
      { src: `${images}/living-path-heritage.webp`, alt: "Illustrative Kerala heritage building under trees", position: "49% 56%" },
      { src: `${destinations}/fort.webp`, alt: "Illustrated view of the stone walls of Palakkad Fort", position: "50% 54%" },
      { src: `${destinations}/countryside.webp`, alt: "Illustrated view of Palakkad fields and foothills", position: "51% 53%" },
    ],
    shape: "M .09 .15 C .26 -.05 .39 .03 .58 .11 S .89 .08 .95 .34 C .99 .52 1.02 .70 .94 .84 S .75 1 .58 .96 C .35 .94 .12 .84 .05 .65 S -.02 .33 .09 .15 Z",
  },
  {
    id: "evening",
    title: "Evenings at Nandanam",
    description: "A slower end to the day, with time to unwind and talk as the light fades.",
    photos: [{ src: `${images}/living-path-twilight.webp`, alt: "Illustrative silhouettes of coconut palms against the evening sky", position: "50% 54%" }],
    shape: "M .04 .46 C .12 .24 .27 .18 .41 .10 S .65 .04 .77 .15 C .86 .25 1.01 .38 .99 .61 S .83 .93 .66 .96 C .49 .99 .34 .89 .20 .90 S -.04 .71 .04 .46 Z",
  },
] as const;
