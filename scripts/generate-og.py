#!/usr/bin/env python3
"""Generate a crisp 1200x630 OG cover image for Pulse Hub."""
import os
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ASSETS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "assets")
version = sys.argv[1] if len(sys.argv) > 1 else "v0.1.27"
if not version.startswith("v"):
    version = f"v{version}"

W, H = 1200, 630
bg = Image.new("RGBA", (W, H), (11, 12, 15, 255))

# Subtle ambient glow (Pulse Hub obsidian indigo #7c8cf8)
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse((600, 40, 1260, 600), fill=(124, 140, 248, 56))
gd.ellipse((-120, -100, 420, 420), fill=(124, 140, 248, 30))
gd.ellipse((460, 380, 960, 740), fill=(52, 211, 153, 18))
glow = glow.filter(ImageFilter.GaussianBlur(84))
bg = Image.alpha_composite(bg, glow)

# Dot-grid spatial canvas pattern
grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
grd = ImageDraw.Draw(grid)
for y in range(20, H, 28):
    for x in range(20, W, 28):
        grd.ellipse((x - 1, y - 1, x + 1, y + 1), fill=(255, 255, 255, 16))
bg = Image.alpha_composite(bg, grid)

# Right-side framed desktop preview (cropped 3px inward to remove bright edge pixels)
preview_path = os.path.join(ASSETS, "theme-obsidian.webp")
if not os.path.exists(preview_path):
    preview_path = os.path.join(ASSETS, "theme-obsidian.png")
preview_raw = Image.open(preview_path).convert("RGBA")
preview_raw = preview_raw.crop((4, 4, preview_raw.width - 4, preview_raw.height - 4))
pw = 508
ph = int(preview_raw.height * (pw / preview_raw.width))
preview = preview_raw.resize((pw, ph), Image.Resampling.LANCZOS)

px, py = 640, 186
shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle(
    (px + 2, py + 16, px + pw + 2, py + ph + 16), radius=20, fill=(0, 0, 0, 160)
)
shadow = shadow.filter(ImageFilter.GaussianBlur(24))
bg = Image.alpha_composite(bg, shadow)

mask = Image.new("L", (pw, ph), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw, ph), radius=16, fill=255)
preview_card = Image.new("RGBA", (pw, ph), (19, 21, 26, 255))
preview_card.paste(preview, (0, 0), mask)
bg.paste(preview_card, (px, py), mask)

draw = ImageDraw.Draw(bg)
draw.rounded_rectangle((px, py, px + pw, py + ph), radius=16, outline=(124, 140, 248, 70), width=1)
draw.rectangle((0, 0, W - 1, H - 1), outline=(255, 255, 255, 20), width=1)

# Fonts
font_bold_path = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
font_reg_path = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
font_mono_path = "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf"

f_brand = ImageFont.truetype(font_bold_path, 30)
f_h1 = ImageFont.truetype(font_bold_path, 56)
f_sub = ImageFont.truetype(font_reg_path, 20)
f_chip = ImageFont.truetype(font_mono_path, 15)
f_url = ImageFont.truetype(font_mono_path, 19)

# App icon + brand name
icon_path = os.path.join(ASSETS, "icon.webp")
if not os.path.exists(icon_path):
    icon_path = os.path.join(ASSETS, "icon.png")
icon = Image.open(icon_path).convert("RGBA").resize((62, 62), Image.Resampling.LANCZOS)
icon_mask = Image.new("L", (62, 62), 0)
ImageDraw.Draw(icon_mask).rounded_rectangle((0, 0, 62, 62), radius=14, fill=255)
bg.paste(icon, (64, 72), icon_mask)
draw.text((142, 81), "Pulse Hub", font=f_brand, fill=(243, 244, 246, 255))

# Headline
draw.text((64, 174), "Spatial Canvas", font=f_h1, fill=(243, 244, 246, 255))
draw.text((64, 240), "for Multi-Agent", font=f_h1, fill=(243, 244, 246, 255))
draw.text((64, 306), "Orchestration", font=f_h1, fill=(124, 140, 248, 255))

# Subtitle (kept clear of right preview card)
draw.text((64, 398), "Claude Code · Codex · Antigravity · OpenCode · DSH", font=f_sub, fill=(161, 168, 181, 255))

# Metric chips
chips = ["19 Widgets", "32 MCP Tools", "0 FPS Idle", "MIT"]
cx, cy = 64, 464
for label in chips:
    bbox = draw.textbbox((0, 0), label, font=f_chip)
    tw = bbox[2] - bbox[0]
    bw = tw + 24
    draw.rounded_rectangle((cx, cy, cx + bw, cy + 34), radius=8, fill=(27, 30, 37, 235), outline=(255, 255, 255, 34), width=1)
    draw.text((cx + 12, cy + 8), label, font=f_chip, fill=(229, 231, 235, 255))
    cx += bw + 10

# Domain & version line with centered green indicator
footer_text = f"pulse-hub.cloud.run  ·  {version}"
fb = draw.textbbox((84, 548), footer_text, font=f_url)
dot_cy = (fb[1] + fb[3]) // 2
draw.ellipse((64, dot_cy - 5, 74, dot_cy + 5), fill=(52, 211, 153, 255))
draw.text((84, 548), footer_text, font=f_url, fill=(156, 163, 175, 255))

out = os.path.join(ASSETS, "og-cover.png")
bg.convert("RGB").save(out, "PNG", optimize=True)
print(f"Generated {out}: {os.path.getsize(out)//1024}KB ({W}x{H}) for {version}")
