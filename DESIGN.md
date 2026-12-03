# Design

## Source of truth
- Status: Active
- Last refreshed: 2026-11-19
- Latest direction: add VoltaON using the finalized Gyeolsoft portfolio/resume design and large portrait. Preserve existing published documents, shared prose and introduction. Only new cases13·12·6 come from the revised D manuscript; support motivation is specific to VoltaON. Retain12pt resume body and two A4 pages. The latest user instruction cancels A3 generation and review. New layouts may distribute unchanged sections differently to remain readable.
- Visual references: archive/legacy-20261118/_workspace/presentation-reference/new-page-4.jpg and new-page-5.jpg; archived ProjectPresentation.tsx, project-presentation.css, BinClassicResume.tsx and bin-resume.css.
- Current composition reference: `C:/Users/sabin/Desktop/임시 c드라이브 파일/포트폴리오/학습용/해준이 포폴.pdf`, all12 pages rendered; especially flow/page3, technology/page4, features/page5 and troubleshooting/pages6–9. Evidence and plan: `docs/portfolio-wheel-layout-plan.md`.
- Primary surfaces: `/`, `/GYEOLSOFT`, `/VoltaON`. Company portfolio/resume tabs share their pathname; `#resume` opens the resume directly.
- User manuscript: `D:/sabin/note/일단 작성할 포트폴리오.md`. Preserve prose verbatim, including the user's edits. Remove only troubleshooting heading numbers and editorial fence/section markers outside the selected text.
- Common portfolio: manuscript before `# 모아 트러블슈팅`. Gyeolsoft: common + cases 2,14,28,3,5,27 in that order. Case10 was intentionally removed and must remain excluded.
- Existing `src`, `public` and prior design guidance are preserved under `archive/legacy-20261118/`. Old projects/company pages must not be bundled or published.

## Brand
- Warm off-white reading surface with dark slate-green text, muted teal/copper accents and clear evidence graphics. Introduction uses boxed metrics; troubleshooting combines original prose with diagrams and outcome cards. Resume PDF stays classic white paper.
- Trust signals: actual manuscript, existing personal profile/photo, actual diagrams, unaltered measurements.
- Avoid gradients, decorative dashboards, animated counters, generic marketing slogans, invented achievements, new editorial copy.

## Product goals
- Deliver three PDFs first: common portfolio, Gyeolsoft portfolio, Gyeolsoft resume.
- Web presents those documents with a readable document viewer and direct downloads.
- Only `/`, `/GYEOLSOFT` and `/VoltaON` are active HTML routes; other old routes remain blocked.
- Preserve every selected manuscript paragraph/cell; do not compress or rewrite prose to make it fit.

## Personas and jobs
- Frontend hiring reviewers scanning the project, then reading decisions and troubleshooting.
- Desktop document review; download/open PDF for larger reading. Mobile review is excluded by user request.

## Information architecture
- `/`: common portfolio, profile name, contact, common PDF download.
- `/GYEOLSOFT`: same URL with portfolio/resume tabs, relevant PDF download, page index.
- `/VoltaON`: same reader and design; common10 pages plus cases13·12·14·2·28·3·6·27 and the existing file-tree page, totaling19 portfolio pages. Missing7·15 remain excluded. The resume preserves the Gyeolsoft introduction and shared descriptions, with VoltaON motivation. Stream reception/display and PDF-cache diagrams summarize only the manuscript; no model latency improvement or video implementation is claimed.
- Public assets: only new documents, manuscript images and portrait. Archive stays outside public and is excluded from Vercel upload.

## Design principles
- Preserve readable18px body and native text. The latest warm palette and evidence hierarchy supersede the earlier dark palette.
- Use complete scenes. Each troubleshooting case keeps its problem/choice and solution/verification/result together on one page, reducing company portfolio23 to17 pages without removing prose. Never leave a trailing result alone on an automatic continuation page.
- Keep current manuscript content; split by meaning rather than shrinking type or clipping.
- Reduce reviewer effort: wheel input is the main sequential navigation. Keep direct contents, buttons and keyboard as alternatives. Reading long current-page content takes priority over changing pages.

## Visual language
- Portfolio: background#f4f2ed, panel#e8ece7, headings#283b3f, body#485a5b, copper#895f47, teal#366970 and rules#cdd5ce. Numeric cards use muted green/teal. Check normal text contrast≥4.5:1. Resume PDF keeps white, ink#20262e, muted#4e5968 and blue#245f95.
- System Korean sans-serif with an available local Korean font embedded/used in PDF generation. No remote font dependency.
- Portfolio uses authored fixed A4 landscape scenes; resume uses two A4 portrait pages. Both retain18px/13.5pt body. Each authored scene maps to one PDF page and one web slide. Only the current portfolio slide is mounted; text reflows without shrinking and zoom shows the authored page.
- Resume restores introduction/contact with photo on the right, project/role, two featured achievements side by side followed by full-width achievements, then skill rows and education. Preserve current text units and personal facts.
- Architecture preserves its SVG topology/labels and brand shapes with the warm palette. File-tree names and indentation remain, with3 ellipsis rows for actual omitted branches. Actual sample screenshots remain unchanged and uncut.
- Diagrams use recorded facts only: folder before/after, request timeline, module responsibility map, role fork, setting metric card and long-press flow. Never manufacture before/after screenshots. Evidence: `docs/portfolio-visual-evidence.md`.
- Metrics-only evidence belongs in bordered cards with large values and concise conditions. The original verification sentence remains intact. Test repetition counts are quality evidence, not performance improvements. Cards and diagram nodes have a specific reading purpose; no filler panels.
- No entrance animation or autoplay. User-requested wheel paging uses44px accumulated intent,650ms transition lock and180ms input silence; long inertia cannot repeatedly advance pages.

