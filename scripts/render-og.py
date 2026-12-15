"""Render the 1200x630 social cards in public/og/ from scripts/og-cards.json.

Usage: pip install playwright && playwright install chromium && python scripts/render-og.py
(Set CHROME=/path/to/chrome to use an installed browser instead.)
"""
import asyncio, html, json, os, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
NM = ROOT / "node_modules"
FONTS = {
    "Geist": NM / "geist/dist/fonts/geist-sans/Geist-Variable.woff2",
    "GeistMono": NM / "geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
    "InstrumentSerif": NM / "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
}

def page(card):
    faces = "".join(f"@font-face{{font-family:{k};src:url('file://{v}')}}" for k, v in FONTS.items())
    metrics = "".join(f"<div class=m><b>{html.escape(v)}</b><span>{html.escape(l)}</span></div>" for v, l in card["metrics"])
    return f"""<!doctype html><html><head><meta charset=utf-8><style>{faces}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;background:#06070a;color:#edeef1;font-family:Geist,sans-serif;position:relative}}
.o{{position:absolute;border-radius:50%;filter:blur(90px);opacity:.6}}
.g{{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(ellipse at 30% 40%,#000 20%,transparent 75%)}}
.w{{position:absolute;inset:64px 72px;display:flex;flex-direction:column}}
.k{{font-family:GeistMono,monospace;font-size:22px;color:#5eead4;display:flex;align-items:center;gap:14px}}
.k:before{{content:"";width:12px;height:12px;border-radius:50%;background:#5eead4;box-shadow:0 0 20px #5eead4}}
h1{{font-size:{84 if len(card['title'])<24 else 72}px;font-weight:650;letter-spacing:-.045em;line-height:1;margin-top:34px;max-width:1000px}}
p{{font-family:InstrumentSerif;font-style:italic;font-size:36px;color:#c9cdd4;margin-top:22px;max-width:960px;line-height:1.2}}
.ms{{margin-top:auto;display:flex;gap:18px}}
.m{{flex:1;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);border-radius:22px;padding:22px 26px}}
.m b{{display:block;font-family:GeistMono,monospace;font-weight:500;font-size:46px;letter-spacing:-.04em;color:#fff}}
.m span{{display:block;margin-top:6px;font-size:20px;color:#8f95a0}}
.mf{{position:absolute;right:72px;top:58px;width:64px;height:64px;border-radius:18px;border:2px solid rgba(94,234,212,.6);display:grid;place-items:center;font-family:GeistMono,monospace;font-weight:700;font-size:24px}}
</style></head><body>
<div class=o style="left:-120px;top:-160px;width:620px;height:620px;background:#0f766e"></div>
<div class=o style="right:-160px;top:120px;width:520px;height:520px;background:#1d3a8a"></div>
<div class=g></div><div class=mf>MF</div>
<div class=w><div class=k>{html.escape(card['kicker'])}</div><h1>{html.escape(card['title'])}</h1><p>{html.escape(card['sub'])}</p><div class=ms>{metrics}</div></div>
</body></html>"""

async def main():
    from playwright.async_api import async_playwright
    cards = json.loads((ROOT / "scripts/og-cards.json").read_text())
    out = ROOT / "public/og"; out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
        b = await p.chromium.launch(args=["--no-sandbox", "--allow-file-access-from-files"], **kw)
        pg = await b.new_page(viewport={"width": 1200, "height": 630})
        for c in cards:
            tmp = out / f".{c['file']}.html"; tmp.write_text(page(c))
            await pg.goto(tmp.as_uri()); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=str(out / f"{c['file']}.png")); tmp.unlink()
            print("wrote", f"public/og/{c['file']}.png")
        await b.close()

asyncio.run(main())
