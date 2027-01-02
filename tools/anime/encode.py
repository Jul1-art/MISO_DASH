"""Encode the standalone film and the textless game variants from RGB."""
from pathlib import Path
import re,sys,subprocess
app=Path(sys.argv[2]) if len(sys.argv)>2 else Path('../..')
clip=sys.argv[1];direct=clip=='intro';name='dog' if direct else clip
assert name in ('dog','cat')
args=['ffmpeg','-y','-loglevel','error','-filter_threads','3','-f','rawvideo','-s','1920x1080','-pix_fmt','rgb24','-framerate','24','-i','concat:'+'|'.join(f'rushes/{name}{i}.rgb' for i in range(6)),'-i',f'sound/{name}.wav','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-g','90','-threads','6']
if direct:
    lines=[s.split("', '")[0] for s in (app/'story.js').read_text().split(", t('")[1:7]]
    assert len(lines)==6
    ass='''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Voice,DejaVu Sans,57,&H00EBFBFF,&H000000FF,&H00271622,&H60271622,-1,0,0,0,100,100,0,0,1,4,3,2,55,55,59,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
    for i,line in enumerate(lines):
        a=i*3.75+.14;b=(i+1)*3.75-.10
        ass+=f'Dialogue: 0,0:00:{a:05.2f},0:00:{b:05.2f},Voice,,0,0,0,,{{{chr(92)}fad(70,65)}}{line}'+chr(10)
    Path('rushes/lines.ass').write_text(ass)
    args+=['-vf','scale=out_color_matrix=bt709,format=yuv420p,ass=rushes/lines.ass','-c:v','libx264','-crf','18','-preset','medium','-tune','animation','-c:a','aac','-b:a','224k','-movflags','+faststart','-metadata','title=Le festin de Miso | Miso Dash',str(app/'intro.mp4')]
else:
    args+=['-vf','scale=1920:1080:out_color_matrix=bt709:flags=lanczos','-c:v','libvpx-vp9','-cpu-used','4','-row-mt','1','-tile-columns','1','-crf','29','-b:v','0','-c:a','libopus','-b:a','160k',str(app/(name+'-intro.webm'))]
subprocess.run(args,check=True)
