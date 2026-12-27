"""Condensed numbers and punctuation to sit beside Moonscape, from Bodoni Moda (SIL OFL)."""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.fontBuilder import FontBuilder
D='/home/claude/desk/fonts/'
f=instantiateVariableFont(TTFont('/home/claude/bod/package/files/bodoni-moda-latin-wght-normal.woff2'),{'wght':700})
gs=f.getGlyphSet();c=f.getBestCmap();k=815/f['OS/2'].sCapHeight;LOW=-122  # Moonscape's capitals sit this far below the line
chars=" 0123456789.,?!’‘“”'&:;()/-–+%"
gl={'.notdef':TTGlyphPen(None).glyph()};adv={'.notdef':300};cm={}
for ch in chars:
    n=c[ord(ch)];wide=ch.isdigit() or ch in '&?%';sx=k*(.5 if wide else .72)
    r=DecomposingRecordingPen(gs);gs[n].draw(r);p=TTGlyphPen(None);r.replay(TransformPen(p,(sx,0,0,k,0,LOW)))
    gl[n]=p.glyph();adv[n]=round(gs[n].width*sx)+(12 if wide else 0);cm[ord(ch)]=n
b=FontBuilder(1000,isTTF=True);b.setupGlyphOrder(list(gl));b.setupCharacterMap(cm);b.setupGlyf(gl)
g=b.font['glyf']
for n in gl: g[n].recalcBounds(g)
b.setupHorizontalMetrics({n:(adv[n],getattr(g[n],'xMin',0) or 0) for n in gl})
b.setupHorizontalHeader(ascent=733,descent=-170)
b.setupNameTable({'copyright':'Copyright 2020 The Bodoni Moda Project Authors','familyName':'Desk Figures','styleName':'Regular','licenseDescription':'SIL Open Font License 1.1. Condensed from Bodoni Moda.','licenseInfoURL':'https://openfontlicense.org'})
b.setupOS2(sTypoAscender=733,sTypoDescender=-170,sCapHeight=733,usWinAscent=800,usWinDescent=200);b.setupPost()
b.save('/tmp/fig.ttf');b.font.flavor='woff2';b.save(D+'desk-figures.woff2')
if __name__=='__main__':
    from PIL import Image,ImageDraw,ImageFont
    S=Image.new('RGB',(1500,420),'#0d1022');d=ImageDraw.Draw(S)
    def line(x,y,s,t):
        a=ImageFont.truetype('/home/claude/moon/Moonscape Demo.otf',s);q=ImageFont.truetype('/tmp/fig.ttf',s)
        for ch in t:
            F=q if (ord(ch) in cm and ch!=' ') else a
            d.text((x,y+s),ch,font=F,fill='white',anchor='ls');x+=F.getlength(ch)
    line(20,-10,130,'Satyamev Jayate 24. Oh, hi!');line(20,120,110,'I get shit done. You’re sick by hand?');line(20,250,100,'0123456789 Roy & Co “Hi”')
    S.save('/home/claude/moon/m2.png')
