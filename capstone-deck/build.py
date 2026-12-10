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
base(s3, "BACKGROUND  ·  THE SHIFT", 3)
# chapter tracker (opening signal)
chapters = ["BUSINESS CONTEXT", "SITUATION ANALYSIS", "STRATEGY", "TACTICS", "BUDGET", "MEASUREMENT"]
cx = 80; cw = 1280 / 6
for i, c in enumerate(chapters):
    on = i == 0
    rect(s3, f"chapter_bar_{i+1}", cx + i * cw, 84, cw - 16, 4, fill=RED if on else GREY)
    text(s3, f"chapter_label_{i+1}", cx + i * cw, 96, cw - 16, 16, f"{i+1:02d}  {c}", size=11,
         color=CREAM if on else "6B6B6B", font=MONO, bold=on, spc=120)
text(s3, "title", 80, 138, 1180, 112,
     [[("Last Crumb is moving from ", {}), ("online scarcity", {"color": RED}), ("\vto New York retail", {})]],
     size=46, bold=True, line_spacing=1.0)
text(s3, "subtitle", 80, 254, 1100, 30,
     "The communications challenge changes when discovery has to become repeatable store behavior.", size=19, color=DIM)

PY = 330  # panel top
# beat 1 — where Last Crumb was
b1_bar = rect(s3, "slide03_existing_state_bar", 80, PY, 4, 380, fill=RED)
b1_img = pic(s3, "slide03_existing_state_image", "assets/slide03_existing_state.jpg", 100, PY, 340, 224)
b1_lab = text(s3, "slide03_existing_state_label", 100, PY + 246, 340, 20, "01  WHERE LAST CRUMB WAS", size=14, color=GOLD, font=MONO, bold=True, spc=200)
b1_txt = text(s3, "slide03_existing_state_copy", 100, PY + 278, 340, 100,
              "Limited drops and premium boxes create online desire.", size=26, bold=True)
# beat 2 — expansion
X2 = 520
b2_bar = rect(s3, "slide03_expansion_bar", X2, PY, 4, 380, fill=GOLD)
b2_lab = text(s3, "slide03_expansion_label", X2 + 20, PY + 246, 340, 20, "02  THE EXPANSION", size=14, color=GOLD, font=MONO, bold=True, spc=200)
b2_txt = text(s3, "slide03_expansion_copy", X2 + 20, PY + 278, 340, 100, "Recurring retail presence.", size=26, bold=True)
# route cue
ry = PY + 112
b2_l1 = line(s3, "slide03_expansion_route_line", X2 + 60, ry, X2 + 300, ry, color=GOLD, w=3, arrow=True)
b2_d1 = rect(s3, "slide03_expansion_dot_williamsburg", X2 + 46, ry - 14, 28, 28, fill=GOLD, shape=MSO_SHAPE.OVAL)
b2_d2 = rect(s3, "slide03_expansion_dot_manhattan", X2 + 292, ry - 14, 28, 28, fill=BLACK, line=GOLD, lw=3, shape=MSO_SHAPE.OVAL)
b2_t1 = text(s3, "slide03_expansion_city_williamsburg", X2 + 20, ry + 28, 160, 40, "WILLIAMSBURG", size=15, bold=True, font=MONO, spc=100)
b2_t2 = text(s3, "slide03_expansion_city_manhattan", X2 + 200, ry + 28, 160, 40, "MANHATTAN", size=15, bold=True, font=MONO, spc=100, align=PP_ALIGN.RIGHT)
# beat 3 — new challenge
X3 = 960
b3_panel = rect(s3, "slide03_challenge_panel", X3, PY, 400, 380, fill=RED)
b3_lab = text(s3, "slide03_challenge_label", X3 + 32, PY + 32, 336, 20, "03  THE NEW CHALLENGE", size=14, color=CREAM, font=MONO, bold=True, spc=200)
b3_txt = text(s3, "slide03_challenge_copy", X3 + 32, PY + 76, 336, 170,
              "Create repeatable reasons to visit, try, and return.", size=38, bold=True, color=CREAM, line_spacing=1.0)
chips = []
for i, w_ in enumerate(["VISIT", "TRY", "RETURN"]):
    cxx = X3 + 32 + i * 112
    chips.append(rect(s3, f"slide03_challenge_chip_{w_.lower()}_box", cxx, PY + 300, 100, 44, fill=BLACK))
    chips.append(text(s3, f"slide03_challenge_chip_{w_.lower()}", cxx, PY + 300, 100, 44, w_, size=14, bold=True, font=MONO,
                      align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, spc=200, color=CREAM))
# connectors between beats
c12 = line(s3, "slide03_connector_1_2", 452, PY + 112, 508, PY + 112, color=GOLD, w=3, arrow=True)
c23 = line(s3, "slide03_connector_2_3", 892, PY + 112, 948, PY + 112, color=GOLD, w=3, arrow=True)