## Components
- Reuse existing React/Vite installation and installed lucide icons. No new project dependencies.
- New viewer, document tabs, download link, page navigation, accessible zoom dialog and 404 state.
- Content import and PDF generation are local authoring tools; shipped client consumes the generated document manifest.

## Accessibility
- Semantic navigation, headings, buttons; visible keyboard focus.
- Selected tabs follow URL hash and browser history; keyboard arrow navigation. Escape closes zoom, restores focus and reading position; background scrolling is locked. Native visible text supports selection and browser Find.
- Portfolio has one visible slide. Wheel paging is restricted to its content area and leaves Ctrl/Meta zoom, horizontal input, contents and dialogs alone. On a long page, native scrolling reads its content first; only a fresh gesture at the boundary changes page. Previous/next and Left/Right remain available. Resume retains native vertical scrolling.

## Responsive behavior
- Desktop portfolio:64px far-left rail expands to264px without shifting content. Page content is centered with a1480px maximum. Body is18–21px. At1100px and below, explanation columns stack. Screens on feature pages precede explanation and use contain with their full original image. One logical page is visible; smaller windows may scroll inside it before advancing.
- In desktop windows no taller than950px, shorten viewer bars and margins, tighten line spacing to1.6 and reduce screenshot height while retaining whole-image contain. Keep body size at least18px. This uses the screen height instead of clipping the image or shrinking prose.
- Technology pages use available viewport height for original text plus comparison/flow graphics. At large desktops, meaningful diagram nodes and the responsibility note extend into the lower area. Keep diagrams readable rather than shrinking prose. Use slightly relaxed word spacing and18–21px body text.
- PDF: preserve18px/13.5pt prose, page-specific compositions and uncut screenshots. Resume keeps the original white structure with photo right and normal vertical web reading.
- Current review scope: desktop only. Check every slide at960/1280/1440/1920/2560px, including a960×700 window, DPR2, wheel bursts/inertia/reading boundaries, keyboard, old routes and PDF downloads. Mobile is excluded.

## Interaction states
- Loading: short document-loading status.
- Error: visible retry, no legacy content fallback.
- Disabled: page navigation at document bounds.
- Unknown paths: explicit 404 with home link.

## Content voice
- User manuscript wording unchanged. Short interface and diagram labels may summarize recorded facts. Numeric figures and their scope must match the records; setting56.2% refers to repeated settings preparation, with initial preparation cost separate.
- No case numbers in published troubleshooting headings.
- Resume uses existing personal facts and verbatim manuscript extracts; no invented job motivation or old project claims.
- Resume content revision (2026-11-18): the user now authorizes a trust-focused introduction, separate Gyeolsoft UX motivation, concise implementation descriptions with recorded metrics, and verified training/research/patent/award history. Edit these in `content/resume.json`; keep the portfolio manuscript unchanged. Remove running headers and the repeated project title/date on page2. Resume PDF uses standard12pt body and web uses18px; both stay2 pages with no text clipping. This overrides the earlier18px resume and verbatim-extract requirements.
- Paper/layout: A4 portrait210×297mm stays2 pages with12pt body; A3 generation and review were canceled by the user on2026-11-19. Motivation directly follows the introduction. All case headings and separators use the same style; the earlier two blue featured rules are removed. A4 uses full-width case paragraphs and balanced print margins. Preserve all content and links.
- Resume form redesign (2026-11-18): the quiet editorial version read as an unstructured text list. Keep the manuscript but make the hiring-resume hierarchy explicit: pale slate identity band, separate labeled rows for introduction and motivation, aligned project metadata, consistent experience entries, paired skills/education areas, and categorized research records. Use restrained navy, fine gray rules and pale result highlights. Keep12pt body and A4 two pages. Preserve all source units and6 links; check paper dimensions, overflow and rendered pages. Installed Noto Sans KR is used for PDF generation; no font file is copied or remotely loaded.
- Profile photo:108×138px in web and both print layouts, enlarged from68×86px for clear recognition. Keep the original413×531px image, its proportions and complete face. Balance header padding rather than shrinking the text or adding a page.
- Resume case measurements: bold the verified before-and-after figures in the source, such as **1.541초 → 0.675초, 약 56.2% 감소**. The shared template gives these figures dark blue text and a pale blue background in both web and PDF resumes. Follow the case list with skills, education, then research, patents and awards.
- VoltaON resume: use two columns for the eight project cases to shorten lines, and leave more space between cases. The web reader uses a single column at widths of 900px or less. Keep the portrait and the 12pt body in the two-page A4 PDF.

## Implementation constraints

- InBody and the shared AX site use selectable web text, real links, and native layout. Screenshots illustrate the project only. PDF pages are for download and never serve as the website body.
- The scrollable `/ax` site is the web reference for company-specific AX pages. Keep its introduction, project evidence and work-process navigation. Tailor the cases and resume to the role.
- Use the approved 23-page common AX expanded manuscript and PDF as the complete submission reference. Company PDFs select the relevant pages separately from the scrollable website.
- React18 + Vite6 existing toolchain. No dependency upgrades or new framework.
- Generated content must record source hashes and selected/excluded case IDs.
- Old files with uncommitted user edits stay intact in archive.
- Build and route checks, PDF text-preservation checks, raster inspection and desktop viewer checks before deployment.

## Open questions
- None blocking. User will revise prose after viewing; editable manuscript snapshot and source mapping remain local.
