"""Generates the launch splash icons of the Android app from the brand mark and Roboto Bold.

    python scripts/gen-splash.py

writes
    android/app/src/main/res/drawable-v31/splash_mark.xml  (Android 12+: the animated wordmark)
    android/app/src/main/res/drawable/splash_mark.xml      (Android 8 to 11: its last frame, still)
and prints the timeline, the sizes and how far every frame stays inside the icon's safe circle.

The story of the mark (the sack falls, leans on the staff and becomes the lowercase "b") comes
from the mark's SMIL keyframes (src/lib/brand.ts, the site's BrandMark.astro): the same paths,
the same keyTimes and keySplines, played in STORY_MS. Then the "b" shrinks and moves left into
its place as the first letter of "belun Tools" while "elun Tools" slides in from the right and
fades in.

The letters "elun Tools" are glyph outlines of Roboto Bold, set with its advance widths and its
GPOS kerning and turned into vector path data here.

Roboto: Copyright 2011 Google Inc. All Rights Reserved. Licensed under the Apache License,
Version 2.0 (https://www.apache.org/licenses/LICENSE-2.0). The font file is read from the
Android SDK (platforms/android-29/data/fonts/Roboto-Bold.ttf, or the path in ROBOTO_BOLD); the
app ships only the outlines of these nine letters, as path data in the drawables.

Needs fontTools (pip install fonttools). Android XML comments must never contain two hyphens in
a row, so nothing written into a comment below may have them.
"""

from __future__ import annotations

import math
import re
import os
import sys
from pathlib import Path

from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"
FONT = os.environ.get("ROBOTO_BOLD", r"D:\Android\Sdk\platforms\android-29\data\fonts\Roboto-Bold.ttf")

# ---------------------------------------------------------------------------------------------
# Canvas: the Android 12 splash icon without a background is 288 dp, and only a circle of 192 dp
# in its middle is sure to show.
CANVAS = 288.0
CX = CY = CANVAS / 2
SAFE_R = 96.0
# The finished wordmark's farthest ink from the middle, in dp, at most: a margin of 8 dp to the
# circle (the frames of the slide may make it smaller, see VISIBLE_R).
TARGET_R = 88.0

# The mark's 512 grid, scaled by 0.34 around the middle of the canvas during the story (as the
# icon was before the wordmark).
STORY_SCALE = 0.34
STORY_T = CX - STORY_SCALE * 256  # 56.96

# ---------------------------------------------------------------------------------------------
# Timeline (ms). The story is the mark's 1.3 s SMIL timeline played in STORY_MS.
STORY_MS = 700
# the "b" shrinks and moves left into the wordmark: it starts gently and is mostly there by the
# time the words show, so the two never overlap (the script checks it)
B_MOVE = (580, 280)
B_EASE = (0.2, 0.0, 0.0, 1.0)
# "elun Tools" slides in from the right (translateX) and fades in (fillAlpha)
WORD_SLIDE = (680, 270)
WORD_EASE = (0.0, 0.0, 0.2, 1.0)
WORD_FADE = (680, 250)
WORD_FADE_EASE = (0.5, 0.0, 0.7, 1.0)
# where the words start, to the right of their place (dp)
WORD_FROM = 20.0
# While the words slide in, every frame where they show (fillAlpha at least VISIBLE_ALPHA) keeps
# their ink within VISIBLE_R of the middle, as the "b" does on every frame.
VISIBLE_ALPHA = 0.05
VISIBLE_R = 93.0
TOTAL_MS = max(B_MOVE[0] + B_MOVE[1], WORD_SLIDE[0] + WORD_SLIDE[1], WORD_FADE[0] + WORD_FADE[1])

