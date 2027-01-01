"""Rebuild both offline Book faces. Requires fonttools and the Noto Serif CJK TTCs."""
from pathlib import Path
import subprocess
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

here = Path(__file__).resolve().parent
source = Path(sys.argv[1] if len(sys.argv)>1 else '/usr/share/fonts/opentype/noto')
text = subprocess.check_output(['node','pack.cjs','--glyphs'],cwd=here.parent).decode()
# Include all printable ASCII even when a particular script omits some punctuation.
points = set(range(32,127)) | set(map(ord,text))
for name,weight in [('Regular',400),('Bold',700)]:
    face = TTFont(source / ('NotoSerifCJK-'+name+'.ttc'),fontNumber=1)
    assert face['name'].getDebugName(1)=='Noto Serif CJK KR'
    options = subset.Options()
    options.layout_features = []
    options.hinting = False
    options.desubroutinize = True
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=points)
    sub.subset(face)
    face.flavor='woff'
    file = here / (name.lower()+'.woff')
    face.save(file)
    check = TTFont(file)
    missing = points.difference(check.getBestCmap())
    if missing or check['OS/2'].usWeightClass!=weight:
        raise ValueError((name,sorted(missing)))
    print(name,weight,len(points),'covered',sum(0xac00<=p<=0xd7a3 for p in points),'Hangul syllables')
(here/'glyphs.txt').write_text(''.join(map(chr,sorted(points)))+'\n',encoding='utf8')
