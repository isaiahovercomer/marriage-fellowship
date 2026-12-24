#!/usr/bin/env python3
"""產生圖示與連結預覽縮圖（img/）。
用法：python3 tools/gen-images.py [og|icons|all]   （預設 og）
需要 Playwright 與 Chrome；標題字體用霞鶩文楷 TC（npm 套件 lxgw-wenkai-tc-webfont），
用環境變數 WENKAI_CSS 指定 lxgwwenkaitc-bold.css 的位置。找不到字體時改用 Noto Serif CJK TC。
"""
import asyncio, os, sys, pathlib, tempfile
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG = ROOT / 'img'
WENKAI = os.environ.get('WENKAI_CSS', '/home/claude/work/fonts/node_modules/lxgw-wenkai-tc-webfont/lxgwwenkaitc-bold.css')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
SITE = 'greatmystery.pages.dev'

HOUSE = '''<path d="M2 30L34 5l32 25v38H2z" fill="#FFF8EC"/><path d="M-5 32L34 1l39 31" fill="none" stroke="#C98B6B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="27" y="42" width="14" height="26" rx="7" fill="#C98B6B"/><rect x="9" y="37" width="11" height="12" rx="2.5" fill="#FFD36E"/><rect x="48" y="37" width="11" height="12" rx="2.5" fill="#FFD36E"/>'''
SPRIG = '''<path d="M0 0c26-4 52-18 72-42" stroke="#6C875A" stroke-width="2" fill="none"/><ellipse cx="14" cy="-9" rx="9" ry="3.6" transform="rotate(-38 14 -9)"/><ellipse cx="22" cy="3" rx="9" ry="3.6" transform="rotate(14 22 3)"/><ellipse cx="34" cy="-18" rx="9" ry="3.6" transform="rotate(-46 34 -18)"/><ellipse cx="44" cy="-7" rx="9" ry="3.6" transform="rotate(8 44 -7)"/><ellipse cx="54" cy="-30" rx="9" ry="3.6" transform="rotate(-52 54 -30)"/>'''

