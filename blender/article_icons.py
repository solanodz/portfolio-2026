"""
The article icons: solid, flat, black-and-white glyphs, drawn and animated in
Blender.

Each glyph is built from code as flat shapes and round strokes in the XZ
plane, and rendered with an orthographic camera and a shadeless white
material, one image per frame of its hover motion. Only the alpha matters:
the site uses the frames as a mask and paints it with the text colour, so a
glyph is "black" on the light theme and "white" on the dark one, and its
cut-outs show the page behind.

Run from the project root, then build the strips:

  /Applications/Blender.app/Contents/MacOS/Blender -b -P blender/article_icons.py -- --out /tmp/icon-frames
  python3 blender/make_sprites.py /tmp/icon-frames public/article-icons

Options (after the `--`): --only a,b   --size N (default 256)   --frames N (default 36)

To add an icon: write a `glyph_*` function that returns `draw(frame)`, add it
to GLYPHS, re-run, and map the article's slug in app/components/article-icon.tsx.
"""

import argparse
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

rad = math.radians


# --------------------------------------------------------------- shapes
#
# A glyph is a list of items, drawn in order (later ones on top):
#   solid(points)        a filled outline
#   cut(points)          a hole of that outline, through everything below it
#   line(points, w)      a round stroke
#   cut_line(points, w)  a round stroke, as a hole


def solid(points):
    return ("fill", points, None, False)


def cut(points):
    return ("fill", points, None, True)


def line(points, width):
    return ("stroke", points, width, False)


def cut_line(points, width):
    return ("stroke", points, width, True)


def clean(points):
    out = []
    for point in points:
        if not out or math.dist(point, out[-1]) > 1e-5:
            out.append(tuple(point))
    if len(out) > 1 and math.dist(out[0], out[-1]) < 1e-5:
        out.pop()
    return out


def fillet(points, radii, segments=12):
    """Round the corners of a closed polygon. `radii` is one radius or one
    per point; 0 keeps a corner sharp. Corners need straight neighbours."""
    count = len(points)
    if not isinstance(radii, (list, tuple)):
        radii = [radii] * count
    out = []
    for i, point in enumerate(points):
        radius = radii[i]
        if radius <= 0:
            out.append(tuple(point))
            continue
        b = Vector(point)
        u = Vector(points[i - 1]) - b
        v = Vector(points[(i + 1) % count]) - b
        len_u, len_v = u.length, v.length
        u.normalize()
        v.normalize()
        angle = u.angle(v)
        reach = min(radius / math.tan(angle / 2), len_u * 0.5, len_v * 0.5)
        radius = reach * math.tan(angle / 2)
        start, end = b + u * reach, b + v * reach
        centre = b + (u + v).normalized() * (radius / math.sin(angle / 2))
        a1 = math.atan2(start.y - centre.y, start.x - centre.x)
        a2 = math.atan2(end.y - centre.y, end.x - centre.x)
        sweep = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
        for k in range(segments + 1):
            a = a1 + sweep * k / segments
            out.append((centre.x + radius * math.cos(a), centre.y + radius * math.sin(a)))
    return out


def rounded_rect(x0, z0, x1, z1, radius):
    return fillet([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], radius)


def inset(points, distance):
    """Move a closed counter-clockwise outline inward."""
    points = clean(points)
    count = len(points)
    out = []
    for i in range(count):
        here = Vector(points[i])
        before = here - Vector(points[i - 1])
        after = Vector(points[(i + 1) % count]) - here
        n1 = Vector((before.y, -before.x)).normalized()
        n2 = Vector((after.y, -after.x)).normalized()
        mitre = (n1 + n2).normalized()
        out.append(tuple(here - mitre * (distance / max(mitre.dot(n1), 0.5))))
    return out


def turn(points, degrees, pivot=(0, 0)):
    c, s = math.cos(rad(degrees)), math.sin(rad(degrees))
    px, pz = pivot
    return [(px + c * (x - px) - s * (z - pz), pz + s * (x - px) + c * (z - pz)) for x, z in points]


def move(points, dx, dz):
    return [(x + dx, z + dz) for x, z in points]


def stretch(points, sx, sz, anchor=(0, 0)):
    ax, az = anchor
    return [(ax + (x - ax) * sx, az + (z - az) * sz) for x, z in points]


def circle(centre, radius, steps=48):
    return [
        (centre[0] + radius * math.cos(2 * math.pi * k / steps), centre[1] + radius * math.sin(2 * math.pi * k / steps))
        for k in range(steps)
    ]


