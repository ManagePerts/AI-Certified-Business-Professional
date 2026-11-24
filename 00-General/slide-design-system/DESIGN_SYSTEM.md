# Manageperts class slides: design system

Source: `assets/original_template.pptx` (Manageperts "AI Certified Business Professional", 6 slides).
Generator: `build_deck.py` turns a class outline (YAML) into a finished `.pptx` that follows every rule below.

## 1. Canvas

| Item | Value |
|---|---|
| Slide size | 20 × 11.25 in (16:9, 1920×1080 at 96 dpi) |
| Base file | `manageperts_base.pptx` (original masters, no slides, theme recoloured to brand) |
| Layout used | `Blank` for every slide; all brand chrome is placed by the generator |

## 2. Colour tokens

| Token | Hex | Use |
|---|---|---|
| `ink` | `#232323` | Titles, headings, emphasised words |
| `body` | `#747474` | Body copy, footer text |
| `orange` | `#F5A019` | Numbers, hex markers, labels, subtitles, table header |
| `orange_lt` | `#FFC36D` | Secondary accent (hex art, process line) |
| `orange_tint` | `#FDF1DC` | Highlight card / task panel background |
| `surface` | `#F4F4F4` | Neutral cards, table zebra rows |
| `white` | `#FFFFFF` | Slide background (always white, except the cover photo) |

Rule: orange is an accent, never a background for paragraphs. One orange element group per slide is enough (numbers *or* markers *or* a label).

The theme in `manageperts_base.pptx` uses the same values (accent1 = orange, dk1 = ink, dk2 = body), so anything added by hand in PowerPoint picks up brand colours.

## 3. Typography

| Role | Font | Size (pt) | Weight / colour |
|---|---|---|---|
| Cover title | Times New Roman | 70.5 | Bold, ink |
| Closing title ("THANK YOU") | Times New Roman | 84 | Bold, ink, caps |
| Section number | Arial | 97.5 | Bold, orange |
| Section title | Times New Roman | 58.5 | Bold, ink |
| Slide title | Times New Roman | 42 | Bold, ink, sentence case, no full stop |
| Subheading / card heading | Times New Roman | 26–30 | Bold, ink |
| Body | Times New Roman | 25.5 (22 in columns, 20 minimum) | Regular, body grey |
| List numbers (01, 02…) | Arial | 36 | Bold, orange |
| Big stat | Arial | 80 | Bold, orange |
| Eyebrow label (ACTIVITY, KNOWLEDGE CHECK) | Arial | 20 | Bold, orange, caps |
| Footer | Arial | 16.5 | Body grey, slide number orange bold |

Pairing rule: **serif (Times New Roman) for words, sans (Arial) for numbers and labels.** Emphasis inside body text is bold + ink (write `**word**` in the outline).

## 4. Grid and spacing

| Item | Value (in) |
|---|---|
| Left margin (titles, content) | 1.0 |
| Content right edge | 17.0 (keeps clear of the hex art, which starts at 17.5) |
| Content width | 16.0 |
| Title box | y 1.56, height 0.99 |
| First content row | y 3.1 |
| Content bottom limit | y 10.0 |
| Footer | y 10.49 |
| Gap between blocks / columns | 0.5 |
| Numbered list pitch | 1.5 (shrinks automatically for 5–6 items) |

## 5. Brand chrome

| Element | Where | Notes |
|---|---|---|
| Logo (`assets/logo.png`) | Top right: x 14.69, y 0.23, 4.82 × 1.07 | Every slide except the cover (cover has it top left, larger) |
| Hex cluster (`assets/hex_cluster.png`) | Bottom right: x 17.5, y 6.93, 2.5 × 4.32 | Every slide except the cover. Never place content over it |
| Footer | Bottom left | "Course name · Class NN  \|  page". Off on cover, section and closing slides |
| Cover art (`assets/cover_hero.png`) | Full bleed | Cover only |

**Motif:** the orange hexagon. It appears as the hex cluster on every slide and as a small hex marker carrying a number or letter on cards, process steps and quiz options. Don't add stripes, underlines or extra decorative bars.

