// One page per screensaver effect, under /screensaver/<slug>/ (English only, indexed, no
// ads). The hub, /screensaver/, is the "screensaver" tool in tools.ts and runs every
// effect; each page here runs the same ScreensaverTool, opened on its own effect.
//
// Keep `slug`, `frame`, `name` and `title` as the first four fields, in that order:
// scripts/generate-og-images.mjs reads them with a regex.
import type { ToolFaq } from "@/lib/tools";

export interface ScreensaverEffect {
  /** URL segment: /screensaver/<slug>/. */
  slug: string;
  /** The effect's index in ScreensaverTool's LABELS: the frame the page opens on. */
  frame: number;
  /** Short label for cards and the breadcrumb. */
  name: string;
  /** H1 and <title>. */
  title: string;
  tagline: string;
  /** Meta description, 115–160 characters. */
  description: string;
  keywords: string[];
  /** ISO date of the last change to this page's copy or its effect. Sitemap lastmod. */
  updatedAt: string;
  /** "About" paragraphs: where the effect comes from and how this version behaves. */
  about: string[];
  howTo: string[];
  faq: ToolFaq[];
  /** Pages that back the history in `about`. */
  sources?: { label: string; url: string }[];
}

const EXIT_STEP =
  "Press Esc, or tap the middle of the screen and choose Exit, to leave. ← / →, or a tap on either side, switches to another screensaver.";
const AWAKE_STEP =
  "Keep awake is off by default, so your screen dims and sleeps on its usual schedule. Turn it on to keep the display lit.";

