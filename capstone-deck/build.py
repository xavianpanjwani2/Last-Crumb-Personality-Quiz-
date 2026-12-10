"""Rebuild slides 3-6 of the Last Crumb capstone deck as an editable PPTX.

Canvas 1440 x 810 pt (same as source PDF). All text/shapes are native objects;
only photos are pictures. Click-by-click fade builds are native PowerPoint
animations (p:timing) targeting the named shapes.
Run: python3 build.py
"""
from pptx import Presentation
from pptx.util import Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from lxml import etree
import copy

BLACK = "000000"; PANEL = "121212"; GREY = "3A3A3A"; LINEG = "737373"
CREAM = "F5F1EA"; DIM = "B8B2A8"; GOLD = "B8914A"; RED = "E00000"
SANS = "Neue Montreal"; MONO = "IBM Plex Mono"; SERIF = "Lora"

prs = Presentation()
prs.slide_width = Pt(1440); prs.slide_height = Pt(810)
BLANK = prs.slide_layouts[6]


def rgb(h): return RGBColor.from_string(h)


def rect(sl, name, x, y, w, h, fill=None, line=None, lw=1.0, shape=MSO_SHAPE.RECTANGLE):
    s = sl.shapes.add_shape(shape, Pt(x), Pt(y), Pt(w), Pt(h))
    s.name = name
    s.shadow.inherit = False
    st = s._element.find(qn('p:style'))
    if st is not None: s._element.remove(st)
    if fill: s.fill.solid(); s.fill.fore_color.rgb = rgb(fill)
    else: s.fill.background()
    if line: s.line.color.rgb = rgb(line); s.line.width = Pt(lw)
    else: s.line.fill.background()
    return s


def text(sl, name, x, y, w, h, runs, size=20, color=CREAM, font=SANS, bold=False, italic=False,
         align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, spc=0, line_spacing=None):
    """runs: str or list of paragraphs; each paragraph is str or list of (text, overrides) tuples."""
    tb = sl.shapes.add_textbox(Pt(x), Pt(y), Pt(w), Pt(h))
    tb.name = name
    tf = tb.text_frame; tf.word_wrap = True
    from pptx.enum.text import MSO_AUTO_SIZE
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    paras = runs if isinstance(runs, list) else [runs]
    for i, p in enumerate(paras):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = align
        if line_spacing: para.line_spacing = line_spacing
        segs = p if isinstance(p, list) else [(p, {})]
        for t0, o in segs:
          for pi, t in enumerate(t0.split("\v")):
            if pi: para.add_line_break()
            if not t: continue
            r = para.add_run(); r.text = t
            f = r.font
            f.name = o.get("font", font); f.size = Pt(o.get("size", size))
            f.bold = o.get("bold", bold); f.italic = o.get("italic", italic)
            f.color.rgb = rgb(o.get("color", color))
            rPr = r._r.get_or_add_rPr()
            sp = o.get("spc", spc)
            if sp: rPr.set("spc", str(sp))
            # make East-Asian/complex fallbacks match the brand face
            for tag in ("a:ea", "a:cs"):
                el = etree.SubElement(rPr, qn(tag)); el.set("typeface", o.get("font", font))
    return tb


def line(sl, name, x1, y1, x2, y2, color=GOLD, w=2.0, arrow=False):
    c = sl.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Pt(x1), Pt(y1), Pt(x2), Pt(y2))
    c.name = name
    c.line.color.rgb = rgb(color); c.line.width = Pt(w)
    if arrow:
        ln = c.line._get_or_add_ln()
        te = etree.SubElement(ln, qn("a:tailEnd")); te.set("type", "triangle"); te.set("w", "med"); te.set("len", "med")
    return c


def pic(sl, name, path, x, y, w, h):
    p = sl.shapes.add_picture(path, Pt(x), Pt(y), Pt(w), Pt(h)); p.name = name
    return p