def arc(centre, radius, start, end, steps=24):
    return [
        (
            centre[0] + radius * math.cos(rad(start + (end - start) * k / steps)),
            centre[1] + radius * math.sin(rad(start + (end - start) * k / steps)),
        )
        for k in range(steps + 1)
    ]


def trim(path, start, end):
    """The part of an open path between two fractions of its length."""
    lengths = [0.0]
    for a, b in zip(path, path[1:]):
        lengths.append(lengths[-1] + math.dist(a, b))
    lo, hi = start * lengths[-1], end * lengths[-1]
    out = []
    for (a, b), l0, l1 in zip(zip(path, path[1:]), lengths, lengths[1:]):
        if l1 <= lo or l0 >= hi or l1 == l0:
            continue
        for at in (max(lo, l0), min(hi, l1)):
            k = (at - l0) / (l1 - l0)
            point = (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
            if not out or math.dist(point, out[-1]) > 1e-6:
                out.append(point)
    return out


def point_at(path, fraction):
    fraction = min(max(fraction, 0.0), 1.0)
    part = trim(path, 0, max(fraction, 1e-4))
    return part[-1] if part else path[0]


def area(polygon):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(polygon, polygon[1:] + polygon[:1]))) / 2


def columns(polygon, count=160):
    """Vertical spans (x, bottom, top) of a closed convex-ish polygon."""
    xs = [p[0] for p in polygon]
    low, high = min(xs), max(xs)
    spans = []
    for i in range(count):
        x = low + (high - low) * (i + 0.5) / count
        hits = []
        for a, b in zip(polygon, polygon[1:] + polygon[:1]):
            if (a[0] - x) * (b[0] - x) < 0:
                hits.append(a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]))
        if len(hits) >= 2:
            spans.append((x, min(hits), max(hits)))
    return spans


def below(spans, surface):
    """The part of a vessel (its `columns`) under the curve z = surface(x)."""
    bottom, top = [], []
    for x, low, high in spans:
        level = min(surface(x), high)
        if level <= low + 1e-3:
            continue
        bottom.append((x, low))
        top.append((x, level))
    return bottom + top[::-1]


def above(spans, surface):
    """The part of a vessel over the curve z = surface(x): what is empty."""
    bottom, top = [], []
    for x, low, high in spans:
        level = max(surface(x), low)
        if level >= high - 1e-3:
            continue
        bottom.append((x, level))
        top.append((x, high))
    return bottom + top[::-1]


def level_for(spans, target, shape=lambda x: 0.0):
    """The height at which the contents of a vessel have the area `target`."""
    low = min(s[1] for s in spans) - 0.5
    high = max(s[2] for s in spans) + 0.5
    for _ in range(40):
        middle = (low + high) / 2
        filled = below(spans, lambda x: middle + shape(x))
        if (area(filled) if len(filled) > 2 else 0.0) < target:
            low = middle
        else:
            high = middle
    return (low + high) / 2


# --------------------------------------------------------------- motion
#
# The motion is baked: frame k of N shows the glyph at t = k / N and the
# site plays the frames at a constant rate, so all the easing lives here.
# Frame 0 is the resting glyph and every motion returns to it. Nothing
# starts slowly: the first frames already move, so a hover is answered at
# once.


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = min(max(t, 0.0), 1.0)
    return 1 - (1 - t) ** 3


def back_out(t, overshoot=1.4):
    """Ease-out that passes its target a little and comes back."""
    t = min(max(t, 0.0), 1.0) - 1
    return 1 + (overshoot + 1) * t**3 + overshoot * t**2


def settle(t, cycles=1.5):
    """A swing that starts moving at once and dies out by t = 1."""
    return math.sin(2 * math.pi * cycles * t) * (1 - t) ** 2


def keyed(t, keys):
    """Value at t from (time, value, easing) keys; the easing shapes the
    segment that arrives at its key: "in" falls, "out" lands, "smooth"."""
    for (t0, v0, *_), (t1, v1, *shape) in zip(keys, keys[1:]):
        if t <= t1:
            k = (t - t0) / (t1 - t0)
            kind = shape[0] if shape else "smooth"
            k = {"in": k * k, "out": 1 - (1 - k) ** 2, "smooth": ease(k), "linear": k}[kind]
            return v0 + (v1 - v0) * k
    return keys[-1][1]