# ---------------------------------------------------------------------------------------------
# The mark (src/lib/brand.ts): shapes on the 512 grid and the SMIL keyframes.
STAFF_0 = "M117 91C118 76 132 65 147 66C147 66 147 66 147 66C162 67 174 81 172 96C165 182 165 318 172 398C173 413 161 427 146 428C146 428 146 428 146 428C131 429 117 418 116 402C109 322 109 178 117 91Z"
STAFF_1 = "M118 116C118 101 131 88 146 88C146 88 146 88 146 88C161 88 174 101 174 116C174 200 174 312 174 396C174 411 161 424 146 424C146 424 146 424 146 424C131 424 118 411 118 396C118 312 118 200 118 116Z"
KNOT_0 = "M207 120L203 89L166 121L166 150L174 155Z"
KNOT_1 = "M148 116L148 116L146 120L146 128L148 130Z"
SACK_0 = "M-82 -216C-58 -190 -32 -192 2 -192C58 -192 98 -146 98 -92C98 -36 62 0 14 0C4 0 -6 0 -16 0C-66 0 -98 -30 -98 -76C-98 -116 -94 -156 -116 -182C-105 -193 -93 -205 -82 -216ZM0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96C0 -96 0 -96 0 -96Z"
SACK_1 = "M-97 -174C-79 -191 -55 -200 -30 -200C37 -200 85 -135 66 -71C54 -32 19 -4 -21 0C-30 0 -38 0 -47 -1C-80 -7 -109 -29 -122 -61C-134 -88 -133 -119 -119 -145C-114 -156 -106 -166 -97 -174ZM-30 -100C-30 -100 -30 -100 -30 -100C-30 -100 -30 -100 -30 -100C-30 -100 -30 -100 -30 -100C-30 -100 -30 -100 -30 -100Z"
SACK_2 = "M-97 -174C-79 -191 -55 -200 -30 -200C37 -200 85 -135 66 -71C54 -32 19 -4 -21 0C-30 0 -38 0 -47 -1C-80 -7 -109 -29 -122 -61C-134 -88 -133 -119 -119 -145C-114 -156 -106 -166 -97 -174ZM-30 -148C-3 -148 18 -127 18 -100C18 -73 -3 -52 -30 -52C-57 -52 -78 -73 -78 -100C-78 -127 -57 -148 -30 -148Z"
# the sack's origin: the middle of its bottom edge, where it lands
FALL_X, FALL_Y0, FALL_Y1 = 300, 348, 424

# The finished "b" on the grid: staff x 118 to 174, y 88 to 424; bowl a ring around (270, 324),
# radius 100 (hole 48). Its right edge, its top and its baseline:
B_LEFT, B_RIGHT, B_TOP, B_BASE = 118.0, 370.0, 88.0, 424.0
# the mark in the finished wordmark, relative to the letters (1.0 = staff as tall as "l")
MARK_BOOST = 1.69
STAFF_W = 56.0

# (target, property, from, to, SMIL keyTime of the start, keyTime of the end, keySpline)
SMIL = [
    ("staff", "pathData", STAFF_0, STAFF_1, 0.269, 1.0, (0.45, 0, 0.25, 1)),
    ("knot", "pathData", KNOT_0, KNOT_1, 0.077, 0.269, (0.5, 0, 0.4, 1)),
    ("fall", "translateY", FALL_Y0, FALL_Y1, 0.154, 0.462, (0.5, 0, 1, 0.75)),
    ("lean", "rotation", 0, -8, 0.369, 0.631, (0.4, 0, 0.3, 1)),
    ("lean", "rotation", -8, 0, 0.631, 0.769, (0.4, 0, 0.4, 1)),
    ("squash", "scaleX", 1, 1.06, 0.462, 0.523, (0, 0, 0.3, 1)),
    ("squash", "scaleY", 1, 0.9, 0.462, 0.523, (0, 0, 0.3, 1)),
    ("squash", "scaleX", 1.06, 1, 0.523, 0.662, (0.4, 0, 0.6, 1)),
    ("squash", "scaleY", 0.9, 1, 0.523, 0.662, (0.4, 0, 0.6, 1)),
    ("sack", "pathData", SACK_0, SACK_1, 0.269, 0.808, (0.45, 0, 0.7, 0.75)),
    ("sack", "pathData", SACK_1, SACK_2, 0.808, 1.0, (0.3, 0.4, 0.25, 1)),
]

WORD = "elun Tools"


# ---------------------------------------------------------------------------------------------
# Small helpers


def num(v: float) -> str:
    """A number for path data and attributes: at most 2 decimals, no trailing zeros."""
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def bezier_ease(p1x: float, p1y: float, p2x: float, p2y: float, x: float) -> float:
    """CSS cubic-bezier / Android pathInterpolator: y for x."""
    if x <= 0:
        return 0.0
    if x >= 1:
        return 1.0

    def bx(s: float) -> float:
        return 3 * (1 - s) ** 2 * s * p1x + 3 * (1 - s) * s * s * p2x + s**3

    def by(s: float) -> float:
        return 3 * (1 - s) ** 2 * s * p1y + 3 * (1 - s) * s * s * p2y + s**3

    lo, hi = 0.0, 1.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if bx(mid) < x:
            lo = mid
        else:
            hi = mid
    return by((lo + hi) / 2)


