"""ضبط اسکرول صفحه:  pip install playwright && playwright install chromium
سپس در پوشه پروژه:  python record.py   (خروجی: rec/*.webm)"""
import pathlib
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 1440, 'height': 900},
                      record_video_dir='rec', record_video_size={'width': 1440, 'height': 900})
    g = c.new_page()
    g.goto(pathlib.Path('index.html').resolve().as_uri(), wait_until='load')
    g.wait_for_timeout(2000)
    while not g.evaluate('innerHeight+scrollY>=document.documentElement.scrollHeight-4'):
        g.mouse.wheel(0, 140); g.wait_for_timeout(130)
    g.wait_for_timeout(2000)
    c.close(); b.close()
