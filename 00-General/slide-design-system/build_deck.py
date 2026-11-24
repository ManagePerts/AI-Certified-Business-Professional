#!/usr/bin/env python3
"""Manageperts class-deck generator.

Turns a class outline (YAML or JSON) into an on-brand .pptx built on the
Manageperts "AI Certified Business Professional" template.

    python build_deck.py class.yaml -o class.pptx

Every slide type, size and colour comes from DESIGN_SYSTEM.md. Change the
tokens below (not individual slides) to restyle every deck at once.
"""
import argparse, json, os, sys

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.util import Inches, Pt
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_LABEL_POSITION
from pptx.oxml.ns import qn
from lxml import etree

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "assets")
BASE = os.path.join(HERE, "manageperts_base.pptx")

# --------------------------------------------------------------- tokens ----
COLOR = {
    "ink":        "232323",  # titles, key text
    "body":       "747474",  # body copy, footer
    "orange":     "F5A019",  # numbers, accents, highlights
    "orange_lt":  "FFC36D",  # secondary accent (hex art)
    "orange_tint": "FDF1DC", # card / callout background
    "surface":    "F4F4F4",  # neutral card / table zebra
    "line":       "D9D9D9",  # hairlines, image placeholder border
    "white":      "FFFFFF",
}
FONT = {"head": "Times New Roman", "body": "Times New Roman", "num": "Arial"}
SIZE = {  # points
    "cover_title": 70.5, "closing_title": 84, "section_num": 97.5,
    "section_title": 58.5, "title": 42, "subhead": 30, "body": 25.5,
    "body_sm": 22, "list_num": 36, "stat": 80, "label": 16.5,
    "footer": 16.5, "quote": 40,
}
# Geometry (inches) on the 20 x 11.25 canvas
SLIDE_W, SLIDE_H = 20.0, 11.25
M_L = 1.0             # left margin (title and content start)
C_R = 17.0            # content right edge (keeps clear of hex art at x>=17.5)
C_W = C_R - M_L       # 16.0
TITLE_Y, TITLE_H = 1.56, 0.99
BODY_TOP = 3.1        # first content row
BODY_BOTTOM = 10.0    # last content pixel (footer sits at 10.49)
GAP = 0.5             # gap between blocks
LOGO = dict(x=14.69, y=0.23, w=4.82, h=1.07)
HEX = dict(x=17.50, y=6.93, w=2.50, h=4.32)


# -------------------------------------------------------------- helpers ----
def rgb(key):
    return RGBColor.from_string(COLOR.get(key, key))


def text(slide, x, y, w, h, paras, *, font="body", size="body", color="body",
         bold=False, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, space_after=0,
         name=None, inset=True, italic=False):
    """Add a text box. `paras` is a str or a list of str / (str, overrides) /
    list-of-runs. A run is a str or dict(text=, bold=, color=, size=, font=)."""
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    if name:
        box.name = name
    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    if not inset:
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.auto_size = MSO_AUTO_SIZE.NONE
    if isinstance(paras, str) or any(isinstance(r, dict) for r in paras):
        paras = [paras]  # a single paragraph (plain string or list of runs)
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        if space_after:
            p.space_after = Pt(space_after)
        runs = para if isinstance(para, list) else [para]
        for r in runs:
            spec = r if isinstance(r, dict) else {"text": r}
            run = p.add_run()
            run.text = spec["text"]
            f = run.font
            f.name = FONT[spec.get("font", font)]
            sz = spec.get("size", size)
            f.size = Pt(SIZE[sz] if isinstance(sz, str) else sz)
            f.bold = spec.get("bold", bold)
            f.italic = spec.get("italic", italic)
            f.color.rgb = rgb(spec.get("color", color))
    return box


def rich(s):
    """Inline emphasis: **bold** becomes an ink-coloured bold run."""
    parts = s.split("**")
    if len(parts) == 1:
        return s
    return [{"text": t, "bold": True, "color": "ink"} if i % 2 else t
            for i, t in enumerate(parts) if t]


