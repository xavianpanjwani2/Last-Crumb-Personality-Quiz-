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
bg = s3.background.fill; bg.solid(); bg.fore_color.rgb = rgb(BLACK)
hero = pic(s3, "slide03_storefront_hero", "assets/slide03_storefront_hero.jpg", 762, 0, 678, 810)
text(s3, "footer_slide_number", 46, 770, 100, 20, "03", size=14, color="8A8478", font=MONO, spc=200)
LX = 88
def lab3(name, y, t): return text(s3, name, LX, y, 600, 28, t, size=20, color=CREAM, spc=300)
def conn3(name, y0, y1):
    return [line(s3, name + "_line", LX + 4, y0, LX + 4, y1, color=RED, w=2.5),
            rect(s3, name + "_dot", LX - 2, y1 - 6, 12, 12, fill=RED, shape=MSO_SHAPE.OVAL)]
t3 = text(s3, "slide03_title", LX, 58, 665, 80, "Last Crumb in New York", size=54, color=CREAM, spc=10)
b1l = lab3("slide03_existing_state_label", 180, "WHERE IT STARTED")
b1c = text(s3, "slide03_existing_state_copy", LX, 214, 665, 56, "Limited online drops.", size=40, color=CREAM, spc=10)
c1 = conn3("slide03_connector_1", 284, 322)
b2l = lab3("slide03_shift_label", 346, "THE SHIFT")
b2c = text(s3, "slide03_shift_copy", LX, 382, 665, 130, "From online drops to\vphysical retail.", size=56, color=CREAM, line_spacing=1.0, spc=10)
b2s = text(s3, "slide03_shift_sub", LX, 524, 665, 44, "Starting in Williamsburg.", size=32, color=CREAM, spc=10)
c2 = conn3("slide03_connector_2", 580, 618)
b3l = lab3("slide03_opportunity_label", 642, "THE OPPORTUNITY")
b3c = text(s3, "slide03_opportunity_copy", LX, 678, 668, 56,
           [[("Make the ", {}), ("$8", {"color": RED}), (" cookie worth the trip.", {})]], size=38, color=CREAM, spc=10)
add_builds(s3, [[t3], [b1l, b1c], c1 + [b2l, b2c, b2s], c2 + [b3l, b3c]])
notes(s3, """SPEAKER CUE
Before we get into the research, let's establish where Last Crumb is today and how the business is changing.
Last Crumb began with an online, scarcity-driven model of limited drops. The shift is from online drops to physical retail, starting in Williamsburg. As the brand moves toward broader Manhattan retail, discovery has to become repeatable store behavior. The opportunity is to make the $8 cookie worth the trip.

BUILD (4 clicks): title -> where it started (existing state shown first) -> the shift -> the opportunity, with red connector lines between beats.
TYPE: Neue Montreal (brand kit) at its true Medium weight, wide-tracked caps for labels; layout follows the team's text mock.
IMAGE: slide03_storefront_hero = AI-generated photoreal scene (ElevenLabs gpt-image-2.5-sunburst) of a customer at a black-tile counter served by the X-eyed mascot, cropped to portrait. It is illustrative, not a real store. The model invented the small menu and door-glass copy; the menu prices were painted out so they do not contradict the $8 cookie. The mascot head is the REAL helmet, cut out of the team photo and composited over the AI head (the AI mascot was not accurate). Full frame original: assets/src-slide03-scene-elevenlabs-full.png; with real helmet: assets/src-slide03-scene-with-real-helmet.png. Replace with a real store photo when available.""")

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
# --- storefront scene: ElevenLabs gpt-image-2.5-sunburst flat illustration on black
V = [pic(s5, "slide05_storefront_scene", "assets/slide05_storefront_scene.png", 980, 546, 380, 190)]
add_builds(s5, [[t5, f5_head] + f5_items, [bar5, g_lab, g_head], [e1, e2, e2c] + V])
notes(s5, """SPEAKER CUE
We built from the shared research foundation, then went closer to the market. In addition to the survey, focus group, and audience analysis, we extended the work through interviews, direct observation, and category research.

BUILD (3 clicks): methodology + research across teams -> Gilded Apple research headline -> desk/category research, interviews and the storefront visual.
FRAMING: additive. Do not say the team "took matters into its own hands."
FACTS (current deck slide 5): online survey 400 respondents; Zoom focus group 5 participants; quantitative and qualitative audience analysis; desk and category research; in-depth interviews with dessert enthusiasts, employees, and people outside the Williamsburg store. Nothing invented.
VISUAL: slide05_storefront_scene = flat illustration of a matte-black Last Crumb storefront with two people talking out front, generated with ElevenLabs (gpt-image-2.5-sunburst) with NO text; the real wordmark (brand/site/images/nav-logo.png, strike-through intact) and the real circle face mark (mark-face.svg) were composited on top so the branding is exact. Base art: assets/src-slide05-scene-elevenlabs-full.png.
Layout reference: ChatGPT mock supplied by the team.""")