def parse_path(d: str) -> list[tuple[str, list[float]]]:
    """Absolute M, L, Q, C, Z path data into commands with their numbers."""
    out: list[tuple[str, list[float]]] = []
    tok = ""
    cmd = ""
    nums: list[float] = []
    for ch in d + " ":
        if ch.isalpha():
            if tok:
                nums.append(float(tok))
                tok = ""
            if cmd:
                out.append((cmd, nums))
            cmd, nums = ch, []
        elif ch in " ,":
            if tok:
                nums.append(float(tok))
                tok = ""
        elif ch == "-" and tok and tok[-1] != "e":
            nums.append(float(tok))
            tok = ch
        else:
            tok += ch
    if cmd:
        out.append((cmd, nums))
    return out


def lerp_path(a: str, b: str, f: float) -> list[tuple[str, list[float]]]:
    """The morph Android plays between two paths of the same commands: every number linearly."""
    pa, pb = parse_path(a), parse_path(b)
    assert [c for c, _ in pa] == [c for c, _ in pb], "paths cannot morph"
    return [(c, [x + (y - x) * f for x, y in zip(na, nb)]) for (c, na), (_, nb) in zip(pa, pb)]


def sample_points(cmds: list[tuple[str, list[float]]], steps: int = 12) -> list[tuple[float, float]]:
    """Points along the outline (curves sampled), to measure the real ink."""
    pts: list[tuple[float, float]] = []
    cur = (0.0, 0.0)
    start = cur
    for c, n in cmds:
        if c == "M":
            cur = start = (n[0], n[1])
            pts.append(cur)
        elif c == "L":
            cur = (n[0], n[1])
            pts.append(cur)
        elif c == "Q":
            p0, p1, p2 = cur, (n[0], n[1]), (n[2], n[3])
            for i in range(1, steps + 1):
                s = i / steps
                pts.append(
                    (
                        (1 - s) ** 2 * p0[0] + 2 * (1 - s) * s * p1[0] + s * s * p2[0],
                        (1 - s) ** 2 * p0[1] + 2 * (1 - s) * s * p1[1] + s * s * p2[1],
                    )
                )
            cur = p2
        elif c == "C":
            p0, p1, p2, p3 = cur, (n[0], n[1]), (n[2], n[3]), (n[4], n[5])
            for i in range(1, steps + 1):
                s = i / steps
                a, b, cc, dd = (1 - s) ** 3, 3 * (1 - s) ** 2 * s, 3 * (1 - s) * s * s, s**3
                pts.append(
                    (
                        a * p0[0] + b * p1[0] + cc * p2[0] + dd * p3[0],
                        a * p0[1] + b * p1[1] + cc * p2[1] + dd * p3[1],
                    )
                )
            cur = p3
        elif c == "Z":
            cur = start
    return pts


# ---------------------------------------------------------------------------------------------
# Roboto Bold: the words as path data


def gpos_kern(font: TTFont, left: str, right: str) -> int:
    """The pair adjustment (x advance of the first glyph) of the font's GPOS "kern" feature."""
    gpos = font["GPOS"].table
    lookups: list[int] = []
    for fr in gpos.FeatureList.FeatureRecord:
        if fr.FeatureTag == "kern":
            lookups.extend(i for i in fr.Feature.LookupListIndex if i not in lookups)
    total = 0
    for li in sorted(lookups):
        lookup = gpos.LookupList.Lookup[li]
        for st in lookup.SubTable:
            if lookup.LookupType == 9:
                st = st.ExtSubTable
            if getattr(st, "LookupType", 2) != 2 and lookup.LookupType != 9:
                continue
            cov = st.Coverage.glyphs
            if left not in cov:
                continue
            if st.Format == 1:
                found = None
                for rec in st.PairSet[cov.index(left)].PairValueRecord:
                    if rec.SecondGlyph == right:
                        found = rec
                        break
                if found is None:
                    continue
                v = found.Value1
                total += getattr(v, "XAdvance", 0) or 0 if v is not None else 0
                break
            if st.Format == 2:
                c1 = st.ClassDef1.classDefs.get(left, 0)
                c2 = st.ClassDef2.classDefs.get(right, 0)
                v = st.Class1Record[c1].Class2Record[c2].Value1
                total += (getattr(v, "XAdvance", 0) or 0) if v is not None else 0
                break
    return total


class PathDataPen(BasePen):
    """Glyph outlines into Android path data, mapped from font units into the canvas."""

    def __init__(self, glyphset, k: float, ox: float, base: float):
        super().__init__(glyphset)
        self.k, self.ox, self.base = k, ox, base
        self.parts: list[str] = []

    def _p(self, pt) -> str:
        return f"{num(self.ox + self.k * pt[0])} {num(self.base - self.k * pt[1])}"

    def _moveTo(self, pt):
        self.parts.append("M" + self._p(pt))

    def _lineTo(self, pt):
        self.parts.append("L" + self._p(pt))

    def _qCurveToOne(self, p1, p2):
        self.parts.append("Q" + self._p(p1) + " " + self._p(p2))

    def _curveToOne(self, p1, p2, p3):
        self.parts.append("C" + self._p(p1) + " " + self._p(p2) + " " + self._p(p3))

    def _closePath(self):
        self.parts.append("Z")

    def _endPath(self):
        pass