def base(sl, label, num, chapter_tracker=False):
    bg = sl.background.fill; bg.solid(); bg.fore_color.rgb = rgb(BLACK)
    text(sl, "label_section", 80, 40, 800, 20, label, size=14, color=GOLD, font=MONO, bold=True, spc=300)
    text(sl, "footer_deck", 80, 780, 700, 16, "LAST CRUMB  ·  2027 COMMUNICATIONS STRATEGY", size=10, color=GREY if False else "6B6B6B",
         font=MONO, spc=200)
    text(sl, "footer_slide_number", 1260, 780, 100, 16, f"{num:02d}", size=10, color="6B6B6B", font=MONO,
         align=PP_ALIGN.RIGHT, spc=200)
    line(sl, "rule_top", 80, 66, 1360, 66, color=GOLD, w=2.5)


def title(sl, t_runs, sub, ty=88):
    text(sl, "title", 80, ty, 1180, 112, t_runs, size=46, bold=True, color=CREAM, line_spacing=1.0)
    text(sl, "subtitle", 80, ty + 116, 1280, 30, sub, size=19, color=DIM)


def notes(sl, body):
    sl.notes_slide.notes_text_frame.text = body


# ---------------------------------------------------------------- animation
P = "http://schemas.openxmlformats.org/presentationml/2006/main"


def add_builds(slide, steps):
    """steps: list of click steps; each step = list of shapes (first = click, rest = with-previous). Fade-in."""
    ids = iter(range(3, 10000))
    pars = []
    for step in steps:
        inner = ""
        for k, shp in enumerate(step):
            node = "clickEffect" if k == 0 else "withEffect"
            sid = shp.shape_id
            inner += f'''<p:par><p:cTn id="{next(ids)}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" nodeType="{node}">
<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>
<p:set><p:cBhvr><p:cTn id="{next(ids)}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>
<p:tgtEl><p:spTgt spid="{sid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>
<p:to><p:strVal val="visible"/></p:to></p:set>
<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{next(ids)}" dur="600"/><p:tgtEl><p:spTgt spid="{sid}"/></p:tgtEl></p:cBhvr></p:animEffect>
</p:childTnLst></p:cTn></p:par>'''
        pars.append(f'''<p:par><p:cTn id="{next(ids)}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>
<p:par><p:cTn id="{next(ids)}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{inner}</p:childTnLst></p:cTn></p:par>
</p:childTnLst></p:cTn></p:par>''')
    xml = f'''<p:timing xmlns:p="{P}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>
<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{''.join(pars)}</p:childTnLst></p:cTn>
<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>
<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>
</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>'''
    slide._element.append(etree.fromstring(xml))


def group_names(slide, names):
    d = {s.name: s for s in slide.shapes}
    return [d[n] for n in names]


# ================================================================ SLIDE 3
s3 = prs.slides.add_slide(BLANK)
bg = s3.background.fill; bg.solid(); bg.fore_color.rgb = rgb("0A0A0A")
# warm-to-black backdrop, then the hero cookie (bleeds off right edge)
glowbg = rect(s3, "slide03_backdrop", 0, 0, 1440, 810, fill="0A0A0A")
glowbg.fill.gradient(); glowbg.fill.gradient_angle = 0
st = glowbg.fill.gradient_stops
st[0].color.rgb = rgb("050505"); st[0].position = 0.0
st[1].color.rgb = rgb("1A1511"); st[1].position = 1.0
hero = pic(s3, "slide03_cookie_hero", "assets/slide03_cookie_hero.png", 820, 0, 620, 810)
text(s3, "title", 80, 100, 1000, 90, "LAST CRUMB IN NEW YORK", size=68, bold=True, color=CREAM)
text(s3, "footer_slide_number", 80, 780, 100, 16, "03", size=10, color="8A8478", font=MONO, spc=200)