export const SCREENSAVER_EFFECTS: ScreensaverEffect[] = [
  {
    slug: "3d-pipes",
    frame: 3,
    name: "3D Pipes",
    title: "3D Pipes Screensaver Online",
    tagline: "The classic Windows pipes, rebuilt in WebGL: lit tubes, ball or elbow joints, and the odd teapot.",
    description:
      "Free 3D Pipes screensaver in your browser. The classic Windows pipes grow full-screen in real 3D, with ball, elbow or mixed joints and a rare teapot.",
    keywords: [
      "3d pipes screensaver",
      "pipes screensaver",
      "windows pipes screensaver",
      "3d pipes online",
      "windows 95 pipes screensaver",
      "pipes screen saver",
    ],
    updatedAt: "2026-12-06",
    about: [
      "3D Pipes comes from Windows NT 3.5. The Windows OpenGL team had OpenGL running with hardware acceleration and nothing to show it off with, so they wrote a set of screensavers: 3D Text, 3D Maze, 3D Flying Objects and 3D Pipes. It stayed in Windows through XP and was gone by Windows Vista.",
      "This is a new version, drawn in WebGL and built to behave like the original. Pipes grow through a 3D lattice one cell at a time, turn at right angles and never run into each other. Once they take up 40% of the lattice, the picture dissolves to black in random blocks and a new set begins.",
      "Joint type works like the original's setting. Ball puts a sphere at every turn, Elbow bends the tube round the corner, and Mixed gives each new pipe one or the other.",
      "Before Windows XP, the original now and then drew a Utah teapot, the standard test object of 3D graphics, among the pipes. This one does too: about one ball joint in 350 is a teapot.",
    ],
    howTo: [
      "Click Start screensaver to run 3D Pipes full-screen.",
      "Move the mouse, or tap the middle of the screen, to show the controls.",
      "Pick a joint type (Mixed, Elbow or Ball) and set the speed. A new joint type starts the pipes over.",
      AWAKE_STEP,
      EXIT_STEP,
    ],
    faq: [
      {
        q: "Is this the original Windows 3D Pipes?",
        a: "No. It's a new WebGL version made to look and behave like it: the same lattice of growing pipes, the same three joint types and the same rare teapot. The original is a Windows program and can't run in a browser.",
      },
      {
        q: "Why do the pipes disappear?",
        a: "When the pipes fill 40% of the lattice, the screen dissolves to black block by block and a new set starts growing.",
      },
      {
        q: "How do I see the teapot?",
        a: "Choose Ball or Mixed joints and leave it running. About one ball joint in 350 is drawn as a teapot instead, so it takes a while. Elbow joints never become teapots.",
      },
      {
        q: "What if my browser has no WebGL?",
        a: "It falls back to a flat 2D drawing of the pipes. It looks simpler, but the pipes still grow and turn at right angles, and start over once the screen fills up.",
      },
    ],
    sources: [
      {
        label: "Raymond Chen, The Old New Thing: the origin of the 3D Pipes screensaver (2024)",
        url: "https://devblogs.microsoft.com/oldnewthing/20240611-00/?p=109881",
      },
      { label: "Wikipedia: Utah teapot", url: "https://en.wikipedia.org/wiki/Utah_teapot" },
    ],
  },
  {
    slug: "matrix",
    frame: 0,
    name: "Matrix",
    title: "Matrix Digital Rain Screensaver",
    tagline: "Falling green code, full-screen, in Japanese katakana or Latin letters, at the speed you choose.",
    description:
      "Free Matrix screensaver in your browser. Green digital rain falls full-screen in Japanese katakana or Latin letters, at a speed you set. No install.",
    keywords: [
      "matrix screensaver",
      "matrix digital rain",
      "matrix code rain",
      "matrix rain online",
      "green code screensaver",
      "falling code screensaver",
    ],
    updatedAt: "2026-12-06",
    about: [
      "The falling green code is from The Matrix (1999). In the film it mixes mirror images of half-width Japanese katakana with Latin letters and numbers. Simon Whiteley, who designed it, likes to tell people the code is made of Japanese sushi recipes.",
      "Here every column falls at its own pace, with a bright head and a trail of 20 characters fading out behind it. A character stays put once it is drawn, so the trail reads as separate letters instead of a green smear. The trail is the same length at any speed and on any refresh rate: the slider only changes how fast the columns fall.",
      "Japanese draws katakana, the closest to the film, though not mirrored. English draws capital letters, digits and a few symbols.",
    ],
    howTo: [
      "Click Start screensaver to run the digital rain full-screen.",
      "Move the mouse, or tap the middle of the screen, to show the controls.",
      "Choose Japanese or English characters and drag Speed to make the rain slower or faster.",
      AWAKE_STEP,
      EXIT_STEP,
    ],
    faq: [
      {
        q: "Are these the characters from the film?",
        a: "Close, but not the same. The film used mirrored half-width katakana mixed with Latin letters and numbers. The Japanese setting here draws ordinary katakana, and English draws capital letters, digits and symbols.",
      },
      {
        q: "Does the speed change how much code is on screen?",
        a: "No. Each column always shows a trail of 20 characters. Speed only changes how fast the columns fall, from a quarter of the normal pace to two and a half times it.",
      },
      {
        q: "Is it safe to leave on an OLED?",
        a: "It's one of the gentler effects: most of the screen is black, and the green characters keep moving, so no spot shows the same image for long. Any screen still wears faster when it's left on for hours, so let it sleep when you don't need it.",
      },
    ],
    sources: [{ label: "Wikipedia: Digital rain", url: "https://en.wikipedia.org/wiki/Digital_rain" }],
  },
  {
    slug: "dvd-logo",
    frame: 5,
    name: "DVD Logo",
    title: "Bouncing DVD Logo Screensaver",
    tagline: "The DVD logo drifts, bounces and changes color off every wall. Will it hit the corner?",
    description:
      "Free bouncing DVD logo screensaver. The logo drifts full-screen and changes color off every wall it hits, and a counter keeps score of perfect corner hits.",
    keywords: [
      "bouncing dvd logo",
      "dvd screensaver",
      "dvd logo screensaver",
      "dvd logo hit the corner",
      "bouncing dvd",
      "dvd bouncing logo online",
    ],
    updatedAt: "2026-12-06",
    about: [
      "Many DVD players drifted the DVD Video logo around the screen while they sat idle, and people have been watching it for the corner ever since. The Office built the cold open of \"Launch Party\" (2007) around it: the staff watch a logo bounce around a TV, an idea that came from the writers arguing over whether it would ever hit the corner.",
      "This one uses the real logo's shape and changes color every time it touches a wall. Speed and Size are on sliders, and the logo never grows past half the screen, so on a phone it always has room to travel instead of flickering between two walls.",
      "The controls count corner hits: the logo touching two walls at once, within a few pixels. Whether it ever gets there depends on the shape of your screen, the logo's size and its speed, so changing either slider sends it on a new path.",
    ],
    howTo: [
      "Click Start screensaver to run the bouncing logo full-screen.",
      "Move the mouse, or tap the middle of the screen, to show the controls and the corner count.",
      "Drag Speed and Size to change how fast and how big the logo moves.",
      AWAKE_STEP,
      EXIT_STEP,
    ],
    faq: [
      {
        q: "Does it ever hit the corner?",
        a: "Yes, but not often. The logo bounces at a fixed angle, so whether its path passes through a corner depends on your screen's shape and the logo's size and speed. The corner count in the controls keeps score while you look away.",
      },
      {
        q: "What counts as a corner hit?",
        a: "The logo touching two walls at the same time, give or take four pixels: about what your eye would call a corner. A bounce further along the wall than that doesn't count.",
      },
      {
        q: "Why won't the logo get bigger?",
        a: "Its size is capped at half the screen. A logo wider than the screen would touch both walls on every frame and change color dozens of times a second, which is a strobe, not a screensaver.",
      },
    ],
    sources: [{ label: "Wikipedia: Launch Party (The Office)", url: "https://en.wikipedia.org/wiki/Launch_Party" }],
  },
  {
    slug: "starfield",
    frame: 1,
    name: "Starfield",
    title: "Starfield Screensaver Online",
    tagline: "A flight through 700 stars, streaking past full-screen, at the warp speed you choose.",
    description:
      "Free starfield screensaver in your browser. Fly through 700 stars full-screen, each one streaking as it passes, at a warp speed you set. No install needed.",
    keywords: [
      "starfield screensaver",
      "starfield simulation",
      "windows starfield screensaver",
      "space screensaver",
      "warp speed screensaver",
      "flying through space screensaver",
    ],
    updatedAt: "2026-12-06",
    about: [
      "Windows 3.1 came with four screensavers, and Starfield Simulation was one of them: a flight through space with the stars streaking past. This page does the same thing in your browser.",
      "There are 700 stars, placed in depth and seen in perspective. Each frame draws every star as a streak from where it was to where it is now, so nearby stars leave longer, brighter lines than distant ones. Most are white, with a few blue and warm ones, and a star that flies past you starts again in the far distance.",
      "Warp sets the travel speed, from a slow drift at a quarter of the normal pace to three times it.",
    ],
    howTo: [
      "Click Start screensaver to fly through the starfield full-screen.",
      "Move the mouse, or tap the middle of the screen, to show the controls.",
      "Drag Warp to change how fast you travel.",
      AWAKE_STEP,
      EXIT_STEP,
    ],
    faq: [
      {
        q: "Is this the Windows Starfield Simulation?",
        a: "No, it's a new one in the same spirit, made for a browser. It has its own star count, colors and speed control.",
      },
      {
        q: "Why do the stars near the edges move faster?",
        a: "Perspective. A star close to you crosses more of the screen per second than one far away, the same way roadside posts rush past while distant hills hardly move.",
      },
      {
        q: "Is it safe to leave on an OLED?",
        a: "Mostly black and constantly moving, so it's a gentle one: an OLED switches black pixels off, and no star sits in the same place. Still let the screen sleep when you don't need it, since any screen ages while it's on.",
      },
    ],
    sources: [
      {
        label: "PCWorld: Windows 3.1, twenty years later",
        url: "https://www.pcworld.com/article/469692/windows-3-1-twenty-years-later.html",
      },
    ],
  },
  {
    slug: "snow",
    frame: 2,
    name: "Snow",
    title: "Falling Snow Screensaver",
    tagline: "Quiet snowfall on a dark winter sky, full-screen, with wind you can turn up or reverse.",
    description:
      "Free falling snow screensaver in your browser. 260 snowflakes drift full-screen on a dark winter sky, with wind you can blow from either side. No install.",
    keywords: [
      "snow screensaver",
      "falling snow screensaver",
      "snowfall screen",
      "christmas screensaver",
      "winter screensaver",
      "snow background full screen",
    ],
    updatedAt: "2026-12-06",
    about: [
      "260 snowflakes fall on a very dark blue sky. The bigger flakes are the nearer ones, so they fall faster and shine brighter than the small ones behind them, which gives the scene its depth. Each flake also sways a little on its way down.",
      "Wind runs from -1 to 1: drag it left and the snow blows to the left, right and it blows to the right, at the middle it falls straight. Big flakes catch more wind than small ones. A flake that blows off one side comes back in on the other, so the snowfall never thins out.",
      "It makes a calm background for a TV at a winter party, a shop window or a spare monitor. Turn Keep awake on so the screen doesn't go to sleep partway through.",
    ],
    howTo: [
      "Click Start screensaver to let it snow full-screen.",
      "Move the mouse, or tap the middle of the screen, to show the controls.",
      "Drag Wind left or right to blow the snow sideways, or to the middle for a straight fall.",
      AWAKE_STEP,
      EXIT_STEP,
    ],
    faq: [
      {
        q: "Can I put it on a TV?",
        a: "Yes. Open this page in the TV's web browser, or on a laptop connected to the TV, then press Start. Turn Keep awake on so the screen stays lit.",
      },
      {
        q: "Why is the sky dark blue instead of black?",
        a: "A very dark blue reads as a winter night and makes the white flakes look softer than they would on pure black.",
      },
      {
        q: "Does it slow down on older devices?",
        a: "It draws 260 small circles per frame, which any recent phone or computer handles easily. Movement is timed by the clock rather than per frame, so on a slow device the snow falls at the same speed, just less smoothly.",
      },
    ],
  },
  {
    slug: "clock",
    frame: 4,
    name: "Clock",
    title: "Full Screen Clock Screensaver",
    tagline: "A big, clean clock with seconds and the date, full-screen on black, in 12 or 24-hour time.",
    description:
      "Free full-screen clock in your browser. Big digits with seconds and the date, in 12 or 24-hour time, on black. Keep it awake as a desk or wall clock.",
    keywords: [
      "full screen clock",
      "fullscreen clock",
      "clock screensaver",
      "online clock full screen",
      "desk clock",
      "24 hour clock full screen",
    ],
    updatedAt: "2026-12-06",
    about: [
      "A large clock with hours, minutes and seconds, and the weekday and date underneath, in light grey on black. The digits scale with the screen, so it is just as readable on a phone on your desk as on a TV across the room.",
      "It reads the time from your device and writes it the way your browser's language does. The 12-hour and 24-hour buttons switch the format.",
      "Use it as a desk clock on a spare monitor, or as a wall clock on a TV in a room without one. Turn Keep awake on so the screen doesn't sleep. On an OLED, keep it for shorter stretches: the digits sit in the same spot the whole time.",
    ],
    howTo: [
      "Click Start screensaver to show the clock full-screen.",
      "Move the mouse, or tap the middle of the screen, to show the controls.",
      "Pick 12-hour or 24-hour time.",
      "Turn Keep awake on if you're using it as a clock, so the screen stays lit.",
      EXIT_STEP,
    ],
    faq: [
      {
        q: "Is the time accurate?",
        a: "It shows your device's own clock. Phones and computers that set their time automatically are usually within a second or so.",
      },
      {
        q: "Will it keep my screen on?",
        a: "Turn Keep awake on. It asks the browser for a screen wake lock, which stops the display from dimming while the page is open and visible. If your browser doesn't support wake locks, change your screen's sleep setting instead.",
      },
      {
        q: "Can it burn into an OLED screen?",
        a: "It can, over long stretches. Unlike the moving effects, the digits stay in the middle of the screen, so don't leave it running for hours every day on an OLED. An LCD is not affected in the same way.",
      },
    ],
  },
];

export function getScreensaverEffect(slug: string): ScreensaverEffect | undefined {
  return SCREENSAVER_EFFECTS.find((e) => e.slug === slug);
}
