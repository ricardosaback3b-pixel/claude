import sys
sys.path.insert(0,'/home/claude/claude/skills/low-poly/kit')
import anim
from pathlib import Path
anim.build(Path('cena.html').resolve(), {'caps':[]}, duration=lambda s: 34.8, three=True)
