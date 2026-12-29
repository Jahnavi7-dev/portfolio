# Jahnavi Sree B · Portfolio

A scroll-driven portfolio starring **Jarvis, my robot sidekick**: a little firefly robot who builds himself, shows off my projects and flies with you through every section. Scroll down and the story plays; scroll up and it plays backwards.

**Live:** https://portfolio-self-alpha-88.vercel.app

All the resume text is real HTML on solid panels, there from the start, so recruiters (and screen readers) can read everything without waiting for an animation.

## The scenes

1. **Assembly**: my name and tagline, while Jarvis builds himself from a pile of parts and flies out the window.
2. **Trackly**: app panels lock into the Trackly window, then he flies a beam of light along the deploy path, lighting each step.
3. **Product Review Summarization**: a storm of review snippets swirls into his lantern and one summary sentence comes out.
4. **Speech Emotion Recognition**: his antennae catch a sound wave that splits into seven shapes, one per emotion.
5. **Giant mode (Skills)**: a storm, a power-up, a giant Jarvis and a ground slam that bursts out the skill groups.
6. **Firefly trail (Education and certifications)**: a glowing path from school to university to certificates.
7. **When I'm not coding**: my top three Marvel films, ranked.
8. **Sunrise (Contact)**: the night shift ends, the sun rises, and Jarvis sits on a rooftop.

## Tech stack

- [Vite](https://vite.dev) (build tool and dev server)
- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [GSAP](https://gsap.com) with ScrollTrigger (the scroll animations)

## Run it on your computer

You need **Node.js 24** (check with `node -v`). Then, in a terminal inside this folder:

| Command | What it does |
|---|---|
| `npm install` | Downloads everything the project needs (once, or after the dependencies change). |
| `npm run dev` | Starts a local site at http://localhost:5173 that updates as you save files. |
| `npm run build` | Makes the finished site in `dist/`. It must end with no errors. |
| `npm run preview` | Serves that finished site at http://localhost:4173, to check it before publishing. |
| `npm run og-image` | Remakes `public/og-image.png`, the picture shown when the link is shared. Run `npm run build` first. The first time, also run `npx playwright install chromium`. |

## Change your content

**All the text is in [`src/data/resume.ts`](src/data/resume.ts)**: your name and tagline, contact links, projects, skills, education, certifications, the Marvel picks, and Jarvis's speech bubbles (under `scenes`). Nothing else needs to change for a text edit.

For example, to change your tagline, find this line:

```ts
tagline: 'AI student building full-stack and deep learning projects',
```

and change the words between the quotes:

```ts
tagline: 'AI student building LLM and full-stack projects',
```

Save, and the dev site updates straight away. A few tips:
- Keep the quotes and the comma at the end of the line.
- Speech bubbles should stay under 10 words.
- A new skill gets a generic icon until you give it one in `skillIcons.ts` (see below).

## Change colours and icons

- **Jarvis's colours and the sky colours:** [`src/data/theme.ts`](src/data/theme.ts). Change a hex value (like `'#5EE6B8'`) and every drawing updates. `jarvis` is the robot, `sky` is the sky for each scene, and the other groups are each scene's artwork.
- **Skill icons:** [`src/data/skillIcons.ts`](src/data/skillIcons.ts). Each skill name (spelled exactly as in `resume.ts`) points to a brand logo from Simple Icons or a generic icon from Lucide.

## Replace your resume

Put the new PDF at **`public/resume.pdf`**, with exactly that name, replacing the old one. Every "Resume" button already points there.

## The pose page

Open **`/#poses`** (for example http://localhost:5173/#poses) to see every pose and light mood of Jarvis side by side. It's a design-check page, not linked from the site.

## Accessibility and reduced motion

- If someone's device asks for **reduced motion**, the site becomes a calm static page: no pinning, flying or shaking, and all the content is visible with Jarvis standing still in each section.
- All the artwork is hidden from screen readers; every fact is in real text.
- Everything works with a keyboard, with a visible focus ring. Tabbing to a link a scene hasn't shown yet scrolls to where it is shown.
- The text meets WCAG AA contrast, and every button is at least 44×44px.

## Publishing (Vercel)

The site is hosted on [Vercel](https://vercel.com), connected to this GitHub repository. **Every push to the `main` branch redeploys the site automatically**, usually within a minute or two.

To update the site:

```sh
git add -A
git commit -m "Update my projects"
git push
```

Share previews need the site's full address. It's set in one place, the `SITE_URL` line near the top of [`vite.config.ts`](vite.config.ts). If the address ever changes (say, a custom domain), edit that line, then commit and push.

## Folder structure

```
public/            files served as they are: resume.pdf, favicon, og-image.png, robots.txt
scripts/           prerender.mjs (runs during build), make-og-image.mjs (npm run og-image)
src/
  data/            resume.ts (all text), theme.ts (colours), skillIcons.ts (icons)
  components/      the top bar, buttons, panels, and Jarvis himself (components/jarvis)
  sections/        the text panels: hero, projects, skills, education, Marvel, contact
  scenes/          the scroll scenes, one folder each, plus Scene.tsx (pinning and scroll)
  pages/           the /#poses design-check page
index.html         the page shell, with the title and share-preview tags
vite.config.ts     build settings and SITE_URL
vercel.json        long caching for the files in /assets
```

During `npm run build`, `scripts/prerender.mjs` writes the whole page into `index.html` ahead of time. That's why the name and tagline appear before any JavaScript loads.