beats = [
    ("slide03_existing_state", "WHERE IT STARTED", [("Limited online drops.", {})], 272),
    ("slide03_expansion", "WHERE IT IS NOW", [("Williamsburg is the first step.", {})], 452),
    ("slide03_challenge", "THE OPPORTUNITY", [("Make the ", {}), ("$8", {"color": RED}), (" cookie worth the trip.", {})], 632),
]
timeline = line(s3, "slide03_timeline_rule", 90, 292, 90, 292, color=RED, w=3)  # placeholder, replaced below
s3.shapes._spTree.remove(timeline._element)
steps = []
for i, (nm, lab, copy_, y) in enumerate(beats):
    dot = rect(s3, f"{nm}_dot", 80, y + 4, 20, 20, fill=RED, shape=MSO_SHAPE.OVAL)
    parts = [dot]
    if i < 2:
        parts.append(line(s3, f"{nm}_rule", 90, y + 24, 90, y + 24 + 160, color=RED, w=3))
    parts.append(text(s3, f"{nm}_label", 128, y, 700, 30, lab, size=20, bold=True, color=CREAM, spc=80))
    parts.append(text(s3, f"{nm}_copy", 128, y + 34, 840, 80, [copy_], size=46, bold=True, color=CREAM))
    steps.append(parts)
add_builds(s3, steps)
notes(s3, """SPEAKER CUE
Before we get into the research, let's establish where Last Crumb is today and how the business is changing.
Last Crumb began with an online, scarcity-driven model of limited drops. As the brand moves from Williamsburg toward broader Manhattan retail, the communications challenge changes: discovery now has to become repeatable store behavior. The opportunity is to make the $8 cookie worth the trip.

BUILD (3 clicks): where it started -> where it is now -> the opportunity.
CHAPTER SIGNAL: say it aloud (introduction/business context first, then situation analysis, strategy, tactics, budget, measurement); no on-slide tracker.
IMAGE: slide03_cookie_hero = the Last Crumb Original (OG) chocolate-chunk cookie cutout, public/cookies/og.webp (1536 px, transparent), rotated, color-punched, with soft shadow/warm glow baked in, positioned to bleed off the right edge. Replaceable.
Layout reference: ChatGPT mock supplied by the team; the photo is the real product, not the generated one.""")

# ================================================================ SLIDE 4
s4 = prs.slides.add_slide(BLANK)
bg = s4.background.fill; bg.solid(); bg.fore_color.rgb = rgb(BLACK)
text(s4, "label_section", 80, 52, 600, 28, "THE ASK", size=24, bold=True, color=CREAM, spc=100)
text(s4, "footer_slide_number", 80, 780, 100, 16, "04", size=10, color="8A8478", font=MONO, spc=200)
t4 = text(s4, "slide04_title", 80, 92, 1280, 150, "Drive foot traffic as Last Crumb\vexpands into Manhattan.", size=68, bold=True, color=CREAM, line_spacing=0.98)
sub4 = text(s4, "slide04_subtitle", 80, 268, 1280, 36, "Build awareness, make the value clear, and give people a reason to choose Last Crumb.", size=26, bold=True, color=CREAM)
rule4 = line(s4, "slide04_rule", 80, 334, 1360, 334, color=CREAM, w=1.5)
lab4 = text(s4, "slide04_targets_label", 80, 356, 800, 30, "2027 FOOT TRAFFIC TARGETS", size=24, bold=True, color=CREAM, spc=60)

def outcome4(tag, x, city, big, cap1, cap2):
    return [
        text(s4, f"slide04_{tag}_city", x, 422, 400, 36, city, size=32, bold=True, color=CREAM, spc=40),
        text(s4, f"slide04_{tag}_number", x, 460, 640, 150, big, size=132, bold=True, color=RED, line_spacing=0.9),
        text(s4, f"slide04_{tag}_caption", x, 622, 600, 100, [[(cap1, {"bold": True})], [(cap2, {"size": 30, "bold": False})]], size=32, color=CREAM, line_spacing=1.05),
    ]
w_parts = outcome4("williamsburg", 80, "WILLIAMSBURG", "+15%", "Foot traffic", "vs. 2026")
w_parts.append(pic(s4, "slide04_williamsburg_storefront", "assets/slide04_williamsburg_storefront.png", 436, 404, 310, 253))
m_parts = outcome4("manhattan", 760, "MANHATTAN", "40 \u2192 120", "Average daily shoppers per store", "Q1 to Q4 2027")
for _i,(_w,_h) in enumerate([(47,60),(60,76),(74,94),(93,118)]):
    _x=1360-sum(w for w,_ in [(47,60),(60,76),(74,94),(93,118)][_i:])-18*(3-_i)
    m_parts.append(pic(s4, "slide04_manhattan_bag_%d" % (_i+1), "assets/slide04_manhattan_bag_outline.png", _x, 462-_h, _w, _h))