def follow(drive, frames, stiffness=16.0, damping=0.16, gain=1.0, substeps=24):
    """How something loose (liquid in a glass) answers `drive(t)`: a damped
    spring chasing it, so it lags, overshoots and settles a little later.
    One value per frame; the tail is faded so the motion ends at rest."""
    value = speed = 0.0
    dt = 1 / (frames * substeps)
    out = []
    for frame in range(frames):
        out.append(value)
        for step in range(substeps):
            t = (frame + step / substeps) / frames
            force = stiffness**2 * (gain * drive(t) - value) - 2 * damping * stiffness * speed
            speed += force * dt
            value += speed * dt
    return [v * (1 - ease((k / frames - 0.72) / 0.28)) for k, v in enumerate(out)]


# --------------------------------------------------------------- glyphs


def glyph_flask(frames):
    """Evals. The glass stays still; a wave runs through the liquid and
    dies out."""
    vessel = clean(
        fillet(
            [(-0.2, 0.88), (-0.2, 0.28), (-0.8, -0.92), (0.8, -0.92), (0.2, 0.28), (0.2, 0.88)],
            [0, 0.22, 0.32, 0.32, 0.22, 0],
        )
    )
    rim = [(-0.3, 0.88), (0.3, 0.88)]
    spans = columns(inset(vessel, 0.14))
    level = -0.36
    rock = follow(lambda t: 15 * settle(t, 2), frames)

    def draw(frame):
        t = frame / frames
        tilt = math.tan(rad(rock[frame]))
        ripple = 0.03 * math.sin(math.pi * t)
        surface = lambda x: level + tilt * x + ripple * math.sin(9 * x + 2 * math.pi * 3 * t)
        return [solid(vessel), line(rim, 0.2), cut(below(spans, surface))]

    return draw


def glyph_taste(frames):
    """Taste. Fork and knife lean in on the foot of their handles, clink,
    bounce off, touch again more softly and fall back."""
    fork = [
        ((-0.13, -1.0), 0.13),
        ((0.13, -1.0), 0.13),
        ((0.08, 0.1), 0.3),
        ((0.36, 0.4), 0.24),
        ((0.36, 1.0), 0.08),
        ((0.2, 1.0), 0.08),
        ((0.2, 0.58), 0.06),
        ((0.08, 0.58), 0.06),
        ((0.08, 1.0), 0.08),
        ((-0.08, 1.0), 0.08),
        ((-0.08, 0.58), 0.06),
        ((-0.2, 0.58), 0.06),
        ((-0.2, 1.0), 0.08),
        ((-0.36, 1.0), 0.08),
        ((-0.36, 0.4), 0.24),
        ((-0.08, 0.1), 0.3),
    ]
    knife = [
        ((-0.13, -1.0), 0.13),
        ((0.13, -1.0), 0.13),
        ((0.15, 1.0), 0.1),
        ((-0.12, 0.92), 0.26),
        ((-0.3, 0.6), 0.3),
        ((-0.3, 0.1), 0.14),
        ((-0.13, 0.0), 0.1),
    ]
    fork = fillet([p for p, _ in fork], [r for _, r in fork])
    knife = fillet([p for p, _ in knife], [r for _, r in knife])
    foot = (0, -1.0)
    clink = [(0, 0), (0.24, 1, "in"), (0.4, 0.42, "out"), (0.54, 0.8, "in"), (1, 0, "out")]

    def draw(frame):
        lean = 10 * keyed(frame / frames, clink)
        return [
            # The fork is wider than the knife: the pair sits 0.1 to the
            # right so the resting glyph is centred in its frame.
            solid(move(turn(fork, 7 - lean, foot), -0.33, 0)),
            solid(move(turn(knife, -7 + lean, foot), 0.53, 0)),
        ]

    return draw


def glyph_route(frames):
    """Prototype to production. Something leaves the start, runs the road
    and arrives; the end takes it in with a small pulse."""
    start, end = (-0.66, -0.64), (0.66, 0.64)
    road = clean(
        [start, (0.36, -0.64)]
        + arc((0.36, -0.32), 0.32, -90, 90)
        + [(-0.36, 0.0)]
        + arc((-0.36, 0.32), 0.32, 270, 90)
        + [end]
    )

    def draw(frame):
        t = frame / frames
        travel = ease_out(t / 0.7) * 0.6 + ease(t / 0.7) * 0.4
        pulse = 1 + 0.2 * math.sin(math.pi * min(max((t - 0.62) / 0.38, 0), 1)) ** 1.5
        items = [
            line(road, 0.2),
            solid(circle(start, 0.25)),
            solid(circle(end, 0.25 * pulse)),
            cut(circle(start, 0.1)),
        ]
        if t < 0.7:
            shrink = 1 - ease((travel - 0.9) / 0.1) * 0.6
            items.append(cut(circle(point_at(road, travel), 0.075 * shrink)))
        return items

    return draw


