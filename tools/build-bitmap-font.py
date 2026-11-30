#!/usr/bin/env python3
"""
Convert PressStart2P-Regular.ttf into a Phaser BitmapFont atlas (PNG + BMFont XML)
at 8 px with antialiasing OFF (1-bit mask).

Output:
  public/assets/fonts/press-start-2p.png
  public/assets/fonts/press-start-2p.xml
"""

from pathlib import Path
from xml.sax.saxutils import escape
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
TTF_PATH = ROOT / "tools" / "fonts" / "pressstart2p" / "PressStart2P-Regular.ttf"
OUT_DIR = ROOT / "public" / "assets" / "fonts"
PNG_PATH = OUT_DIR / "press-start-2p.png"
XML_PATH = OUT_DIR / "press-start-2p.xml"

CELL = 8
COLS = 16
# Printable ASCII 32..126 plus degree (°)
CHARS = [chr(c) for c in range(32, 127)] + ["°"]


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    font = ImageFont.truetype(str(TTF_PATH), CELL)

    rows = (len(CHARS) + COLS - 1) // COLS
    atlas_w = COLS * CELL
    atlas_h = rows * CELL
    atlas = Image.new("RGBA", (atlas_w, atlas_h), (0, 0, 0, 0))

    char_entries: list[str] = []
    for idx, ch in enumerate(CHARS):
        col = idx % COLS
        row = idx // COLS
        x = col * CELL
        y = row * CELL

        # Render onto 8x8 1-bit image (antialiasing OFF)
        tile = Image.new("1", (CELL, CELL), 0)
        draw = ImageDraw.Draw(tile)
        draw.fontmode = "1"
        draw.text((0, 0), ch, font=font, fill=1)

        # Convert 1-bit mask to crisp white RGBA on transparent background
        rgba = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
        white = Image.new("RGBA", (CELL, CELL), (255, 255, 255, 255))
        rgba.paste(white, (0, 0), tile.convert("L"))
        atlas.paste(rgba, (x, y))

        char_entries.append(
            f'    <char id="{ord(ch)}" x="{x}" y="{y}" width="{CELL}" height="{CELL}" '
            f'xoffset="0" yoffset="0" xadvance="{CELL}" page="0" chnl="15" />'
        )

    atlas.save(PNG_PATH, "PNG")

    xml = "\n".join([
        '<?xml version="1.0"?>',
        "<font>",
        f'  <info face="Press Start 2P" size="{CELL}" bold="0" italic="0" charset="" unicode="1" '
        'stretchH="100" smooth="0" aa="0" padding="0,0,0,0" spacing="0,0" />',
        f'  <common lineHeight="{CELL}" base="{CELL}" scaleW="{atlas_w}" scaleH="{atlas_h}" pages="1" packed="0" />',
        "  <pages>",
        f'    <page id="0" file="{escape(PNG_PATH.name)}" />',
        "  </pages>",
        f'  <chars count="{len(char_entries)}">',
        *char_entries,
        "  </chars>",
        "</font>",
        "",
    ])
    XML_PATH.write_text(xml, encoding="utf-8")
    print(f"Generated {PNG_PATH} ({atlas_w}x{atlas_h}) and {XML_PATH} ({len(CHARS)} glyphs)")


if __name__ == "__main__":
    main()