# ================================================================ SLIDE 6
s6 = prs.slides.add_slide(BLANK)
bg = s6.background.fill; bg.solid(); bg.fore_color.rgb = rgb(BLACK)
text(s6, "footer_slide_number", 1300, 782, 60, 16, "06", size=10, color="8A8478", font=MONO, align=PP_ALIGN.RIGHT, spc=200)
t6 = text(s6, "slide06_title", 62, 34, 1330, 100, "We studied the tasting and the store visit.", size=74, bold=True, color=CREAM)
p1_img = pic(s6, "slide06_tasting_image", "assets/slide06_tasting.jpg", 72, 154, 548, 408)
p1_h = text(s6, "slide06_tasting_heading", 72, 578, 548, 44, "Guided dessert tasting", size=36, bold=True, color=CREAM)
p1_c = text(s6, "slide06_tasting_caption", 72, 626, 548, 36, "50+ attendees across two sessions", size=27, color=CREAM)
r_top = pic(s6, "slide06_store_levain", "assets/slide06_store_levain.jpg", 646, 154, 721, 218)
r_bl = pic(s6, "slide06_store_insomnia", "assets/slide06_store_insomnia.jpg", 646, 380, 380, 182)
r_br = pic(s6, "slide06_store_crumbl", "assets/slide06_store_crumbl.jpg", 1034, 380, 333, 182)
p2_h = text(s6, "slide06_stores_heading", 646, 578, 721, 44, "Competitor store visits", size=36, bold=True, color=CREAM)
p2_c = text(s6, "slide06_stores_caption", 646, 626, 721, 36, "17 stores across 7 brands", size=27, color=CREAM)
cl_band = rect(s6, "slide06_closing_band", 62, 696, 1316, 78, fill=CREAM)
cl_txt = text(s6, "slide06_closing_statement", 62, 696, 1316, 78,
              [[("Curiosity gets ", {"color": BLACK}), ("attention.", {"color": RED}), (" An experience gets people to visit.", {"color": BLACK})]],
              size=40, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
add_builds(s6, [[t6, p1_img, p1_h, p1_c], [r_top, r_bl, r_br, p2_h, p2_c], [cl_band, cl_txt]])
notes(s6, """SPEAKER CUE
We did not stop at asking what consumers might do. We put the product in front of people, observed their reactions, and studied how competing retail environments create a reason to enter. That distinction becomes important as we move into the situation analysis.

BUILD (3 clicks): title + guided tasting photo and caption -> competitor store photos and caption -> closing statement.
FACTS (current deck slide 6): 50+ attendees across two sessions (Fabrik DUMBO, November 3); 17 stores across 7 brands around New York City. Nothing invented.
IMAGES (all supplied by the team, none sourced externally): slide06_tasting_image = the Last Crumb guided tasting event photo; slide06_store_levain, slide06_store_insomnia, slide06_store_crumbl = competitor store photos (Levain Bakery, Insomnia Cookies, Crumbl). Originals in assets/src-slide06-*; crops in assets/slide06_*.jpg.
Layout reference: team screenshot of the intended slide. The closing line follows the screenshot wording.""")

# ================================================================ SLIDE 7 (section divider)
HEAD = "Anton"
s7 = prs.slides.add_slide(BLANK)
bg = s7.background.fill; bg.solid(); bg.fore_color.rgb = rgb("070707")
# bottom-right folder / journal peeking in (native shapes)
fold = rect(s7, "slide07_folder_cover", 1040, 560, 560, 420, fill="1A1A1A", line="2A2A2A", lw=1.5, shape=MSO_SHAPE.ROUNDED_RECTANGLE)
fold.rotation = -9; fold.adjustments[0] = 0.04
fold_in = rect(s7, "slide07_folder_panel", 1075, 595, 490, 350, fill="121212", line="262626", lw=1.0, shape=MSO_SHAPE.ROUNDED_RECTANGLE)
fold_in.rotation = -9; fold_in.adjustments[0] = 0.03
string1 = line(s7, "slide07_string_a", 1215, 640, 1285, 722, color=RED, w=3.5)
string2 = line(s7, "slide07_string_b", 1285, 722, 1362, 700, color=RED, w=3.5)
grom = rect(s7, "slide07_grommet", 1196, 622, 36, 36, fill=GOLD, line="6E5524", lw=2.0, shape=MSO_SHAPE.OVAL)
grom_h = rect(s7, "slide07_grommet_hole", 1206, 632, 16, 16, fill="070707", shape=MSO_SHAPE.OVAL)
# top-left tag: MAXXED OUT / INDULGENCE with the red XX overlapping
tag1 = text(s7, "slide07_tag_line1", 80, 62, 420, 44, [[("MA", {}), ("XX", {"color": RED}), ("ED OUT", {})]], size=38, font=HEAD, color=CREAM, spc=20)
tag2 = text(s7, "slide07_tag_line2", 80, 104, 420, 44, "INDULGENCE", size=38, font=HEAD, color=CREAM, spc=20)
ttl1 = text(s7, "slide07_title_line1", 146, 236, 1200, 190, "WHY IT WORKS.", size=170, font=HEAD, color=CREAM, line_spacing=0.95)
ttl2 = text(s7, "slide07_title_line2", 146, 416, 1200, 190, [[("WHAT IT ", {}), ("DRIVES.", {"color": RED})]], size=170, font=HEAD, color=CREAM, line_spacing=0.95)
add_builds(s7, [[tag1, tag2], [ttl1], [ttl2, fold, fold_in, string1, string2, grom, grom_h]])
notes(s7, """SPEAKER CUE
Section divider. Hand off from the research slides into the results: why the work performs and what it drives.

BUILD (3 clicks): MAXXED OUT / INDULGENCE tag -> "WHY IT WORKS." -> "WHAT IT DRIVES." with the folder.
IMAGES: no photography. Folder with red string and brass grommet is drawn from native PowerPoint shapes (editable); layout reference = team divider mock.
FONT: headings use Anton (free Google font, heavy condensed caps like the reference) - install it on the presenting machine or PowerPoint will substitute. Not a brand font file; brand wordmark is not available as a typeface.""")

prs.save("out/LastCrumb_Capstone_Slides_3-6.pptx")
print("saved")