add_builds(s4, [[t4], [sub4], [rule4, lab4] + w_parts, m_parts])
notes(s4, """SPEAKER CUE
The brief is not asking us to generate attention for its own sake. It is asking communications to build awareness, make the premium value clear, and differentiate Last Crumb in New York, so that behavior changes in the stores.

BUILD (4 clicks): headline -> the communications job (subtitle) -> 2027 targets + Williamsburg -> Manhattan.
NUMBERS (current deck slide 4 / approved brief): Williamsburg +15% foot traffic vs. 2026; Manhattan 40 -> 120 average daily shoppers per store, Q1 to Q4 2027. Targets are business outcomes, separate from the communications job in the subtitle.
WORDING NOTE: the ChatGPT layout reference captioned Williamsburg "Daily shoppers vs. 2026"; the source deck says foot traffic, so the caption reads "Foot traffic vs. 2026".
IMAGES: slide04_williamsburg_storefront = brand/photos/last-crumb-storefront.png (Last Crumb storefront from the project brand kit), cropped, edges feathered to black; slide04_manhattan_shopper_icon = modern flat shopper pictogram generated with ElevenLabs (recraft-v4.1-pro-vector), recolored to brand cream/red; vector original in assets/slide04_manhattan_shopper_icon.svg. Replaceable.""")

# ================================================================ SLIDE 5
s5 = prs.slides.add_slide(BLANK)
bg = s5.background.fill; bg.solid(); bg.fore_color.rgb = rgb(BLACK)
text(s5, "footer_slide_number", 80, 780, 100, 16, "05", size=10, color="8A8478", font=MONO, spc=200)
t5 = text(s5, "slide05_title", 80, 48, 900, 90, "METHODOLOGY", size=72, bold=True, color=CREAM)
LX = 80
f5_head = text(s5, "slide05_foundation_head", LX, 190, 360, 100, "RESEARCH\vACROSS TEAMS", size=36, bold=True, color=CREAM, line_spacing=1.0)
f5_items = [
    text(s5, "slide05_foundation_survey", LX, 330, 360, 80, "400 online survey\vrespondents", size=30, color=CREAM, line_spacing=1.1),
    text(s5, "slide05_foundation_focus", LX, 440, 360, 80, "5 Zoom focus group\vparticipants", size=30, color=CREAM, line_spacing=1.1),
    text(s5, "slide05_foundation_audience", LX, 550, 360, 120, "Quantitative and\vqualitative audience\vanalysis", size=30, color=CREAM, line_spacing=1.1),
]
bar5 = rect(s5, "slide05_divider_red", 470, 185, 5, 520, fill=RED)
RX = 520
g_lab = text(s5, "slide05_extension_label", RX, 188, 800, 40, "GILDED APPLE RESEARCH", size=34, bold=True, color=RED, spc=20)
g_head = text(s5, "slide05_extension_headline", RX, 240, 860, 200, "We took the research\vinto the field.", size=78, bold=True, color=CREAM, line_spacing=0.98)
e1 = text(s5, "slide05_extension_desk", RX, 470, 560, 50, "Desk and category research", size=40, bold=True, color=CREAM)
e2 = text(s5, "slide05_extension_interviews", RX, 548, 560, 50, "In-depth interviews", size=40, bold=True, color=CREAM)
e2c = text(s5, "slide05_extension_interviews_caption", RX, 600, 520, 70,
           "Dessert enthusiasts, employees, and\vpeople outside Last Crumb\u2019s Williamsburg store.", size=22, color=DIM, line_spacing=1.1)
