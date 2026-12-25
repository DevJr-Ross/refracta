# Tools, skills, references and software

Versions are those used on 25 December 2026. Licences were read from the installed package or the repository that day. Check both again before relying on them.

## In the kit (you install these)

| Library | Version | Licence | Used for | Needed by |
|---|---|---|---|---|
| [React](https://react.dev) | 19.3.1 | MIT | Components | All `.tsx` pieces |
| [vgpu](https://vgpu.sh) and `@vgpu/wgsl` | 0.7.1 | MIT | WebGPU and WGSL loading | Liquid group, globe, film, bars |
| [GSAP](https://gsap.com), ScrollTrigger, SplitText | 3.15.1 | [Own "no charge" licence](https://gsap.com/community/standard-license/) | Text by lines, marquee entrance | `ScrollText`, `MarqueeHero` with `intro` |
| [Lenis](https://github.com/darkroomengineering/lenis) | 1.3.32 | MIT | Smooth scroll with a mouse | `NavPill` |

GSAP is free for commercial sites and apps. Its licence forbids using it in tools that let people build animations without code in competition with Webflow. It is not included here: each project installs it.

## In the demo and the original project

| Tool | Version | Licence | Used for |
|---|---|---|---|
| [Next.js](https://nextjs.org) | 16.5.3 | MIT | App, static pages, font loading |
| [Tailwind CSS](https://tailwindcss.com) | 4.3.5 | MIT | Page layout. The kit does not need it |
| [TypeScript](https://www.typescriptlang.org) | 6.0.3 | Apache-2.0 | Types |
| [Playwright](https://playwright.dev) | 1.66.1 | Apache-2.0 | Tests in Chromium, Firefox and WebKit, captures, video |
| [axe](https://github.com/dequelabs/axe-core-npm) for Playwright | 4.14.1 | MPL-2.0 | Accessibility checks |
| [sharp](https://sharp.pixelplumbing.com) | 0.35.6 | Apache-2.0 | AVIF and WebP, contrast measured in pixels |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) | 13.9.1 | Apache-2.0 | Performance |
| [Simple Icons](https://simpleicons.org) | 16.41.0 | CC0-1.0 | Technology logos in the orbit (original project only). Trademarks still belong to their owners |
| [tsx](https://tsx.is) | 4.23.16 | MIT | Running scripts (original project only) |
| ESLint | 9 | MIT | Code checks (original project only) |

Fonts: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), both SIL Open Font License 1.1.

## External skills

These guided the original work. They are not copied here; install them from their source.

| Skill | Install | Licence | What it gave |
|---|---|---|---|
| [apple-design](https://github.com/emilkowalski/skills) | `npx skills add emilkowalski/skills` | MIT | Motion: response on press, interruptible springs, momentum |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) (`design-taste-frontend`) | `npx skills add Leonxlnx/taste-skill` | MIT | Visual direction, font pairs, plain copy |
| [vgpu](https://github.com/vercel-labs/vgpu) | `npx skills add vercel-labs/vgpu` | MIT | WebGPU and WGSL practice |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) 2.4.2 | `npm install -g @fission-ai/openspec`, then `openspec init` | MIT | One written, approved proposal per stage |

When they disagreed: specification, accessibility, apple-design for motion, Taste for layout and text.

## Studied, with nothing copied

The effects here were written from scratch after looking at these.

| Reference | Led to | Why it was not used directly |
|---|---|---|
| Edge Blur Marquee Hero, by [Cycloto](https://cycloto.com) | `MarqueeHero` | No licence stated |
| vgpu example [liquid-layout](https://vgpu.sh/examples/liquid-layout) (MIT) | `LiquidGlass`, `FilterGrid` | Seven passes; one was enough |
| vgpu example [holographic-card](https://vgpu.sh/examples/holographic-card) (MIT) | `HoloCards` | It bakes the text into a picture; ours is HTML |
| [Venom button](https://www.originkit.dev), Originkit | `VenomLink` | Needed an account to download |
| [distortion-waves](https://libraries.dev/waves) | Send wave | Own shader, made for a form |
| [Asciify](https://canvasui.dev/docs/components/asciify), Canvas UI | `AsciiTrail` | Depends on an experimental Chrome feature |
| Bend, Canvas UI | `PageReader` | Same reason |
| [Gradientool](https://www.gradientool.com), by Leo Benzoni | `LightBars` | No licence stated; only the look of a gradient was studied |
| [Mixing HTML and WebGL](https://pmndrs.github.io/examples/mixing-html-and-webgl-w-occlusion/), pmndrs | `Laptop` | CSS 3D saves about 150 KB |
| [Cards](https://pmndrs.github.io/examples/cards/), pmndrs | `Ring` | Same reason |
| Short reference videos (folding layout, orbiting words, isometric focus, globe dive, rising panel) | `FoldingPhone`, `Orbit`, `IsoStack`, `GlobeExplorer`, `RisingPanel` | Their sources were not recorded |

## Considered and left out

| Tool | Reason |
|---|---|
| [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) (MIT) | Photographs the page once, so moving content goes stale |
| [spring-choreography](https://vgpu.sh/examples/spring-choreography), particles | One effect too many |
| React Three Fiber | About 150 KB for what `vgpu` and CSS already did |
| Motion | The springs needed were 25 lines |
| shadcn CLI | Only needed for the Canvas UI pieces above |

## Software and services

| Program | Used for |
|---|---|
| [Claude Code](https://claude.com/claude-code), desktop app | Writing, reviewing and testing the code |
| [Node.js](https://nodejs.org) 22 or later | Everything that runs |
| [Git](https://git-scm.com), [GitHub](https://github.com) and [GitHub CLI](https://cli.github.com) | History and repository |
| Google Chrome | Level A, which needs a real graphics card |
| [FFmpeg](https://ffmpeg.org) | Joining and shrinking demonstration videos |
| [Real-ESRGAN ncnn Vulkan](https://github.com/xinntao/Real-ESRGAN-ncnn-vulkan) | Enlarging photographs in the original project |
| [Vercel](https://vercel.com) | Hosting the original project |
| [Resend](https://resend.com) | E-mail from its contact form. Not part of this kit |
