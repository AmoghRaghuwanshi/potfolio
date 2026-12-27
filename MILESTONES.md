# Milestones design and maintenance

## Editorial plan

Each chapter pairs a result with a short first-person reflection. The text adapts 12 posts visible in [Amogh’s LinkedIn activity](https://www.linkedin.com/in/amogh-raghuwanshi/recent-activity/all/) and the existing AgriConnect project description. The reflections are editorial summaries. Only the NIRMAAN post supplied precise event dates. VBYLD 2027 is the programme name.

The four Techfest posts form two chapters. The NIRMAAN win and the later certificate presentation share a chapter. The last post describes two awards, each with its own chapter. The other posts each have one chapter. The order follows the feed, newest first, with related follow-ups grouped together.

## Adding photos

Put images directly inside the relevant folder under [public/milestones](public/milestones/). Use JPG, JPEG, PNG, WebP or AVIF. To control the order, name them `01.jpg`, `02.jpg` and so on. The first image appears on the book page. The gallery shows every image at its original aspect ratio. The public folder is copied as-is into the production build, so include only files intended for publication.

| Folder | Content |
| --- | --- |
| [techfest-data](public/milestones/techfest-data/) | IIT Bombay days 2 and 3, exhibitions, data science, ITC |
| [techfest-design](public/milestones/techfest-design/) | IIT Bombay days 0 and 1, UI/UX, ZeroCode |
| [nirmaan](public/milestones/nirmaan/) | SISTec trophy, certificate, college recognition |
| [devfest](public/milestones/devfest/) | Google DevFest Bhopal |
| [codeforge](public/milestones/codeforge/) | IDE screenshots and execution replay |
| [vbyld](public/milestones/vbyld/) | College ambassador, Young Leaders Dialogue |
| [ideathon](public/milestones/ideathon/) | National Ideathon top six |
| [bgi](public/milestones/bgi/) | BGI Hackathon, AgriConnect |
| [hackfusion](public/milestones/hackfusion/) | Runner-up |
| [presentation](public/milestones/presentation/) | Paper presentation first prize |

Refresh the local development page after adding files. Rebuild and deploy to update a hosted copy. Empty folders use original illustrations, except BGI, which uses the existing project screenshot. There is no ongoing connection to LinkedIn. The signed-out browser could not download the original event photos.

## Architecture

1. **Entry points.** Vite builds the homepage and [milestones/index.html](milestones/index.html) independently. The reader shares the existing fonts, palette, navigation styling and relative paths. The homepage keeps its own studio scene. The reader loads its Three.js module separately.
2. **Content.** [entries.js](src/milestones/entries.js) supplies headings, chapter IDs, results, locations, stories and lessons. Each ID is also a fragment link and folder name. To add a chapter, add an entry and matching directory. Add a custom illustration in [prints.js](src/milestones/prints.js) if desired. The index and numbering follow the array.
3. **Media.** [vite.config.js](vite.config.js) lists supported images at build time and on development page loads. It injects their URLs into the reader HTML. [main.js](src/milestones/main.js) loads the lead image when its spread is needed. Other images load on gallery navigation.
4. **Reading.** [reader.css](src/milestones/reader.css) puts the book beside the text on desktop and above it on portrait phones. [flow.js](src/milestones/flow.js) calculates a fractional chapter from live section bounds. The spread stays open while the reader scrolls through longer text. Native scrolling, the index and the arrow buttons use the same position calculation.
5. **Rendering.** [book.js](src/milestones/book.js) creates a perspective camera, bound notebook, pen and one reusable turning leaf. The cover rotates rigidly and the paper bends. Each turn reveals the next two canvas prints. The renderer releases unused textures and draws on changes to scroll, pointer, images or size. Reduced motion selects complete spreads immediately. A flat rendition uses the same prints when WebGL is unavailable.
6. **Checks.** Run `npm run check` and `npm run build`. Preview with `npm run preview`. Check the three homepage links, direct URLs such as `/milestones/#nirmaan`, forward and reverse turns, narrow viewports, motion controls and gallery keyboard navigation.