# 圖示：晨光裏亮著燈的家。
SCENE = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{s}" height="{s}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D2E6E6"/><stop offset=".6" stop-color="#FBE3CC"/><stop offset="1" stop-color="#FFE9CF"/></linearGradient><radialGradient id="s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#FFE19A" stop-opacity=".85"/><stop offset="1" stop-color="#FFE19A" stop-opacity="0"/></radialGradient></defs>
<rect width="512" height="512" fill="url(#g)"/><path d="M0 372c90-34 180-34 262-8s170 10 250-26v174H0z" fill="#C3D9B4"/><g transform="translate(256 256) scale({k}) translate(-256 -256)">
<circle cx="350" cy="300" r="170" fill="url(#s)"/><circle cx="350" cy="300" r="62" fill="#FFE9A8"/>
<path d="M150 290v112h180V290l-90-74z" fill="#FFF8EC"/><path d="M118 296l122-100 122 100" fill="none" stroke="#C98B6B" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="216" y="318" width="48" height="84" rx="24" fill="#C98B6B"/><rect x="168" y="304" width="34" height="38" rx="7" fill="#FFD36E"/><rect x="278" y="304" width="34" height="38" rx="7" fill="#FFD36E"/></g></svg>'''

# 縮圖 1200×630：重點都放在中間 630 寬的方塊裏，LINE 把縮圖裁成正方形時標題也不會被切掉。
OG = '''<!doctype html><html><head><meta charset="utf-8">{font}
<style>body{{margin:0}}.c{{width:1200px;height:630px;position:relative;overflow:hidden;background:linear-gradient(180deg,#D3E7E8 0%,#F3E3D2 46%,#FDE6CC 70%,#FFF1DC 100%)}}
.t{{position:absolute;left:0;right:0;top:46px;text-align:center;color:#463830}}
.h{{font:700 100px/1.2 "LXGW WenKai TC","Noto Serif CJK TC",serif;letter-spacing:.1em;text-indent:.1em}}
.s{{font:700 44px/1.3 "LXGW WenKai TC","Noto Serif CJK TC",serif;letter-spacing:.14em;text-indent:.14em;color:#5E7B4F;margin-top:2px}}
.p{{font:500 25px/1.4 "Noto Sans CJK TC",sans-serif;color:#6B5A4E;margin-top:12px;letter-spacing:.04em}}
.u{{position:absolute;left:0;right:0;bottom:26px;text-align:center}}
.u span{{display:inline-block;background:rgba(255,255,255,.82);color:#3E5636;font:700 28px/1 "Noto Sans CJK TC",sans-serif;letter-spacing:.05em;padding:13px 30px 14px;border-radius:999px;box-shadow:0 8px 20px -12px rgba(70,94,60,.7)}}</style></head>
<body><div class="c">
<svg viewBox="0 0 1200 630" width="1200" height="630" style="position:absolute;inset:0"><defs><radialGradient id="sn" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF7DA"/><stop offset=".4" stop-color="#FFE19A" stop-opacity=".85"/><stop offset="1" stop-color="#FFE19A" stop-opacity="0"/></radialGradient></defs>
<circle cx="690" cy="420" r="300" fill="url(#sn)"/><circle cx="690" cy="412" r="84" fill="#FFE9A8"/>
<path d="M330 372q9-9 18 0q9-9 18 0" fill="none" stroke="#9A8C80" stroke-width="2.6" stroke-linecap="round"/><path d="M376 348q7-7 14 0q7-7 14 0" fill="none" stroke="#9A8C80" stroke-width="2.2" stroke-linecap="round"/>
<path d="M0 500c190-80 380-90 600-36s400 26 600-56v222H0z" fill="#D3E3C6"/>
<g transform="translate(515 304) scale(2.5)">{house}</g>
<path d="M0 556c220-62 470-44 690 0s360 12 510-24v98H0z" fill="#B7D0A8"/>
<g transform="translate(1030 622) rotate(-24) scale(2.5)" fill="#7C9A69">{sprig}</g>
<g transform="translate(170 622) scale(-1 1) rotate(-24) scale(2.5)" fill="#7C9A69">{sprig}</g></svg>
<div class="t"><div class="h">在主裏成家</div><div class="s">適婚聖徒交通平台</div><div class="p">填寫資料、交託父老，在禱告與交通裏尋求主的帶領</div></div>
<div class="u"><span>{site}</span></div></div></body></html>'''


async def main(what):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--allow-file-access-from-files'])
        pg = await b.new_page()
        if what in ('icons', 'all'):
            for name, s, k in (('icon-512', 512, 1), ('icon-192', 192, 1), ('apple-touch-icon', 180, 1), ('favicon', 64, 1.08), ('icon-maskable-512', 512, .74)):
                await pg.set_viewport_size({'width': s, 'height': s})
                await pg.set_content('<body style="margin:0">' + SCENE.format(s=s, k=k) + '</body>')
                await pg.screenshot(path=str(IMG / f'{name}.png'), clip={'x': 0, 'y': 0, 'width': s, 'height': s})
        if what in ('og', 'all'):
            font = f'<link rel="stylesheet" href="file://{WENKAI}">' if os.path.exists(WENKAI) else ''
            html = OG.format(font=font, house=HOUSE, sprig=SPRIG, site=SITE)
            with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8') as f:
                f.write(html); tmp = f.name
            await pg.set_viewport_size({'width': 1200, 'height': 630})
            await pg.goto('file://' + tmp)
            await pg.evaluate('document.fonts.ready')
            await pg.wait_for_timeout(600)
            used = await pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).filter((v,i,a)=>a.indexOf(v)===i)")
            print('fonts loaded:', used)
            await pg.screenshot(path=str(IMG / 'og.png'))
            os.unlink(tmp)
        await b.close()

asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'og'))