def glyph_shield(frames):
    """Assume the model is wrong. The check is drawn again and the shield
    squares up: one firm pulse."""
    shield = fillet(
        [(0, -1.0), (0.78, -0.3), (0.78, 0.8), (0, 0.94), (-0.78, 0.8), (-0.78, -0.3)],
        [0.3, 0.6, 0.34, 0.6, 0.34, 0.6],
    )
    check = [(-0.32, 0.02), (-0.08, -0.22), (0.34, 0.24)]

    def draw(frame):
        t = frame / frames
        scale = 1 + 0.07 * math.sin(math.pi * ease_out(t)) * (1 - t)
        drawn = 1.0 if frame == 0 else ease_out((t - 0.06) / 0.5)
        items = [solid(stretch(shield, scale, scale))]
        stroke = trim(check, 0, drawn) if drawn < 1 else check
        if len(stroke) > 1:
            items.append(cut_line(stretch(stroke, scale, scale), 0.2))
        return items

    return draw


def glyph_checklist(frames):
    """Skills that agents follow. The rows are gone over again, one after
    the other: each check is ticked, then its line runs out."""
    card = rounded_rect(-0.72, -0.95, 0.72, 0.82, 0.32)
    clip = [(-0.22, 0.86), (0.22, 0.86)]
    rows = [0.3, -0.16, -0.62]

    def draw(frame):
        t = frame / frames
        items = [solid(card), line(clip, 0.28)]
        for index, z in enumerate(rows):
            begin = 0.04 + 0.17 * index
            tick = 1.0 if frame == 0 else ease_out((t - begin) / 0.3)
            run = 1.0 if frame == 0 else 0.3 + 0.7 * ease_out((t - begin - 0.1) / 0.42)
            check = trim([(-0.48, z), (-0.38, z - 0.1), (-0.21, z + 0.1)], 0, tick)
            if len(check) > 1:
                items.append(cut_line(check, 0.115))
            items.append(cut_line([(0.0, z), (0.0 + 0.47 * run, z)], 0.115))
        return items

    return draw


def glyph_hourglass(frames):
    """Thinking, fast and slow. It turns over, the sand sliding to the low
    side as it goes, then runs through the neck until it is as it was."""
    glass = fillet(
        [(-0.5, 0.9), (-0.5, 0.5), (-0.08, 0), (-0.5, -0.5), (-0.5, -0.9), (0.5, -0.9), (0.5, -0.5), (0.08, 0), (0.5, 0.5), (0.5, 0.9)],
        [0, 0.28, 0.12, 0.28, 0, 0, 0.28, 0.12, 0.28, 0],
    )
    caps = [[(-0.56, 0.9), (0.56, 0.9)], [(-0.56, -0.9), (0.56, -0.9)]]
    upper = fillet([(0, 0.1), (0.38, 0.55), (0.38, 0.7), (-0.38, 0.7), (-0.38, 0.55)], [0.07, 0.2, 0.12, 0.12, 0.2])
    lower = [(-x, -z) for x, z in upper]
    room = area(upper)
    little, lots = 0.2 * room, 0.62 * room  # sand at rest: upper bulb, lower bulb

    def draw(frame):
        t = frame / frames
        k = t / 0.5
        angle = 180 * (0.6 * ease(k) + 0.4 * back_out(k, 1.1))  # prompt, not abrupt
        moved = ease((t - 0.46) / 0.54)  # share of the sand that has run through
        flow = math.sin(math.pi * moved) ** 0.6 if 0 < moved < 1 else 0.0
        items = [solid(turn(glass, angle))] + [line(turn(cap, angle), 0.2) for cap in caps]

        # After the turn the bulb that held most of the sand is on top.
        bulbs = [(upper, little + (lots - little) * moved), (lower, lots - (lots - little) * moved)]
        pile_top = None
        for outline, sand in bulbs:
            spans = columns(turn(outline, angle))
            centre = sum(s[0] for s in spans) / len(spans)
            height = sum(s[1] + s[2] for s in spans) / (2 * len(spans))
            if height > 0:  # the bulb on top: the sand funnels down at its middle
                shape = lambda x: -0.07 * flow * max(0.0, 1 - abs(x - centre) / 0.22)
            else:  # the bulb underneath: the sand piles up under the neck
                shape = lambda x: 0.08 * flow * max(0.0, 1 - abs(x - centre) / 0.3)
            level = level_for(spans, sand, shape)
            empty = above(spans, lambda x: level + shape(x))
            if len(empty) > 2:
                items.append(cut(empty))
            if height <= 0:
                pile_top = level + shape(centre)
        if flow > 0 and pile_top is not None:
            fall = -0.05 + (pile_top + 0.05) * ease((moved - 0.86) / 0.14)
            if fall - pile_top > 0.03:
                items.append(line([(0, fall), (0, pile_top)], 0.05))
        return items

    return draw


