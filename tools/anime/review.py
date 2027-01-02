"""Render an editorial contact sheet and test frame isolation (no encoding)."""
from pathlib import Path
from PIL import Image,ImageDraw
import hashlib
from movie import shots
from render import Renderer
from shapes import reset


def frame(renderer,shot,t,cat=False):
    reset();camera=shots[shot](t,cat)
    return renderer.draw(**camera,time=t+shot*3.75)


def review():
    out=Path('review');out.mkdir(exist_ok=True)
    r=Renderer(960,540,1.5)
    for cat in (False,True):
        # Use full aspect ratio thumbnails; never crop while reviewing motion.
        sheet=Image.new('RGB',(1920,1752),'#161c2b');d=ImageDraw.Draw(sheet)
        for shot in range(6):
            for index,t in enumerate((.55,1.6,2.65,3.5)):
                img=frame(r,shot,t,cat);x,y=index*480,shot*292
                sheet.paste(img.resize((480,270)),(x,y))
                d.text((x+8,y+273),f'{shot*3.75+t:05.2f}s',fill='#ffe5b1')
        sheet.save(out/('cat-board.png' if cat else 'dog-board.png'))
    first=frame(r,3,1.6).tobytes()
    frame(r,5,.8,True)
    last=frame(r,3,1.6).tobytes()
    assert first==last,'A frame depends on the previously rendered scene'
    print('Frame isolation OK',hashlib.sha256(first).hexdigest()[:16])
    frame(r,1,1.8).save(out/'picnic.png')
    frame(r,4,.81).save(out/'resolve.png')

if __name__=='__main__':review()