add_builds(s3, [
    [b1_bar, b1_img, b1_lab, b1_txt],
    [b2_bar, c12, b2_lab, b2_txt, b2_l1, b2_d1, b2_d2, b2_t1, b2_t2],
    [c23, b3_panel, b3_lab, b3_txt],
    chips,
])
notes(s3, """SPEAKER CUE
Before we get into the research, let's establish where Last Crumb is today and how the business is changing.
Last Crumb began with an online, scarcity-driven model. As the brand moves from Williamsburg toward broader Manhattan retail, the communications challenge changes: discovery now has to become repeatable store behavior.

BUILD (4 clicks): 1 existing state -> 2 Williamsburg to Manhattan -> 3 new challenge -> 4 visit / try / return.
CHAPTER TRACKER: chapters are introduction/business context, situation analysis, strategy, tactics, budget, measurement. Chapter 1 is active.
IMAGE: slide03_existing_state_image = brand/photos/cookie-gift-box.png (Last Crumb Cookie Gift Box, from the project brand kit), cropped. Replaceable.
Copy source: current deck slide 3 (The Shift / The Expansion / The Opportunity); campaign tactic names intentionally absent.""")

# ================================================================ SLIDE 4
s4 = prs.slides.add_slide(BLANK)
base(s4, "BACKGROUND  ·  THE ASK", 4)
title(s4, [[("The communications job is to turn\v", {}), ("awareness", {"color": RED}), (" into store behavior", {})]],
      "The brief connects three communications objectives to two measurable retail outcomes.")
OY = 300
objs = ["Build awareness", "Clarify premium value", "Differentiate in New York"]
obj_shapes = []
for i, o in enumerate(objs):
    x = 80 + i * 436
    box = rect(s4, f"slide04_objective_{i+1}_card", x, OY, 408, 92, fill=PANEL, line=LINEG, lw=0.75)
    bar = rect(s4, f"slide04_objective_{i+1}_bar", x, OY, 4, 92, fill=RED)
    num = text(s4, f"slide04_objective_{i+1}_number", x + 28, OY + 14, 60, 18, f"0{i+1}", size=14, color=GOLD, font=MONO, bold=True, spc=200)
    tx = text(s4, f"slide04_objective_{i+1}_text", x + 28, OY + 40, 360, 40, o, size=28, bold=True)
    obj_shapes.append([box, bar, num, tx])
# bridge
BY = 424
br_l = line(s4, "slide04_bridge_rule_left", 80, BY + 10, 380, BY + 10, color=GOLD, w=1.5)
br_t = text(s4, "slide04_bridge_label", 400, BY, 640, 20, "WHAT THE BUSINESS SHOULD SEE", size=14, color=GOLD, font=MONO, bold=True, spc=300, align=PP_ALIGN.CENTER)
br_r = line(s4, "slide04_bridge_rule_right", 1060, BY + 10, 1360, BY + 10, color=GOLD, w=1.5)
# outcomes
WY = 468
def outcome(idx, x, city, big, cap, tag):
    p_ = rect(s4, f"slide04_outcome_{tag}_panel", x, WY, 622, 200, fill=PANEL, line=LINEG, lw=0.75)
    t_ = rect(s4, f"slide04_outcome_{tag}_topbar", x, WY, 622, 5, fill=GOLD)
    c_ = text(s4, f"slide04_outcome_{tag}_city", x + 32, WY + 26, 400, 20, city, size=15, color=CREAM, font=MONO, bold=True, spc=300)
    b_ = text(s4, f"slide04_outcome_{tag}_number", x + 32, WY + 50, 560, 100, big, size=84, bold=True, color=GOLD, line_spacing=0.9)
    k_ = text(s4, f"slide04_outcome_{tag}_caption", x + 32, WY + 152, 560, 40, cap, size=20, color=CREAM)
    return [p_, t_, c_, b_, k_]
out_w = outcome(0, 80, "WILLIAMSBURG", "+15%", "foot traffic vs. 2026", "williamsburg")
out_m = outcome(1, 738, "MANHATTAN", "40 → 120", "average daily shoppers per store, Q1 to Q4 2027", "manhattan")
close = text(s4, "slide04_closing_statement", 80, 700, 1280, 34,
             [[("Awareness only matters when it changes ", {"font": SERIF, "italic": True, "color": CREAM}),
               ("behavior in the stores.", {"font": SERIF, "italic": True, "color": RED})]], size=26, align=PP_ALIGN.CENTER)