def shape(slide, kind, x, y, w, h, fill=None, line=None, line_w=1.0, name=None):
    sh = slide.shapes.add_shape(kind, Inches(x), Inches(y), Inches(w), Inches(h))
    if fill:
        sh.fill.solid(); sh.fill.fore_color.rgb = rgb(fill)
    else:
        sh.fill.background()
    if line:
        sh.line.color.rgb = rgb(line); sh.line.width = Pt(line_w)
    else:
        sh.line.fill.background()
    sh.shadow.inherit = False
    if name:
        sh.name = name
    return sh


def card(slide, x, y, w, h, fill="surface", name="Card"):
    c = shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h, fill=fill, name=name)
    c.adjustments[0] = min(0.08, 0.25 / min(w, h))
    return c


def hex_marker(slide, x, y, label, size=1.0, fill="orange"):
    """The brand motif: an orange hexagon carrying a number or letter."""
    hx = shape(slide, MSO_SHAPE.HEXAGON, x, y, size * 1.15, size, fill=fill, name="Hex marker")
    tf = hx.text_frame
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = str(label)
    r.font.name = FONT["num"]; r.font.bold = True
    r.font.size = Pt(round(size * 30)); r.font.color.rgb = rgb("ink")
    return hx


def picture_or_placeholder(slide, path, x, y, w, h, label="Image"):
    if path and os.path.exists(path):
        pic = slide.shapes.add_picture(path, Inches(x), Inches(y))
        # fit inside the box, keep aspect, centre
        r = min(Inches(w) / pic.width, Inches(h) / pic.height)
        pic.width, pic.height = int(pic.width * r), int(pic.height * r)
        pic.left = int(Inches(x) + (Inches(w) - pic.width) / 2)
        pic.top = int(Inches(y) + (Inches(h) - pic.height) / 2)
        return pic
    ph = card(slide, x, y, w, h, fill="surface", name="Image placeholder")
    ph.line.color.rgb = rgb("line"); ph.line.width = Pt(1.5); ph.line.dash_style = 4
    tf = ph.text_frame; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = f"[{label}]"
    r.font.name = FONT["body"]; r.font.size = Pt(SIZE["body_sm"]); r.font.color.rgb = rgb("body")
    return ph


def num(i):
    return f"{i:02d}"


def warn(msg):
    print(f"  ! {msg}", file=sys.stderr)


def check_len(kind, items, max_items, max_chars):
    if len(items) > max_items:
        warn(f"{kind}: {len(items)} items, max {max_items} (split across slides)")
    for it in items:
        if len(str(it).replace("**", "")) > max_chars:
            warn(f"{kind}: item over {max_chars} chars may wrap badly: {str(it)[:50]}...")