# --- modern flat storefront scene (native shapes, brand palette)
V = []
GY = 722
V.append(line(s5, "slide05_scene_ground", 1040, GY, 1360, GY, color=CREAM, w=1.5))
V.append(rect(s5, "slide05_scene_building", 1160, 520, 200, GY - 520, fill=PANEL, line=CREAM, lw=1.5))
awn = rect(s5, "slide05_scene_awning", 1150, 520, 220, 44, fill=RED)
V.append(awn)
V.append(text(s5, "slide05_scene_sign", 1160, 530, 200, 24, "LAST CRUMB", size=15, bold=True, color=CREAM, font=MONO, align=PP_ALIGN.CENTER, spc=200))
V.append(rect(s5, "slide05_scene_window", 1176, 596, 100, 96, fill=BLACK, line=CREAM, lw=1.25))
V.append(pic(s5, "slide05_scene_window_mark", "assets/slide05_face_mark.png", 1204, 618, 44, 44))
V.append(rect(s5, "slide05_scene_door", 1296, 596, 48, GY - 596, fill=BLACK, line=CREAM, lw=1.25))
def person(tag, x, bag=False):
    p = []
    p.append(rect(s5, f"slide05_scene_{tag}_head", x + 6, 598, 26, 26, fill=CREAM, shape=MSO_SHAPE.OVAL))
    p.append(rect(s5, f"slide05_scene_{tag}_body", x, 630, 38, 68, fill=CREAM, shape=MSO_SHAPE.ROUNDED_RECTANGLE))
    p.append(rect(s5, f"slide05_scene_{tag}_leg1", x + 6, 696, 10, GY - 696, fill=CREAM))
    p.append(rect(s5, f"slide05_scene_{tag}_leg2", x + 22, 696, 10, GY - 696, fill=CREAM))
    if bag:
        p.append(rect(s5, f"slide05_scene_{tag}_bag", x + 32, 668, 20, 26, fill=RED))
    return p
V += person("a", 1064) + person("b", 1118, bag=True)
bub = rect(s5, "slide05_scene_bubble", 1074, 520, 84, 56, fill=BLACK, line=CREAM, lw=1.5, shape=MSO_SHAPE.ROUNDED_RECTANGULAR_CALLOUT)
V.append(bub)
V.append(pic(s5, "slide05_scene_bubble_mark", "assets/slide05_face_mark.png", 1096, 528, 38, 38))
add_builds(s5, [[t5, f5_head] + f5_items, [bar5, g_lab, g_head], [e1, e2, e2c] + V])
notes(s5, """SPEAKER CUE
We built from the shared research foundation, then went closer to the market. In addition to the survey, focus group, and audience analysis, we extended the work through interviews, direct observation, and category research.

BUILD (3 clicks): methodology + research across teams -> Gilded Apple research headline -> desk/category research, interviews and the storefront visual.
FRAMING: additive. Do not say the team "took matters into its own hands."
FACTS (current deck slide 5): online survey 400 respondents; Zoom focus group 5 participants; quantitative and qualitative audience analysis; desk and category research; in-depth interviews with dessert enthusiasts, employees, and people outside the Williamsburg store. Nothing invented.
VISUAL: slide05_scene_* = flat storefront scene (two people talking outside a Last Crumb shop) built from native editable shapes in brand colors; circle face mark from brand/site/images/mark-face.svg (white). Replaces the engraving in the reference. No external images.
Layout reference: ChatGPT mock supplied by the team.""")

# ================================================================ SLIDE 6
s6 = prs.slides.add_slide(BLANK)
base(s6, "METHODOLOGY  ·  DIRECT OBSERVATION", 6)
title(s6, [[("We tested the experience people\vwould ", {}), ("actually encounter", {"color": RED})]],
      "We moved beyond asking what people might do and observed how they responded to the product and the retail environment.")
IY = 270; IW = 610; IH = 296
# panel 1 — tasting
p1_img = pic(s6, "slide06_tasting_image", "assets/slide06_tasting.jpg", 80, IY, IW, IH)
p1_lab = text(s6, "slide06_tasting_label", 80, IY + IH + 16, IW, 20, "GUIDED DESSERT TASTING", size=15, color=GOLD, font=MONO, bold=True, spc=300)
p1_txt = text(s6, "slide06_tasting_caption", 80, IY + IH + 42, IW, 60,
              "Taste, texture, packaging, and indulgence with 50+ attendees across two sessions.", size=21, color=CREAM)