def glyph_puzzle(frames):
    """What's left when code is cheap. The piece is lifted, turned a little,
    and pressed back into place, where it lands with a small bounce."""
    side, knob, offset, neck = 0.6, 0.18, 0.22, 0.08
    reach = math.sqrt((knob + neck) ** 2 - (offset - neck) ** 2)
    theta = math.atan2(offset - neck, reach)
    corners = [(-side, -side), (side, -side), (side, side), (-side, side)]
    signs = [-1, 1, 1, -1]  # bottom and left are sockets, right and top are knobs
    points, radii = [], []
    for i, sign in enumerate(signs):
        a, b = Vector(corners[i]), Vector(corners[(i + 1) % 4])
        along = (b - a).normalized()
        outward = Vector((along.y, -along.x)) * sign
        middle = (a + b) / 2

        def on_circle(cx, cy, radius, start, sweep, steps):
            for k in range(steps + 1):
                angle = start + sweep * k / steps
                local = Vector((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
                points.append(tuple(middle + along * local.x + outward * local.y))
                radii.append(0)

        points.append(tuple(a))
        radii.append(0.22)
        on_circle(-reach, neck, neck, -math.pi / 2, math.pi / 2 + theta, 10)
        on_circle(0, offset, knob, math.pi + theta, -(math.pi + 2 * theta), 32)
        on_circle(reach, neck, neck, math.pi - theta, math.pi / 2 + theta, 10)
    piece = move(fillet(points, radii), -0.2, -0.2)
    lift = [(0, 0), (0.3, 1, "out"), (0.46, 1), (0.62, 0, "in"), (0.74, 0.14, "out"), (0.86, 0, "in"), (1, 0)]

    def draw(frame):
        up = keyed(frame / frames, lift)
        return [solid(move(turn(piece, -13 * up), 0.1 * up, 0.15 * up))]

    return draw


def glyph_dice(frames):
    """Fooled by one good run. The die is thrown twice: a hop and a quarter
    turn each time, landing on another face and then back on the first."""
    half, centre = 0.68, (0, 0)
    body = move(rounded_rect(-half, -half, half, half, 0.32), *centre)
    floor = (0, centre[1] - half)
    faces = {
        3: [(-1, -1), (0, 0), (1, 1)],
        5: [(-1, -1), (-1, 1), (0, 0), (1, -1), (1, 1)],
    }
    throws = [(5, 3), (3, 5)]

    def draw(frame):
        # Each throw ends on the last frame of its half, so the die is back at
        # rest when the strip ends and nothing jumps when it resets.
        per_throw = frames // 2
        index = min(frame // per_throw, 1)
        k = min((frame - index * per_throw) / (per_throw - 1), 1.0)
        air = min(k / 0.72, 1.0)
        angle = -90 * (index + (0.35 * air + 0.65 * ease_out(air)))
        hop = 0.2 * math.sin(math.pi * air)
        land = math.sin(math.pi * (k - 0.72) / 0.28) if k > 0.72 else 0.0
        squash = (1 + 0.04 * land, 1 - 0.07 * land)
        face = faces[throws[index][0 if air < 0.5 else 1]]
        size = 0.105 * (1 - 0.65 * math.sin(math.pi * air))

        def place(points):
            turned = turn(points, angle, centre)
            return stretch(move(turned, 0, hop), *squash, anchor=floor)

        items = [solid(place(body))]
        for i, j in face:
            pip = circle((centre[0] + 0.34 * i, centre[1] + 0.34 * j), size)
            items.append(cut(place(pip)))
        return items

    return draw


def glyph_lock(frames):
    """The lock has a deadline. The shackle springs open, waits, and is
    pushed shut again: the lock gives a little under the click."""
    body = rounded_rect(-0.68, -0.89, 0.68, 0.16, 0.2)
    floor = (0, -0.89)
    hinge = (-0.33, 0.16)
    shackle = [(-0.33, -0.1)] + arc((0, 0.45), 0.33, 180, 0) + [(0.33, 0.1)]
    keyhole = circle((0, -0.26), 0.13)
    slot = [(0, -0.26), (0, -0.54)]
    opening = [(0, 0), (0.2, 1, "out"), (0.5, 1), (0.66, 0, "in"), (1, 0)]

    def draw(frame):
        t = frame / frames
        open_ = keyed(t, opening)
        click = math.sin(math.pi * (t - 0.66) / 0.22) if 0.66 < t < 0.88 else 0.0
        squash = (1 + 0.04 * click, 1 - 0.06 * click)

        def place(points):
            return stretch(points, *squash, anchor=floor)

        lifted = move(turn(shackle, 15 * open_, hinge), 0, 0.17 * open_)
        return [
            line(place(lifted), 0.22),
            solid(place(body)),
            cut(place(keyhole)),
            cut_line(place(slot), 0.12),
        ]

    return draw


GLYPHS = {
    "taste": glyph_taste,
    "route": glyph_route,
    "shield": glyph_shield,
    "checklist": glyph_checklist,
    "flask": glyph_flask,
    "hourglass": glyph_hourglass,
    "puzzle": glyph_puzzle,
    "dice": glyph_dice,
    "lock": glyph_lock,
}

# The frame is 2.5 units wide; a glyph that sweeps a wider circle as it moves
# is drawn a little smaller.
ZOOM = {"hourglass": 0.94}


# --------------------------------------------------------------- render


def flat_material(hole):
    """Shadeless white, or a hole through whatever is behind it."""
    name = "hole" if hole else "white"
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    try:
        mat.use_nodes = True
    except Exception:
        pass
    nodes = mat.node_tree.nodes
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    if hole:
        shader = nodes.new("ShaderNodeHoldout")
    else:
        shader = nodes.new("ShaderNodeEmission")
        shader.inputs["Color"].default_value = (1, 1, 1, 1)
    mat.node_tree.links.new(shader.outputs[0], out.inputs["Surface"])
    return mat


def add_shape(kind, points, width, depth, hole):
    bm = bmesh.new()
    if kind == "stroke":
        half = width / 2
        for a, b in zip(points, points[1:]):
            along = Vector(b) - Vector(a)
            if along.length < 1e-6:
                continue
            side = Vector((-along.y, along.x)).normalized() * half
            corners = [Vector(a) + side, Vector(a) - side, Vector(b) - side, Vector(b) + side]
            bm.faces.new([bm.verts.new((p.x, depth, p.y)) for p in corners])
        for point in points:  # round caps and joins
            bm.faces.new([bm.verts.new((x, depth, z)) for x, z in circle(point, half, 24)])
    else:
        bm.faces.new([bm.verts.new((x, depth, z)) for x, z in clean(points)])
    mesh = bpy.data.meshes.new(kind)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(flat_material(hole))
    obj = bpy.data.objects.new(kind, mesh)
    bpy.context.scene.collection.objects.link(obj)


def clear_shapes():
    for obj in [o for o in bpy.data.objects if o.type == "MESH"]:
        bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in [m for m in bpy.data.meshes if m.users == 0]:
        bpy.data.meshes.remove(mesh)


def setup_scene(size):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 0
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"

    data = bpy.data.cameras.new("camera")
    data.type = "ORTHO"
    camera = bpy.data.objects.new("camera", data)
    scene.collection.objects.link(camera)
    camera.location = (0, -10, 0)
    camera.rotation_euler = (rad(90), 0, 0)
    scene.camera = camera
    return scene


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    parser.add_argument("--only", default="")
    parser.add_argument("--size", type=int, default=256)
    parser.add_argument("--frames", type=int, default=36)
    args = parser.parse_args(argv)

    scene = setup_scene(args.size)
    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)

    for name in [n for n in args.only.split(",") if n] or list(GLYPHS):
        scene.camera.data.ortho_scale = 2.5 / ZOOM.get(name, 1.0)
        draw = GLYPHS[name](args.frames)
        for frame in range(args.frames):
            clear_shapes()
            for index, (kind, points, width, hole) in enumerate(draw(frame)):
                if len(points) >= 2:
                    add_shape(kind, points, width, -0.01 * index, hole)
            scene.render.filepath = os.path.join(out, f"{name}-{frame:02d}.png")
            bpy.ops.render.render(write_still=True)


main()
