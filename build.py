"""src/ dagi hamma narsani bitta index.html ga yig'adi: python3 build.py"""
import base64,pathlib
r=pathlib.Path(__file__).parent;s=r/'src';b=lambda n:base64.b64encode((s/n).read_bytes()).decode();t=lambda n:(s/n).read_text()
h=t('page.html')
for k,v in dict(FRAUNCES=b('Fraunces-italic.woff2'),MANROPE=b('Manrope.woff2'),LAND=t('land.b64'),SONG=b('song.mp3'),LANGS=t('langs.js'),MAIN=t('main.js')).items():h=h.replace('{{'+k+'}}',v)
(r/'index.html').write_text(h);print(len(h)//1024,'KB')
