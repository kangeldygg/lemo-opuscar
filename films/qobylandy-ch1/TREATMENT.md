# Қобыланды · 1-тарау — «Ақтабан шұбырынды» (Manga Panels)

Motion manga of chapter 1 of the user's own manga «Қобыланды», built from their 50 finished pages
(52 page numbers, two spreads). Style: `manga-panels` (ink + screentone + one spot colour).
Kazakh voice (Piper ISSAI voices, same casting as the user's flat chapter-1 video), Russian subtitles burned in.
16:9 1920×1080 and a vertical 1080×1920 cut. Length follows the voiced script: about 6½ minutes.

## Material
- Art: the user's pages `манга/глава_01/p*.png` (their drawings, their lettering, Kazakh balloons kept).
  Re-printed by code as manga screentone; nothing generated, no image generator used.
- Panel rectangles: the user's `panels.json`; lines, speakers and panel of each line: `lines_final.json`;
  Russian translations: the page script `01_глава_1_сценарий_по_страницам.md`.

## Three candidate structures
1. **Gutter travel, page by page.** The camera reads each page panel by panel in the voiced order; a new panel
   inking in is the cut. Faithful to the book, carries all 110 lines. Risk: monotony over 6 minutes.
2. **Trailer cut (60–90 s).** Only the frame story and the forge → night raid arc, the rest dropped. Punchy, but
   the user asked for the chapter, and the chapter's turn (the name, the hammer, the spear tip) needs its scenes.
3. **Three movements, reading grammar changes with the story.** Same gutter travel as 1, but the *grammar*
   follows the chapter's three temperatures: the 1781 frame (slow pushes, held big panels, the old man's voice),
   the 1722 winter (play and forge: fast panel bursts, slams, sound effects), the night (time stops, boil stops,
   silence, dogs) — and a return to 1781 for the last line.
**Chosen: 3.** It keeps every line and page (the user's chapter), and fixes the risk of structure 1 with a change
of pace per movement.

## Logline and arc
A boy named after an epic hero cannot lift his father's hammer; his father starts teaching him to forge a spear
tip "by spring" — and on a winter night shod hoofprints in the snow tell them the enemy does not wait for spring.
Setup (1781, the old man who "was there") → turn (the name is a road, the spear tip) → ending (Жоңғар; "Көктем келді —
жау келді"; the spear tip was finished, but not in spring).

## Spot colour
`#E8401C` vermilion, one subject: **fire and the spear tip** (forge glow, the hot iron, the finished point).
It is the line "ақ қар қызыл болған" that the whole chapter walks toward; everything else ink and paper.
Keyed per panel from the user's colour art by hue (orange-red, high saturation, bright) and only on the forge /
fire panels listed in `film.js` (FIRE_PANELS), so faces and clothes never turn red.

## Opening and ending
- Opening: an empty sheet, wind; the title narration box «Ақтабан шұбырынды» inks in letter by letter before
  the first panel exists (hook in 2 s: the words "бегство до белых пяток" on white paper).
- Ending: the last page's narration box «Келесі тарауда: „Көктемгі шабуыл“» as a "to be continued" box,
  then the camera pulls back to the whole last page and the one red spear tip is the last colour on screen.

## Benchmark
- Learn: TV motion-comic adaptations of seinen manga and anime openings built from manga panels: panels as cuts,
  push-ins on a face for the turn, silence before the hit. Kazakh epic recitation (жырау + домбыра) for the voice
  of the frame story.
- Don't take: any specific work's shots, characters, lettering or music.

## Grammar per movement (camera moves used)
| Movement | Pages | Camera | Pace |
|---|---|---|---|
| I. 1781, Туркестан | 1–5 | slow push on big panels, pull back to a whole page at the end of I | slow, held |
| II. 1722, зимовье: forge, play, the name, Orbulaq story, the gift, the lessons | 6–33 | gutter glide panel → panel, pans across spreads (2–3, 16–17), anticipation triptych on the hammer, impact frames on hits | fast in play, medium in talk |
| III. Night | 34–49 | time stop (boil stops, tone wipes), slow push to the hoof prints, quiet panel (間) after «Жоңғар.» | slowest, silences |
| IV. Back to 1781 | 50–52 | push into the old man's eyes → pull back to the page, end box | slow |
Moves: push, pull, pan, gutter glide, slanted-gutter split for era changes (1781→1722, 1722→1643 story, →1781).

## Shot list (per page; each page = one shot of the "page" camera)
Each page: the page inks in panel by panel (0.1 s wipe in reading order, content slammed 60 px);
the camera rests on the panel of the line being spoken (fit to 86 % of frame), gliding 0.45 s between panels;
a panel with no line gets 1.4–2.2 s (action panels) or a held beat. Era changes cut on a slanted split.
Detailed timings are generated from `voice/voice.json` by `timeline.py` → `timeline.json` (one source of truth).

## Beat sheet (approximate)
0:00 empty sheet, wind · 0:02 title box · 0:06 p1 · 0:20 p2–3 spread pan · 0:30 p4 жырау · 0:50 p5 old man ·
1:05 split → 1722 · forge p7–9 (hammer, fall) · play p10–12 · 2:10 evening p13 · Orbulaq p14–20 ·
3:20 songs p21–23 · the gift p24–25 (“Есім — киім емес, жол” held big) · lessons p26–29 · Aygoz p30–31 ·
merchant p32–33 · 4:40 night p34–49 · 6:00 1781 p50–52 · end.

## Cue map / score
No anime rock here: a narrated story takes a quiet cue under the voice (STYLE §7).
- Instruments: dombra (plucked, Karplus–Strong, `pluck.py`), qobyz-like bowed drone (synth), frame drum (synth),
  low wind bed. Tempo 84 BPM in II (play), free time in I and III.
- I: dombra open fifths, slow; II: dombra ostinato 84 BPM, frame drum on play pages, stops under talk;
  III: drone only, then **real silences** before «Тағаланған» and after «Жоңғар.»; IV: dombra phrase returns, ends.
- Every panel ink-in has a brush sound (0.08 s early). Music ducks −10 dB under voice.

## Sound design
| Section | Bed | Foley | Music |
|---|---|---|---|
| I | wind, crowd murmur | brush on ink-in, paper on camera travel | dombra fifths |
| II forge | fire roar, bellows | hammer clanks (metal), fall thud | ostinato, stops under talk |
| II play | wind, kids | snow crunch, stick hits, impact frames | ostinato + drum |
| III | night wind | dogs barking, hooves (J-cut into p44), heartbeat | drone, 2 silences |
| IV | wind | brush | dombra, last pluck on the end box |
Sound as transition: dogs bark before their panel (J-cut); forge clank runs over the cut to the play page (L-cut).

## Titles and subtitles
- Kazakh lines stay where the user lettered them, in the balloons on the page.
- Russian subtitles in screen space, bottom centre: paper box, 5 px ink border, offset ink shadow
  (the style's narration box laid horizontally), Noto Serif 800, 40 px, max 2 lines; held ≥ max(1.8 s, line + 0.6 s).
- Code lettering (sound effects, shouts) is in Kazakh Cyrillic (the film's language, DIRECTOR §1) with the style's
  slam engine, in Noto Sans 900. Few of them: the user's pages already carry drawn sound effects.