add_builds(s4, [obj_shapes[0], obj_shapes[1], obj_shapes[2], [br_l, br_t, br_r] + out_w, out_m, [close]])
notes(s4, """SPEAKER CUE
The brief is not asking us to generate attention for its own sake. It is asking communications to build awareness, make the premium value clear, and differentiate Last Crumb in New York, so that behavior changes in the stores.

BUILD (6 clicks): objective 1, objective 2, objective 3 -> bridge + Williamsburg outcome -> Manhattan outcome -> closing statement.
NUMBERS (copied from current deck slide 4 / approved brief): Williamsburg +15% foot traffic vs. 2026; Manhattan 40 -> 120 average daily shoppers per store, Q1 to Q4 2027.
Objectives are the three levers named in the deck's Ask (greater brand awareness, a compelling value proposition, differentiated brand positioning), shortened. The numerical targets are visually separated as business outcomes.
No images used.""")

# ================================================================ SLIDE 5
s5 = prs.slides.add_slide(BLANK)
base(s5, "METHODOLOGY  ·  SHARED FOUNDATION, THEN EXTENSION", 5)
title(s5, [[("We built from shared evidence,\vthen went ", {}), ("closer to the market", {"color": RED})]],
      "The research moved from broad audience patterns to direct product and retail observation.")
L1Y = 290; L2Y = 520
l1_panel = rect(s5, "slide05_foundation_panel", 80, L1Y, 1280, 170, fill=PANEL, line=LINEG, lw=0.75)
l1_bar = rect(s5, "slide05_foundation_bar", 80, L1Y, 1280, 5, fill=LINEG)
l1_lab = text(s5, "slide05_foundation_label", 112, L1Y + 24, 700, 20, "SHARED RESEARCH FOUNDATION", size=15, color=DIM, font=MONO, bold=True, spc=300)
f_items = [("400", "online survey respondents"), ("5", "Zoom focus group participants, September 17"), ("Quant + Qual", "audience analysis")]
l1_items = []
for i, (big, cap) in enumerate(f_items):
    x = 112 + i * 410
    l1_items.append(text(s5, f"slide05_foundation_item_{i+1}", x, L1Y + 58, 380, 100,
                         [[(big, {"size": 46, "bold": True, "color": CREAM})], [(cap, {"size": 18, "color": DIM})]], line_spacing=1.0))
conn = line(s5, "slide05_connector_line", 130, L1Y + 170, 130, L2Y, color=GOLD, w=3, arrow=True)
conn_t = text(s5, "slide05_connector_label", 150, L1Y + 182, 400, 20, "WENT CLOSER", size=13, color=GOLD, font=MONO, bold=True, spc=300)
l2_panel = rect(s5, "slide05_extension_panel", 80, L2Y, 1280, 220, fill=PANEL, line=GOLD, lw=1.25)
l2_bar = rect(s5, "slide05_extension_bar", 80, L2Y, 6, 220, fill=RED)
l2_top = rect(s5, "slide05_extension_topbar", 86, L2Y, 1274, 5, fill=GOLD)
l2_lab = text(s5, "slide05_extension_label", 112, L2Y + 24, 700, 20, "GILDED APPLE EXTENSION", size=15, color=GOLD, font=MONO, bold=True, spc=300)
e_items = [("Desk and category research", "Reading the category"),
           ("In-depth interviews", "Dessert enthusiasts, employees, and people outside Last Crumb's Williamsburg store"),
           ("Competitor store ethnography", "Direct observation in New York stores")]
l2_items = []
for i, (hd, cap) in enumerate(e_items):
    x = 112 + i * 410
    l2_items.append(text(s5, f"slide05_extension_item_{i+1}", x, L2Y + 66, 380, 140,
                         [[(hd, {"size": 30, "bold": True, "color": CREAM})], [(cap, {"size": 18, "color": DIM})]], line_spacing=1.0))
add_builds(s5, [[l1_panel, l1_bar, l1_lab] + l1_items, [l2_panel, l2_bar, l2_top, l2_lab] + l2_items, [conn, conn_t]])
notes(s5, """SPEAKER CUE
We built from the shared research foundation, then went closer to the market. In addition to the survey, focus group, and audience analysis, we extended the work through interviews, direct observation, and category research.

BUILD (3 clicks): shared foundation -> Gilded Apple extension -> connector "went closer".
FRAMING: additive. Do not say the team "took matters into its own hands."
FACTS (current deck slide 5): online survey 400 respondents; Zoom focus group 5 target-audience participants, September 17; quantitative and qualitative audience analysis; desk and category research; in-depth interviews with dessert enthusiasts, employees, and people outside the Williamsburg store. Competitor store ethnography is the third extension item because slide 6 of the current deck presents it as part of the same research.
The short captions under extension items 1 and 3 ("Reading the category", "Direct observation in New York stores") are connective wording, not new facts; edit or delete freely.
No images used.""")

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
