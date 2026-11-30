# Baut aus dem Spiel + training.js eine Datei, die Node ohne Browser ausführen kann.
import re, os
hier = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(hier, '../../spiele/oberwelt/index.html'), encoding='utf-8').read()
m = re.search(r'<script type="module">(.*?)</script>', src, re.S).group(1)
m = m.replace("from 'three';", "from './three-stub.mjs';", 1).replace("from 'three/addons/utils/BufferGeometryUtils.js'", "from 'three/examples/jsm/utils/BufferGeometryUtils.js'")
m = re.sub(r"from 'three/addons/postprocessing/\w+\.js'", "from './addons.mjs'", m)
open(os.path.join(hier, 'spiel_train.mjs'), 'w', encoding='utf-8').write(m + open(os.path.join(hier, 'training.js'), encoding='utf-8').read())
open(os.path.join(hier, 'start.mjs'), 'w').write("import './stubs.mjs';\nimport './spiel_train.mjs';\n")
print('fertig – jetzt: node start.mjs')