# --------------------------------------------------------- deck builder ----
class Deck:
    def __init__(self, meta):
        self.meta = meta
        self.prs = Presentation(BASE)
        self.blank = [l for l in self.prs.slide_layouts if l.name == "Blank"][0]
        self.course = meta.get("course", "AI Certified Business Professional")

    # chrome -------------------------------------------------------------
    def new(self, chrome=True, footer=True):
        s = self.prs.slides.add_slide(self.blank)
        if chrome:
            s.shapes.add_picture(os.path.join(ASSETS, "logo.png"), Inches(LOGO["x"]), Inches(LOGO["y"]),
                                 Inches(LOGO["w"]), Inches(LOGO["h"])).name = "Logo"
            s.shapes.add_picture(os.path.join(ASSETS, "hex_cluster.png"), Inches(HEX["x"]), Inches(HEX["y"]),
                                 Inches(HEX["w"]), Inches(HEX["h"])).name = "Hex art"
        if footer:
            n = len(self.prs.slides._sldIdLst)
            label = self.meta.get("footer", self.course)
            text(s, M_L, 10.49, 14.0, 0.45,
                 [[label, {"text": f"   |   {num(n)}", "color": "orange", "bold": True}]],
                 font="num", size="footer", color="body", name="Footer")
        return s

    def title(self, s, t):
        if t.endswith("."):
            warn(f"title ends with a period: {t}")
        text(s, M_L, TITLE_Y, C_W, TITLE_H, t, font="head", size="title", color="ink",
             bold=True, anchor=MSO_ANCHOR.MIDDLE, name="Title")

    def notes(self, s, d):
        if d.get("notes"):
            s.notes_slide.notes_text_frame.text = d["notes"]

    # slide types ---------------------------------------------------------
    def cover(self, d):
        s = self.new(chrome=False, footer=False)
        s.shapes.add_picture(os.path.join(ASSETS, "cover_hero.png"), 0, 0,
                             Inches(SLIDE_W), Inches(SLIDE_H)).name = "Cover art"
        s.shapes.add_picture(os.path.join(ASSETS, "logo.png"), Inches(1.0), Inches(0.43),
                             Inches(5.85), Inches(1.29)).name = "Logo"
        t = d.get("title", self.course)
        text(s, M_L, 3.28, 10.62, 4.17, t.split("\n"), font="head", size="cover_title",
             color="ink", bold=True, anchor=MSO_ANCHOR.MIDDLE, name="Title")
        sub = d.get("subtitle")
        if sub:
            text(s, M_L, 7.6, 9.4, 0.7, sub, size="subhead", color="orange", bold=True, name="Subtitle")
        line = d.get("date") or d.get("cohort")
        if line:
            text(s, M_L, 9.38, 9.38, 0.6, line, size="body", color="body", name="Date / cohort")
        return s

    def trainer(self, d):
        s = self.new(); self.title(s, d.get("title", "Trainer profile"))
        text(s, M_L, 3.1, 10.9, 0.75, d.get("name", "[Trainer name]"), font="head",
             size="subhead", color="ink", bold=True, name="Trainer name")
        text(s, M_L, 3.85, 10.9, 0.65, d.get("role", "[Professional title]"),
             size="body", color="orange", bold=True, name="Trainer role")
        items = d.get("points", ["[Qualifications and certifications]",
                                 "[Relevant professional experience]", "[Areas of expertise]"])
        check_len("trainer.points", items, 5, 70)
        text(s, M_L, 4.9, 10.9, 5.0, [rich(i) for i in items], space_after=18, name="Trainer details")
        picture_or_placeholder(s, d.get("photo"), 12.6, 3.1, 4.4, 5.2, "Trainer photo")
        self.notes(s, d); return s

    def numbered(self, d, kind, default_title, intro=None):
        s = self.new(); self.title(s, d.get("title", default_title))
        items = d.get("items", [])
        check_len(kind, items, 6, 80)
        y = BODY_TOP
        if intro:
            text(s, M_L, y - 0.1, C_W, 0.8, intro, name="Intro")
            y += 1.2
        pitch = min(1.5, (BODY_BOTTOM - y) / max(len(items), 1))
        for i, it in enumerate(items, 1):
            ty = y + (i - 1) * pitch
            text(s, M_L, ty, 1.3, 0.8, num(i), font="num", size="list_num", color="orange",
                 bold=True, anchor=MSO_ANCHOR.MIDDLE, name=f"Number {i}")
            text(s, 2.8, ty, 14.2, 0.8, rich(it), anchor=MSO_ANCHOR.MIDDLE, name=f"Item {i}")
        self.notes(s, d); return s

    def agenda(self, d):
        return self.numbered(d, "agenda", "Session agenda")

    def objectives(self, d):
        return self.numbered(d, "objectives", "Learning objectives",
                             intro=d.get("intro", "By the end of this session, participants will be able to:"))

    def takeaways(self, d):
        return self.numbered(d, "takeaways", "Key takeaways", intro=d.get("intro"))

    def section(self, d):
        s = self.new(footer=False)
        text(s, M_L, 2.71, 3.75, 1.88, num(int(d.get("number", 1))), font="num",
             size="section_num", color="orange", bold=True, name="Section number")
        text(s, M_L, 4.9, 13.75, 1.56, d.get("title", "[Module title]"), font="head",
             size="section_title", color="ink", bold=True, name="Section title")
        if d.get("description"):
            text(s, M_L, 6.82, 13.75, 1.25, d["description"], name="Section description")
        self.notes(s, d); return s

    def content(self, d):
        s = self.new(); self.title(s, d["title"])
        bullets = d.get("bullets", [])
        check_len("content.bullets", bullets, 6, 110)
        y = BODY_TOP
        if d.get("lead"):
            text(s, M_L, y, C_W, 0.9, d["lead"], size="body", color="ink", bold=True, name="Lead")
            y += 1.2
        box = text(s, M_L, y, C_W, BODY_BOTTOM - y, [rich(b) for b in bullets],
                   space_after=16, name="Bullets")
        for p in box.text_frame.paragraphs:  # orange square bullets
            pPr = p._p.get_or_add_pPr()
            pPr.set("marL", str(int(Inches(0.45)))); pPr.set("indent", str(-int(Inches(0.45))))
            clr = etree.SubElement(pPr, qn("a:buClr")); etree.SubElement(clr, qn("a:srgbClr")).set("val", COLOR["orange"])
            etree.SubElement(pPr, qn("a:buFont")).set("typeface", "Arial")
            etree.SubElement(pPr, qn("a:buChar")).set("char", "■")
        self.notes(s, d); return s

    def two_column(self, d):
        s = self.new(); self.title(s, d["title"])
        cw = (C_W - GAP) / 2
        for i, col in enumerate(d.get("columns", [])[:2]):
            x = M_L + i * (cw + GAP)
            pts = col.get("points", [])
            ch = min(BODY_BOTTOM - BODY_TOP - 0.3, 2.2 + 0.75 * max(len(pts), 3))
            card(s, x, BODY_TOP, cw, ch, fill="orange_tint" if i == 0 else "surface",
                 name=f"Column {i+1} card")
            text(s, x + 0.4, BODY_TOP + 0.35, cw - 0.8, 0.8, col.get("heading", ""), font="head",
                 size="subhead", color="ink", bold=True, name=f"Column {i+1} heading")
            check_len("two_column.points", pts, 5, 70)
            text(s, x + 0.4, BODY_TOP + 1.3, cw - 0.8, ch - 1.6,
                 [rich(p) for p in pts], size="body_sm", space_after=14, name=f"Column {i+1} body")
        self.notes(s, d); return s

    def image_text(self, d):
        s = self.new(); self.title(s, d["title"])
        tw = 8.0
        pts = d.get("points", [])
        check_len("image_text.points", pts, 5, 70)
        y = BODY_TOP
        if d.get("lead"):
            text(s, M_L, y, tw, 1.3, d["lead"], color="ink", bold=True, name="Lead"); y += 1.5
        text(s, M_L, y, tw, BODY_BOTTOM - y, [rich(p) for p in pts], size="body_sm",
             space_after=14, name="Body")
        picture_or_placeholder(s, d.get("image"), M_L + tw + GAP, BODY_TOP, C_W - tw - GAP,
                               BODY_BOTTOM - BODY_TOP - 0.3, d.get("image_label", "Image / diagram"))
        self.notes(s, d); return s

    def cards(self, d):
        s = self.new(); self.title(s, d["title"])
        items = d.get("cards", [])
        if not 2 <= len(items) <= 4:
            warn(f"cards: use 2-4 cards (got {len(items)})")
        items = items[:4]
        n = max(len(items), 1)
        cw = (C_W - GAP * (n - 1)) / n
        h = 5.4
        for i, c in enumerate(items):
            x = M_L + i * (cw + GAP)
            card(s, x, BODY_TOP, cw, h, name=f"Card {i+1}")
            hex_marker(s, x + 0.4, BODY_TOP + 0.4, c.get("marker", num(i + 1)), size=0.9)
            text(s, x + 0.3, BODY_TOP + 1.6, cw - 0.6, 1.2, c.get("heading", ""), font="head",
                 size=28 if n < 4 else 25.5, color="ink", bold=True, name=f"Card {i+1} heading")
            if len(c.get("text", "")) > (190 if n < 4 else 130):
                warn(f"cards: card text long, may overflow: {c['text'][:40]}...")
            text(s, x + 0.3, BODY_TOP + 2.9, cw - 0.6, h - 3.1, rich(c.get("text", "")),
                 size=22 if n < 4 else 20, name=f"Card {i+1} text")
        self.notes(s, d); return s

    def stats(self, d):
        s = self.new(); self.title(s, d["title"])
        items = d.get("stats", [])[:4]
        n = max(len(items), 1)
        cw = (C_W - GAP * (n - 1)) / n
        for i, st in enumerate(items):
            x = M_L + i * (cw + GAP)
            text(s, x, 3.6, cw, 1.8, st["value"], font="num", size="stat", color="orange",
                 bold=True, name=f"Stat {i+1} value")
            text(s, x, 5.5, cw, 1.6, rich(st.get("label", "")), size="body_sm", color="ink",
                 bold=False, name=f"Stat {i+1} label")
        if d.get("source"):
            text(s, M_L, 9.3, C_W - 1, 0.5, "Source: " + d["source"], size=14, color="body",
                 italic=True, name="Source")
        self.notes(s, d); return s

    def process(self, d):
        s = self.new(); self.title(s, d["title"])
        steps = d.get("steps", [])
        if not 3 <= len(steps) <= 5:
            warn(f"process: use 3-5 steps (got {len(steps)})")
        steps = steps[:5]
        n = max(len(steps), 1)
        cw = (C_W - GAP * (n - 1)) / n
        hy = 3.4
        # connector line through the markers
        if n > 1:
            ln = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(M_L + 0.5), Inches(hy + 0.5),
                                        Inches(M_L + (n - 1) * (cw + GAP) + 0.5), Inches(hy + 0.5))
            ln.line.color.rgb = rgb("orange_lt"); ln.line.width = Pt(3); ln.name = "Process line"
        for i, st in enumerate(steps):
            x = M_L + i * (cw + GAP)
            hex_marker(s, x, hy, num(i + 1), size=1.0)
            text(s, x - 0.1, hy + 1.4, cw, 0.9, st.get("heading", ""), font="head", size=26,
                 color="ink", bold=True, name=f"Step {i+1} heading")
            text(s, x - 0.1, hy + 2.35, cw, 3.8, rich(st.get("text", "")), size=20,
                 name=f"Step {i+1} text")
        self.notes(s, d); return s

    def quote(self, d):
        s = self.new()
        text(s, M_L, 1.6, 2, 2, "“", font="head", size=200, color="orange", bold=True,
             name="Quote mark")
        text(s, 2.4, 3.3, 14.2, 4.0, d["quote"], font="head", size="quote", color="ink",
             italic=True, anchor=MSO_ANCHOR.MIDDLE, name="Quote")
        if d.get("attribution"):
            text(s, 2.4, 7.6, 14.2, 0.7, "— " + d["attribution"], size="body", color="orange",
                 bold=True, name="Attribution")
        self.notes(s, d); return s

    def table(self, d):
        s = self.new(); self.title(s, d["title"])
        rows = [d["header"]] + d.get("rows", [])
        if len(rows) > 7:
            warn("table: more than 6 body rows; split the table")
        nr, nc = len(rows), len(rows[0])
        rh = min(0.95, (BODY_BOTTOM - BODY_TOP) / nr)
        gt = s.shapes.add_table(nr, nc, Inches(M_L), Inches(BODY_TOP), Inches(C_W), Inches(rh * nr))
        gt.name = "Table"
        tbl = gt.table
        tbl.first_row = True; tbl.horz_banding = False
        for r in range(nr):
            tbl.rows[r].height = Inches(rh)
            for c in range(nc):
                cell = tbl.cell(r, c)
                cell.fill.solid()
                cell.fill.fore_color.rgb = rgb("orange" if r == 0 else ("surface" if r % 2 == 0 else "white"))
                cell.vertical_anchor = MSO_ANCHOR.MIDDLE
                cell.margin_left = cell.margin_right = Inches(0.2)
                tf = cell.text_frame; tf.word_wrap = True
                p = tf.paragraphs[0]
                run = p.add_run(); run.text = str(rows[r][c])
                run.font.name = FONT["num"] if r == 0 else FONT["body"]
                run.font.size = Pt(20 if r == 0 else 20)
                run.font.bold = r == 0 or c == 0
                run.font.color.rgb = rgb("ink" if (r == 0 or c == 0) else "body")
        self.notes(s, d); return s

    def activity(self, d):
        """Student task / exercise slide."""
        s = self.new()
        text(s, M_L, 0.75, 8, 0.6, d.get("label", "ACTIVITY").upper(), font="num", size=20,
             color="orange", bold=True, name="Label")
        self.title(s, d["title"])
        steps = d.get("steps", [])
        check_len("activity.steps", steps, 5, 90)
        lw = 10.3
        y = BODY_TOP
        if d.get("goal"):
            text(s, M_L, y, lw, 0.9, rich(d["goal"]), color="ink", bold=True, name="Goal"); y += 1.1
        pitch = min(1.2, (BODY_BOTTOM - y) / max(len(steps), 1))
        for i, st in enumerate(steps, 1):
            ty = y + (i - 1) * pitch
            text(s, M_L, ty, 0.9, 0.7, num(i), font="num", size=28, color="orange", bold=True,
                 anchor=MSO_ANCHOR.MIDDLE, name=f"Step {i} number")
            text(s, M_L + 1.0, ty, lw - 1.0, 0.7 if pitch < 1.1 else 1.1, rich(st), size="body_sm",
                 anchor=MSO_ANCHOR.MIDDLE, name=f"Step {i}")
        # task-facts panel
        px, pw = M_L + lw + GAP, C_W - lw - GAP
        card(s, px, BODY_TOP, pw, BODY_BOTTOM - BODY_TOP - 0.3, fill="orange_tint", name="Task panel")
        facts = [(k, d[k]) for k in ("time", "format", "deliverable", "tools") if d.get(k)]
        fy = BODY_TOP + 0.4
        for k, v in facts:
            text(s, px + 0.4, fy, pw - 0.8, 0.45, k.upper(), font="num", size=15, color="orange",
                 bold=True, name=f"{k} label")
            text(s, px + 0.4, fy + 0.45, pw - 0.8, 1.0, v, size=21, color="ink", name=f"{k} value")
            fy += 1.55
        self.notes(s, d); return s

    def quiz(self, d):
        s = self.new()
        text(s, M_L, 0.75, 8, 0.6, d.get("label", "KNOWLEDGE CHECK").upper(), font="num", size=20,
             color="orange", bold=True, name="Label")
        self.title(s, d.get("title", "Check your understanding"))
        text(s, M_L, BODY_TOP, C_W, 1.2, d["question"], size=28, color="ink", bold=True, name="Question")
        opts = d.get("options", [])[:4]
        cw, ch = (C_W - GAP) / 2, 2.2
        for i, o in enumerate(opts):
            x = M_L + (i % 2) * (cw + GAP)
            y = 4.75 + (i // 2) * (ch + 0.4)
            card(s, x, y, cw, ch, name=f"Option {i+1}")
            hex_marker(s, x + 0.35, y + (ch - 0.8) / 2, "ABCD"[i], size=0.8)
            text(s, x + 1.5, y, cw - 1.8, ch, rich(o), size="body_sm", anchor=MSO_ANCHOR.MIDDLE,
                 name=f"Option {i+1} text")
        ans = d.get("answer")
        nt = d.get("notes", "")
        if ans:
            nt = (f"Answer: {ans}\n" + (d.get("explanation", "")) + ("\n\n" + nt if nt else "")).strip()
        if nt:
            s.notes_slide.notes_text_frame.text = nt
        return s

    def chart(self, d):
        """Native (editable) column chart: up to 3 series over 3-10 categories.
        Series colours follow the brand: orange, ink, light orange."""
        s = self.new(); self.title(s, d["title"])
        cats = [str(c) for c in d.get("categories", [])]
        series = d.get("series", [])[:3]
        if not 3 <= len(cats) <= 10:
            warn(f"chart: use 3-10 categories (got {len(cats)})")
        y = BODY_TOP
        if d.get("lead"):
            text(s, M_L, y - 0.2, C_W, 0.8, rich(d["lead"]), size="body_sm", color="ink",
                 name="Lead")
            y += 0.7
        bottom = BODY_BOTTOM - (0.6 if d.get("caption") else 0)
        cd = CategoryChartData()
        cd.categories = cats
        for sr in series:
            cd.add_series(sr["name"], [float(v) for v in sr["values"]])
        gf = s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(M_L), Inches(y),
                                Inches(C_W), Inches(bottom - y), cd)
        gf.name = "Chart"
        ch = gf.chart
        ch.font.name = FONT["num"]; ch.font.size = Pt(16); ch.font.color.rgb = rgb("body")
        ch.has_legend = len(series) > 1
        if ch.has_legend:
            ch.legend.position = XL_LEGEND_POSITION.TOP
            ch.legend.include_in_layout = False
            ch.legend.font.size = Pt(18); ch.legend.font.color.rgb = rgb("ink")
        plot = ch.plots[0]
        plot.gap_width = 60; plot.overlap = -10
        plot.has_data_labels = True
        dl = plot.data_labels
        dl.number_format = d.get("number_format", "0"); dl.number_format_is_linked = False
        dl.position = XL_LABEL_POSITION.OUTSIDE_END
        dl.font.size = Pt(16); dl.font.bold = True; dl.font.color.rgb = rgb("ink")
        for sr, col in zip(plot.series, ("orange", "ink", "orange_lt")):
            sr.format.fill.solid(); sr.format.fill.fore_color.rgb = rgb(col)
            sr.format.line.fill.background()
        va = ch.value_axis
        va.minimum_scale = d.get("min", 0)
        if d.get("max") is not None:
            va.maximum_scale = d["max"]
        if d.get("step"):
            va.major_unit = d["step"]
        va.has_major_gridlines = True
        va.major_gridlines.format.line.color.rgb = rgb("line")
        va.major_gridlines.format.line.width = Pt(0.75)
        va.format.line.fill.background()
        va.tick_labels.font.size = Pt(14)
        if d.get("axis_title"):
            va.has_title = True
            va.axis_title.text_frame.text = d["axis_title"]
            r = va.axis_title.text_frame.paragraphs[0].runs[0]
            r.font.size = Pt(14); r.font.bold = False; r.font.color.rgb = rgb("body")
            r.font.name = FONT["num"]
        ca = ch.category_axis
        ca.format.line.color.rgb = rgb("line")
        ca.tick_labels.font.size = Pt(16); ca.tick_labels.font.color.rgb = rgb("ink")
        if d.get("caption"):
            text(s, M_L, BODY_BOTTOM - 0.5, C_W, 0.5, rich(d["caption"]), size=16, color="body",
                 italic=True, name="Caption")
        self.notes(s, d); return s

    def closing(self, d):
        s = self.new(footer=False)
        text(s, M_L, 3.65, 16.35, 1.77, d.get("title", "THANK YOU"), font="head",
             size="closing_title", color="ink", bold=True, name="Title")
        text(s, M_L, 5.94, 15.1, 1.04, d.get("subtitle", "Questions & discussion"), font="head",
             size=34.5, color="orange", bold=True, name="Subtitle")
        if d.get("contact"):
            text(s, M_L, 7.3, 15.1, 0.7, d["contact"], name="Contact")
        self.notes(s, d); return s


