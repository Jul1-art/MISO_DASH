"""Scale the original pixel drawings 4× with nearest-neighbour, then encode.

Usage from any directory: python3 tools/pixel-film/encode.py [--app game-root]
All source PNG pixels are preserved in the FFV1 intermediates. No smoothing,
3D shader, depth-of-field, motion blur or downloaded assets are involved.
"""
from pathlib import Path
import argparse,subprocess,sys
HERE=Path(__file__).resolve().parent
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--app',type=Path,default=HERE.parents[1])
args=cli.parse_args();app=args.app.resolve();renders=HERE/'renders'
for name in ('dog','cat'):
    assert (renders/(name+'.mkv')).is_file(),'Run render.cjs first'
if not all((renders/(name+'.wav')).is_file() for name in ('dog','cat')):
    subprocess.run([sys.executable,str(HERE/'score.py'),str(app)],check=True)

def base(name):
    return ['ffmpeg','-hide_banner','-loglevel','error','-y','-filter_threads','2','-i',str(renders/(name+'.mkv')),'-i',str(renders/(name+'.wav')),'-map','0:v:0','-map','1:a:0','-t','22.5','-r','24','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-threads','4','-g','90']

for name in ('dog','cat'):
    subprocess.run(base(name)+['-vf','scale=1920:1080:flags=neighbor:out_color_matrix=bt709','-c:v','libvpx-vp9','-crf','24','-b:v','0','-cpu-used','4','-row-mt','1','-tile-columns','1','-c:a','libopus','-b:a','160k',str(app/(name+'-intro.webm'))],check=True)
    print(name,'1080p WebM complete',flush=True)

# Only the standalone MP4 has French subtitles burned in. Game WebMs share
# the live accessible French/English overlay, timed from the media element.
lines=[s.split("', '")[0] for s in (app/'story.js').read_text().split(", t('")[1:7]]
assert len(lines)==6
ass='''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Voice,DejaVu Sans,48,&H00EBFBFF,&H000000FF,&H00271622,&H60271622,-1,0,0,0,100,100,0,0,1,3,2,2,80,80,60,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
for i,line in enumerate(lines):
    a=i*3.75+.14;b=(i+1)*3.75-.1
    ass+=f'Dialogue: 0,0:00:{a:05.2f},0:00:{b:05.2f},Voice,,0,0,0,,{line}\n'
(renders/'lines.ass').write_text(ass)
# Run in HERE so FFmpeg's subtitle expression has no user-specific path.
subprocess.run(base('dog')+['-vf','scale=1920:1080:flags=neighbor:out_color_matrix=bt709,ass=renders/lines.ass','-c:v','libx264','-profile:v','high','-crf','16','-preset','slow','-tune','animation','-c:a','aac','-b:a','224k','-movflags','+faststart','-metadata','title=Le festin de Miso · Pixel Art',str(app/'intro.mp4')],cwd=HERE,check=True)
print('Standalone MP4 complete',flush=True)