def layout_word(font: TTFont, k: float, ox: float, base: float) -> tuple[str, float]:
    """`WORD` set after a "b": path data with the pen of "b" at `ox` (canvas dp), baseline `base`,
    `k` dp per font unit, and the right edge of the last glyph's ink."""
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()
    hmtx = font["hmtx"]
    names = [cmap[ord("b")]] + [cmap[ord(c)] for c in WORD]
    pen_x = ox
    parts: list[str] = []
    right = ox
    for i, g in enumerate(names):
        if i > 0:
            pen = PathDataPen(gs, k, pen_x, base)
            gs[g].draw(pen)
            parts.extend(pen.parts)
            bp = BoundsPen(gs)
            gs[g].draw(bp)
            if bp.bounds:
                right = pen_x + k * bp.bounds[2]
        if i + 1 < len(names):
            pen_x += k * (hmtx[g][0] + gpos_kern(font, g, names[i + 1]))
    return "".join(parts), right


# ---------------------------------------------------------------------------------------------
# The animation, as data: one list of animators per target, and the static values


def ms(kt: float) -> int:
    return round(kt * STORY_MS)


def build_animators(b_scale: float, b_tx: float, b_ty: float) -> dict[str, list[dict]]:
    anims: dict[str, list[dict]] = {}

    def add(target, prop, vtype, frm, to, start, dur, ease):
        anims.setdefault(target, []).append(
            dict(prop=prop, vtype=vtype, frm=frm, to=to, start=start, dur=dur, ease=ease)
        )

    for target, prop, frm, to, k0, k1, ease in SMIL:
        vtype = "pathType" if prop == "pathData" else "floatType"
        add(target, prop, vtype, frm, to, ms(k0), ms(k1) - ms(k0), ease)
    s0, d = B_MOVE
    add("b", "scaleX", "floatType", 1.0, b_scale, s0, d, B_EASE)
    add("b", "scaleY", "floatType", 1.0, b_scale, s0, d, B_EASE)
    add("b", "translateX", "floatType", 0.0, b_tx, s0, d, B_EASE)
    if abs(b_ty) > 0.005:
        add("b", "translateY", "floatType", 0.0, b_ty, s0, d, B_EASE)
    add("word", "translateX", "floatType", WORD_FROM, 0.0, WORD_SLIDE[0], WORD_SLIDE[1], WORD_EASE)
    add("letters", "fillAlpha", "floatType", 0.0, 1.0, WORD_FADE[0], WORD_FADE[1], WORD_FADE_EASE)
    return anims


STATIC = {
    ("staff", "pathData"): STAFF_0,
    ("knot", "pathData"): KNOT_0,
    ("fall", "translateY"): FALL_Y0,
    ("lean", "rotation"): 0.0,
    ("squash", "scaleX"): 1.0,
    ("squash", "scaleY"): 1.0,
    ("sack", "pathData"): SACK_0,
    ("b", "scaleX"): 1.0,
    ("b", "scaleY"): 1.0,
    ("b", "translateX"): 0.0,
    ("b", "translateY"): 0.0,
    ("word", "translateX"): WORD_FROM,
    ("letters", "fillAlpha"): 0.0,
}


def value_at(anims, target: str, prop: str, t: float):
    """What the drawable shows at time t: the static value until the first animator of the
    property starts, then the last one that has started (held at its end)."""
    cur = STATIC[(target, prop)]
    frac = None
    for a in anims.get(target, []):
        if a["prop"] != prop or a["start"] > t:
            continue
        f = (t - a["start"]) / a["dur"] if a["dur"] else 1.0
        f = bezier_ease(*a["ease"], min(1.0, max(0.0, f)))
        if prop == "pathData":
            cur, frac = (a["frm"], a["to"]), f
        else:
            cur = a["frm"] + (a["to"] - a["frm"]) * f
    if prop == "pathData":
        if frac is None:
            return parse_path(cur)
        return lerp_path(cur[0], cur[1], frac)
    return cur