TYPES = ["cover", "trainer", "agenda", "objectives", "section", "content", "two_column",
         "image_text", "cards", "stats", "process", "quote", "table", "chart", "activity", "quiz",
         "takeaways", "closing"]


def load(path):
    with open(path, encoding="utf-8") as f:
        if path.endswith((".yaml", ".yml")):
            import yaml
            return yaml.safe_load(f)
        return json.load(f)


def build(spec, out):
    deck = Deck(spec.get("meta", {}))
    base_dir = spec.get("_dir", ".")
    for i, sd in enumerate(spec["slides"], 1):
        t = sd.get("type")
        if t not in TYPES:
            sys.exit(f"slide {i}: unknown type {t!r}. Use one of: {', '.join(TYPES)}")
        for k in ("image", "photo"):
            if sd.get(k) and not os.path.isabs(sd[k]):
                sd[k] = os.path.join(base_dir, sd[k])
        print(f"{i:>3}  {t}", file=sys.stderr)
        getattr(deck, t)(sd)
    deck.prs.save(out)
    print(f"saved {out} ({len(spec['slides'])} slides)", file=sys.stderr)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("spec", help="class outline (.yaml/.yml/.json)")
    ap.add_argument("-o", "--out", help="output .pptx (default: next to the spec)")
    a = ap.parse_args()
    spec = load(a.spec)
    spec["_dir"] = os.path.dirname(os.path.abspath(a.spec))
    build(spec, a.out or os.path.splitext(a.spec)[0] + ".pptx")