## 6. Slide catalogue

Each type is one `type:` entry in the outline. Limits are enforced as warnings by the generator.

| Type | From template? | Purpose | Fields | Limits |
|---|---|---|---|---|
| `cover` | Yes (slide 1) | Class opener | `title` (use `\n` for line breaks), `subtitle`, `date` | Title ≤ 3 lines |
| `trainer` | Yes (slide 2) | Trainer profile | `name`, `role`, `points[]`, `photo` | ≤ 5 points |
| `agenda` | Yes (slide 3) | Session plan | `items[]` | ≤ 6 items, ≤ 80 chars |
| `objectives` | Yes (slide 4) | Learning objectives | `intro`, `items[]` | ≤ 4 recommended, measurable verbs |
| `section` | Yes (slide 5) | Module divider | `number`, `title`, `description` | Title ≤ 1 line |
| `content` | New | Concept + bullets | `title`, `lead`, `bullets[]` | ≤ 6 bullets, ≤ 110 chars |
| `two_column` | New | Compare / contrast | `title`, `columns[2]{heading, points[]}` | ≤ 5 points per column |
| `image_text` | New | Explain a visual | `title`, `lead`, `points[]`, `image`, `image_label` | ≤ 5 points; placeholder if no image |
| `cards` | New | 2–4 parallel ideas | `title`, `cards[]{heading, text, marker?}` | 2–4 cards, ≤ 190 chars (≤ 130 for 4) |
| `stats` | New | Key numbers | `title`, `stats[]{value, label}`, `source` | ≤ 4 stats; always cite a source |
| `process` | New | Sequence / framework | `title`, `steps[]{heading, text}` | 3–5 steps |
| `quote` | New | Quote or principle | `quote`, `attribution` | ≤ 25 words |
| `table` | New | Structured comparison | `title`, `header[]`, `rows[][]` | ≤ 6 rows, ≤ 4 columns |
| `chart` | New | Column chart (native, editable in PowerPoint) | `title`, `lead`, `categories[]`, `series[]{name, values[]}`, `min`, `max`, `step`, `caption` | 3–10 categories, ≤ 3 series (orange, ink, light orange). Use `\n` in a category for two-line labels |
| `activity` | New | Student task / exercise | `label`, `title`, `goal`, `steps[]`, `time`, `format`, `deliverable`, `tools` | ≤ 5 steps |
| `quiz` | New | Knowledge check | `question`, `options[4]`, `answer`, `explanation` | Answer goes in speaker notes only |
| `takeaways` | New | Recap | `items[]` | ≤ 4 recommended |
| `closing` | Yes (slide 6) | Close | `title`, `subtitle`, `contact` | |

Every type also accepts `notes:` (speaker notes).

## 7. Recommended class structure

1. `cover` → `trainer` (first class only) → `agenda` → `objectives`
2. For each module: `section`, then 3–6 teaching slides (mix `content`, `cards`, `process`, `two_column`, `image_text`, `stats`, `table`, `quote`; avoid the same type twice in a row)
3. At least one `activity` and one `quiz` per class
4. `takeaways` → `closing`

## 8. Writing rules

- Titles state the message, in sentence case, with no full stop.
- Bullets are fragments, not paragraphs. Split a slide before shrinking text.
- Number lists with two digits (01, 02…). The generator does this automatically.
- Every stat cites a source on the slide.
- Learning objectives start with a measurable verb (explain, identify, apply, compare, build).

## 9. Using the generator

```bash
pip install python-pptx pyyaml
python build_deck.py examples/sample_class.yaml -o class01.pptx
```

- Copy `examples/sample_class.yaml`, rename it per class, and edit the text.
- Image paths are relative to the YAML file. Leave `image:` / `photo:` empty to get a dashed placeholder you can replace in PowerPoint.
- Warnings (`! …`) mean a limit from section 6 was exceeded. Fix the outline and rebuild.
- To restyle every deck, edit the `COLOR`, `FONT`, `SIZE` tokens at the top of `build_deck.py`.
