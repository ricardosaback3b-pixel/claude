import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); o=b.new_page(viewport=dict(width=1080,height=1920)); o.goto('http://127.0.0.1:8123/capa.html'); o.evaluate('t=>iniciar(t)',json.load(open('legendas.json')))
    for i in range(1170): o.evaluate(f'em({i/30})'); o.screenshot(path=f'cam30/{i:04d}.png',omit_background=True)