p1_sub = text(s6, "slide06_tasting_detail", 80, IY + IH + 96, IW, 18, "FABRIK DUMBO  ·  NOVEMBER 3", size=11, color="8A8478", font=MONO, spc=200)
# panel 2 — ethnography contact sheet (17 stores)
X2 = 750
p2_bg = rect(s6, "slide06_ethnography_panel", X2, IY, IW, IH, fill=PANEL, line=LINEG, lw=0.75)
p2_tiles = []
cols = 6; tw = 72; gap = 12; gx = X2 + (IW - (cols * tw + (cols - 1) * gap)) / 2
for i in range(17):
    r, c = divmod(i, cols)
    p2_tiles.append(rect(s6, f"slide06_ethnography_store_{i+1:02d}", gx + c * (tw + gap), IY + 24 + r * (tw * 0.78 + gap), tw, tw * 0.78,
                         fill=("1C1C1C"), line=GOLD, lw=1.25))
    t_ = p2_tiles[-1]; tf_ = t_.text_frame; tf_.margin_left = Pt(6); tf_.margin_bottom = Pt(4); tf_.vertical_anchor = MSO_ANCHOR.BOTTOM
    pr = tf_.paragraphs[0]; pr.alignment = PP_ALIGN.LEFT; rr = pr.add_run(); rr.text = f"{i+1:02d}"; rr.font.size = Pt(10); rr.font.name = MONO; rr.font.color.rgb = rgb("8A8478")
p2_big = text(s6, "slide06_ethnography_big", X2 + 32, IY + 24 + 3 * (tw * 0.78 + gap) + 2, IW - 64, 56,
              [[("17", {"size": 56, "bold": True, "color": GOLD}), ("  stores  ·  ", {"size": 20, "color": DIM}),
                ("7", {"size": 56, "bold": True, "color": GOLD}), ("  brands", {"size": 20, "color": DIM})]], anchor=MSO_ANCHOR.MIDDLE)
p2_lab = text(s6, "slide06_ethnography_label", X2, IY + IH + 16, IW, 20, "COMPETITOR STORE ETHNOGRAPHY", size=15, color=GOLD, font=MONO, bold=True, spc=300)
p2_txt = text(s6, "slide06_ethnography_caption", X2, IY + IH + 42, IW, 60,
              "Seven brands and 17 New York stores in neighborhoods Last Crumb plans to open.", size=21, color=CREAM)
# closing statement band (cream, high-contrast)
CY = 706
cl_band = rect(s6, "slide06_closing_band", 80, CY, 1280, 56, fill=CREAM)
cl_txt = text(s6, "slide06_closing_statement", 100, CY, 1240, 56,
              [[("Curiosity gets attention. ", {"font": SERIF, "italic": True, "color": BLACK}),
                ("A convincing experience gets people to visit.", {"font": SERIF, "italic": True, "color": RED})]],
              size=27, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
add_builds(s6, [[p1_img, p1_lab, p1_txt, p1_sub], [p2_bg] + p2_tiles + [p2_big, p2_lab, p2_txt], [cl_band, cl_txt]])
notes(s6, """SPEAKER CUE
We did not stop at asking what consumers might do. We put the product in front of people, observed their reactions, and studied how competing retail environments create a reason to enter. That distinction becomes important as we move into the situation analysis.

BUILD (3 clicks): guided tasting image + caption -> competitor store ethnography + caption -> closing statement.
FACTS (current deck slide 6): more than 50 attendees across two sessions at Fabrik DUMBO, November 3; 7 brands, 17 stores around New York City, all in neighborhoods Last Crumb plans to open in.
IMAGE: slide06_tasting_image = event photo already in the current deck (Fabrik DUMBO guided dessert tasting, table shot), cropped and slightly darkened. Replaceable.
COMPETITOR STORE PANEL: no store-observation photography exists in the source deck or project, and none was sourced externally. The panel is an editable contact sheet (17 tiles = 17 stores). To upgrade, drop real store photos over tiles slide06_ethnography_store_01..17 or replace the whole panel. If external imagery is added, record URL and license in the manifest.""")

prs.save("out/LastCrumb_Capstone_Slides_3-6.pptx")
print("saved")
