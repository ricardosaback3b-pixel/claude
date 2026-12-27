from render import *
with sync_playwright() as pw:
    pg=abrir(pw,serve()); pg.evaluate("""()=>{renderAt(1.3); const h=document.getElementById('hook'); h.innerHTML='A VIRADA<br><b>DO PIPOCA</b>'; h.style.fontSize='150px'; h.style.top='300px';}"""); pg.screenshot(path='../capa.jpg',type='jpeg',quality=94)