def mark_points_at(anims, t: float) -> list[tuple[float, float]]:
    """The ink of the "b" (staff, knot, sack) at time t, in canvas dp."""
    s = value_at(anims, "b", "scaleX", t)
    tx = value_at(anims, "b", "translateX", t)
    ty = value_at(anims, "b", "translateY", t)

    def to_canvas(x: float, y: float) -> tuple[float, float]:
        cx = STORY_T + STORY_SCALE * x
        cy = STORY_T + STORY_SCALE * y
        return CX + tx + s * (cx - CX), CY + ty + s * (cy - CY)

    pts = [to_canvas(*p) for p in sample_points(value_at(anims, "staff", "pathData", t))]
    # the knot's stroke (10 grid units, round joins) reaches 5 units past its outline
    knot = sample_points(value_at(anims, "knot", "pathData", t))
    for x, y in knot:
        for a in range(0, 360, 45):
            pts.append(to_canvas(x + 5 * math.cos(math.radians(a)), y + 5 * math.sin(math.radians(a))))
    fy = value_at(anims, "fall", "translateY", t)
    rot = math.radians(value_at(anims, "lean", "rotation", t))
    sx = value_at(anims, "squash", "scaleX", t)
    sy = value_at(anims, "squash", "scaleY", t)
    for x, y in sample_points(value_at(anims, "sack", "pathData", t)):
        x, y = x * sx, y * sy
        x, y = x * math.cos(rot) - y * math.sin(rot), x * math.sin(rot) + y * math.cos(rot)
        pts.append(to_canvas(x + FALL_X, y + fy))
    return pts


# ---------------------------------------------------------------------------------------------
# XML


def interp_xml(ease, indent: str) -> str:
    x1, y1, x2, y2 = ease
    return (
        f'{indent}<aapt:attr name="android:interpolator">\n'
        f"{indent}    <pathInterpolator\n"
        f'{indent}        android:controlX1="{num(x1)}"\n'
        f'{indent}        android:controlY1="{num(y1)}"\n'
        f'{indent}        android:controlX2="{num(x2)}"\n'
        f'{indent}        android:controlY2="{num(y2)}" />\n'
        f"{indent}</aapt:attr>\n"
    )


def value_xml(v) -> str:
    return v if isinstance(v, str) else num(v)


def target_xml(name: str, items: list[dict]) -> str:
    out = [f'    <target android:name="{name}">\n', '        <aapt:attr name="android:animation">\n', "            <set>\n"]
    for a in items:
        out.append("                <objectAnimator\n")
        out.append(f'                    android:propertyName="{a["prop"]}"\n')
        out.append(f'                    android:valueType="{a["vtype"]}"\n')
        out.append(f'                    android:valueFrom="{value_xml(a["frm"])}"\n')
        out.append(f'                    android:valueTo="{value_xml(a["to"])}"\n')
        if a["start"]:
            out.append(f'                    android:startOffset="{a["start"]}"\n')
        out.append(f'                    android:duration="{a["dur"]}">\n')
        out.append(interp_xml(a["ease"], "                    "))
        out.append("                </objectAnimator>\n")
    out.append("            </set>\n        </aapt:attr>\n    </target>\n")
    return "".join(out)


def check_comment(text: str) -> str:
    """An XML comment; Android's resource parser rejects two hyphens in a row inside one."""
    inner = text.strip()
    assert inner.startswith("<!--") and inner.endswith("-->")
    assert "--" not in inner[4:-3], "two hyphens in an XML comment"
    return text


def main() -> None:
    font = TTFont(FONT)
    upm = font["head"].unitsPerEm
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()

    def bounds(ch: str):
        bp = BoundsPen(gs)
        gs[cmap[ord(ch)]].draw(bp)
        return bp.bounds

    # the font's lowercase ascender: the top of "l" (and of "b")
    asc = bounds("l")[3]
    xh = bounds("x")[3]
    l_stem = bounds("l")[2] - bounds("l")[0]
    # grid units per font unit: Roboto's ascender as tall as the staff
    g = (B_BASE - B_TOP) / asc

    # On the grid first (scale 1 dp per grid unit, origin 0): the pen of "b" so that its ink
    # (Roboto's own "b", left side bearing included) would start where the staff starts, then the
    # "b" of the mark replaces Roboto's: the pen of "e" follows from the mark's right edge plus
    # Roboto's right side bearing of "b" and the kerning of "b" and "e".
    b_bounds = bounds("b")
    b_rsb = font["hmtx"][cmap[ord("b")]][0] - b_bounds[2]
    kern_be = gpos_kern(font, cmap[ord("b")], cmap[ord("e")])
    gap_grid = (b_rsb + kern_be + font["hmtx"][cmap[ord("e")]][1]) * g
    pen_b_grid = B_RIGHT + b_rsb * g - font["hmtx"][cmap[ord("b")]][0] * g

    def lockup(sf: float):
        """The finished wordmark at `sf` dp per grid unit for the letters, centred: the "b" group's
        scale and translation, the words' path data and the ink's left and right edges. The mark is
        MARK_BOOST times the letters' scale (owner, 2026-12-02: the logo 30% larger than the text, then 30% more: 1.3 x 1.3),
        standing on the same baseline."""
        k = g * sf  # dp per font unit for the letters
        sm = sf * MARK_BOOST  # dp per grid unit for the mark
        b_w = (B_RIGHT - B_LEFT) * sm
        b_h = (B_BASE - B_TOP) * sm
        # the pen of Roboto's (invisible) "b" so that "e" follows the mark's right edge at the
        # font's own spacing; first with the mark's left edge at 0, then centre the whole ink
        # the right side bearing belongs to the "b", so it grows with the mark (sm), the rest
        # of the spacing (kerning, left bearing of "e") stays at the letters' scale (k)
        pen0 = b_w + b_rsb * g * sm - font["hmtx"][cmap[ord("b")]][0] * k
        _, right0 = layout_word(font, k, pen0, 0.0)
        width = right0  # ink from 0 (mark's left edge) to the last letter's right edge
        left = CX - width / 2
        base = CY + b_h / 2  # the mark is the tallest ink; nothing descends below the baseline
        d, right = layout_word(font, k, left + pen0, base)
        b_scale = sm / STORY_SCALE
        # the "b" group scales around the middle of the canvas, where the grid point (256, 256)
        # sits during the story: grid x maps to CX + sm * (x - 256) + b_tx
        b_tx = left - CX - sm * (B_LEFT - 256)
        b_ty = base - CY - sm * (B_BASE - 256)
        return b_scale, b_tx, b_ty, d, (left, right)

    def word_points(d: str, dx: float):
        return [(x + dx, y) for x, y in sample_points(parse_path(d), 6)]

    def radius(pts) -> float:
        return max(math.hypot(x - CX, y - CY) for x, y in pts)

    def worst(sf: float):
        """The farthest ink of the "b" over all frames, and of the words over the frames where
        they show: (radius, ms) and (radius, ms, alpha), every 5 ms."""
        b_scale, b_tx, b_ty, d, _ = lockup(sf)
        anims = build_animators(b_scale, b_tx, b_ty)
        wb = (0.0, 0)
        ww = (0.0, 0, 0.0)
        gap = (math.inf, 0)
        for t in range(0, TOTAL_MS + 1, 5):
            mark = mark_points_at(anims, t)
            rb = radius(mark)
            if rb > wb[0]:
                wb = (rb, t)
            alpha = value_at(anims, "letters", "fillAlpha", t)
            if alpha >= VISIBLE_ALPHA:
                words = word_points(d, value_at(anims, "word", "translateX", t))
                rw = radius(words)
                if rw > ww[0]:
                    ww = (rw, t, alpha)
                # from the right edge of the "b" to the left edge of the "e"
                between = min(x for x, _ in words) - max(x for x, _ in mark)
                if between < gap[0]:
                    gap = (between, t)
        final = max(radius(mark_points_at(anims, TOTAL_MS)), radius(word_points(d, 0)))
        return wb, ww, final, gap

    # the size: as large as the finished wordmark (TARGET_R) and the frames of the slide
    # (VISIBLE_R) allow
    lo, hi = 0.01, 0.34 / MARK_BOOST
    for _ in range(24):
        sf = (lo + hi) / 2
        wb, ww, final, _ = worst(sf)
        if final <= TARGET_R and ww[0] <= VISIBLE_R and wb[0] <= VISIBLE_R:
            lo = sf
        else:
            hi = sf
    sf = lo
    worst_b, worst_w, _, gap = worst(sf)
    if gap[0] < 0:
        sys.exit(f"the words overlap the b at {gap[1]} ms ({gap[0]:.1f} dp): change the timeline")
    b_scale, b_tx, b_ty, d, (ink_l, ink_r) = lockup(sf)
    anims = build_animators(b_scale, b_tx, b_ty)

    final_pts = mark_points_at(anims, TOTAL_MS) + word_points(d, 0)
    top = min(y for _, y in final_pts)
    bottom = max(y for _, y in final_pts)
    final_r = radius(final_pts)
    if worst_b[0] > SAFE_R - 2 or worst_w[0] > SAFE_R - 2:
        sys.exit(f"a frame leaves the safe circle: b {worst_b}, words {worst_w}")

    k = g * sf
    report = {
        "font": f"Roboto Bold, {upm} units per em, ascender (top of l) {asc:g}, x-height {xh:g}",
        "weights": f"mark staff {STAFF_W / (B_BASE - B_TOP):.3f} of its height; Roboto Bold l stem {l_stem / asc:.3f}",
        "grid": f"{g:.4f} grid units per font unit (ascender = staff, 336); x-height {xh * g:.0f} vs bowl 200",
        "gap": f"b to e: {gap_grid:.1f} grid units (Roboto b right bearing + e left bearing + kern {kern_be})",
        "size": f"{sf:.4f} dp per grid unit (the b scales by {b_scale:.4f}); font size {upm * k:.1f} dp, ascender {asc * k:.1f} dp",
        "final": f"ink x {ink_l:.1f} to {ink_r:.1f} ({ink_r - ink_l:.1f} dp wide), y {top:.1f} to {bottom:.1f} ({bottom - top:.1f} dp)",
        "fit": f"final ink up to {final_r:.1f} dp from the middle (circle 96); b worst {worst_b[0]:.1f} dp at {worst_b[1]} ms; words worst {worst_w[0]:.1f} dp at {worst_w[1]} ms (alpha {worst_w[2]:.2f})",
        "overlap": f"while the words show, the b and the e are at least {gap[0]:.1f} dp apart (at {gap[1]} ms); at the end {gap_grid * sf:.1f} dp",
        "chord": f"circle chord at the ink's top and bottom: {2 * math.sqrt(SAFE_R**2 - max(abs(top - CY), abs(bottom - CY)) ** 2):.1f} dp",
        "total": f"{TOTAL_MS} ms",
    }
    for key, v in report.items():
        print(f"{key:8} {v}")

    steps = [
        (0, ms(0.077), "everything still (the first frame: staff tilted, sack raised by the knot)"),
        (ms(0.077), ms(0.269), "the knot draws into the staff"),
        (ms(0.154), ms(0.462), "the sack falls 76 units"),
        (ms(0.269), STORY_MS, "the staff straightens"),
        (ms(0.269), ms(0.808), 'the sack takes the shape of the bowl of the "b"'),
        (ms(0.369), ms(0.769), "it leans on the staff (8 degrees) and back"),
        (ms(0.462), ms(0.662), "it squashes on landing (1.06 x 0.9) and recovers"),
        (ms(0.808), STORY_MS, 'the hole of the "b" opens'),
        (B_MOVE[0], B_MOVE[0] + B_MOVE[1], f'the "b" shrinks to {b_scale:.3f} and moves left into its place'),
        (WORD_SLIDE[0], WORD_SLIDE[0] + WORD_SLIDE[1], f'"elun Tools" slides in from {num(WORD_FROM)} dp to the right'),
        (WORD_FADE[0], WORD_FADE[0] + WORD_FADE[1], "and fades in"),
    ]
    timeline = "\n".join(f"     {s0:>4} to {s1:<4} {what}" for s0, s1, what in steps)

    sizes = (
        f"     The letters: Roboto Bold (Apache License 2.0), its ascender as tall as the staff of the\n"
        f'     "b", the baseline on the bottom of the bowl, Roboto\'s own spacing from "b" to "e". The\n'
        f"     finished wordmark is {ink_r - ink_l:.1f} by {bottom - top:.1f} dp (letters {upm * k:.1f} dp), centred; its ink is at most\n"
        f"     {final_r:.1f} dp from the middle of the canvas (the safe circle's radius is 96)."
    )

    head = check_comment(
        f"""<!-- GENERATED by scripts/gen-splash.py: change that script and run it again.

     The launch as the Android 12+ splash icon: the sack falls, leans on the staff and becomes the
     lowercase "b", then the "b" shrinks into the first letter of the wordmark "belun Tools" while
     "elun Tools" slides in from the right. A native AnimatedVectorDrawable, so the system plays
     it on its own render thread while the WebView starts; nothing of it runs in the web layer.

     The story is the site's mark (BrandMark.astro, the same SMIL as src/lib/brand.ts) played in
     {STORY_MS} ms instead of 1.3 s: every path morph uses the SMIL keyframes as they are, the fall,
     the lean and the squash are the same nested translate, rotate and scale groups, and every
     SMIL keySpline is the pathInterpolator of its step. A step that holds a value is a
     startOffset.

{timeline}

{sizes}
     Every frame stays inside that circle, and the words never overlap the "b" (the script
     checks both). The last frame is drawable/splash_mark.xml, shown still on Android 8 to 11.
     Colours: the ink colour on the app's background (values and values-night splash.xml), no
     tile, no icon background. Canvas 288 dp with everything inside the 192 dp circle in its
     middle (Android 12 icon without a background). windowSplashScreenAnimationDuration
     (styles.xml) is {TOTAL_MS} too. -->
"""
    )

    staff_static = STAFF_0
    v31 = f"""<?xml version="1.0" encoding="utf-8"?>
{head}<animated-vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt">
    <aapt:attr name="android:drawable">
        <vector
            android:width="288dp"
            android:height="288dp"
            android:viewportWidth="288"
            android:viewportHeight="288">
            <!-- the "b": shrinks around the middle of the canvas and moves into the wordmark -->
            <group
                android:name="b"
                android:pivotX="{num(CX)}"
                android:pivotY="{num(CY)}">
                <group
                    android:scaleX="{num(STORY_SCALE)}"
                    android:scaleY="{num(STORY_SCALE)}"
                    android:translateX="{num(STORY_T)}"
                    android:translateY="{num(STORY_T)}">
                    <path
                        android:name="staff"
                        android:fillColor="@color/belun_ink"
                        android:pathData="{staff_static}" />
                    <!-- the knot: filled, with a round-joined stroke of the same colour -->
                    <path
                        android:name="knot"
                        android:fillColor="@color/belun_ink"
                        android:pathData="{KNOT_0}"
                        android:strokeColor="@color/belun_ink"
                        android:strokeLineJoin="round"
                        android:strokeWidth="10" />
                    <!-- the sack: its origin is the middle of its bottom edge, where it lands -->
                    <group
                        android:name="fall"
                        android:translateX="{FALL_X}"
                        android:translateY="{FALL_Y0}">
                        <group android:name="lean">
                            <group android:name="squash">
                                <path
                                    android:name="sack"
                                    android:fillColor="@color/belun_ink"
                                    android:fillType="evenOdd"
                                    android:pathData="{SACK_0}" />
                            </group>
                        </group>
                    </group>
                </group>
            </group>
            <!-- "elun Tools" (Roboto Bold outlines) in its final place, moved right and hidden at first -->
            <group
                android:name="word"
                android:translateX="{num(WORD_FROM)}">
                <path
                    android:name="letters"
                    android:fillAlpha="0"
                    android:fillColor="@color/belun_ink"
                    android:pathData="{d}" />
            </group>
        </vector>
    </aapt:attr>
{"".join(target_xml(n, anims[n]) for n in ["staff", "knot", "fall", "lean", "squash", "sack", "b", "word", "letters"])}</animated-vector>
"""

    # Android 8 to 11: the last frame, still. The "b" straight on the grid scaled to the
    # wordmark (the knot is left out: at the end it is a speck inside the staff).
    gx = CX + b_tx + b_scale * (STORY_T - CX)
    gy = CY + b_ty + b_scale * (STORY_T - CY)
    still_head = check_comment(
        f"""<!-- GENERATED by scripts/gen-splash.py: change that script and run it again.

     The splash icon on Android 8 to 11, where the splash cannot animate: the wordmark "belun
     Tools", the last frame of drawable-v31/splash_mark.xml (the same picture Android 12 and
     later end on). The "b" is the brand mark (the 512 grid of src/lib/brand.ts scaled by
     {sf:.4f}).
{sizes}
     The ink colour straight on the app's background, no tile, no icon background. Canvas 288 dp
     with everything inside the 192 dp circle in its middle (the area core-splashscreen and
     Android 12 keep for an icon without a background). -->
"""
    )
    still = f"""<?xml version="1.0" encoding="utf-8"?>
{still_head}<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="288dp"
    android:height="288dp"
    android:viewportWidth="288"
    android:viewportHeight="288">
    <group
        android:scaleX="{sf:.5f}"
        android:scaleY="{sf:.5f}"
        android:translateX="{num(gx)}"
        android:translateY="{num(gy)}">
        <!-- staff -->
        <path
            android:fillColor="@color/belun_ink"
            android:pathData="{STAFF_1}" />
        <!-- the sack, become the bowl of the "b" -->
        <group
            android:translateX="{FALL_X}"
            android:translateY="{FALL_Y1}">
            <path
                android:fillColor="@color/belun_ink"
                android:fillType="evenOdd"
                android:pathData="{SACK_2}" />
        </group>
    </group>
    <!-- "elun Tools" -->
    <path
        android:fillColor="@color/belun_ink"
        android:pathData="{d}" />
</vector>
"""
    for path, text in [(RES / "drawable-v31" / "splash_mark.xml", v31), (RES / "drawable" / "splash_mark.xml", still)]:
        for comment in re.findall(r"<!--(.*?)-->", text, re.S):
            assert "--" not in comment, f"two hyphens in a comment of {path}"
        path.write_bytes(text.encode("utf-8"))
        print("wrote", path.relative_to(ROOT), len(text), "bytes")


if __name__ == "__main__":
    main()
