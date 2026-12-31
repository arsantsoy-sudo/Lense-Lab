# Regenerate from the repository root with Python + VBMicrolensing 5.7
from VBMicrolensing import VBMicrolensing
from math import sin,cos,isfinite
from pathlib import Path
import json
v=VBMicrolensing()
v.Tol=1e-5
v.RelTol=1e-5
v.NPcrit=160
data={'q':[0.0001,0.001,0.005,0.016],'s':[0.66,1.,1.25,1.68,2.],'angles':[5.45,5.81,6.05],'curves':{},'caustics':{}}
for i,q in enumerate(data['q']):
 for j,s in enumerate(data['s']):
  data['caustics'][str(i)+str(j)]=[[[round(x,6) for x in l] for l in c] for c in v.Caustics(s,q)]
  for k,a in enumerate(data['angles']):
   grid=[]
   for n in range(-3000,3001):
    tau=n/50/41
    m=v.BinaryMag2(s,q,tau*cos(a)-.09*sin(a),tau*sin(a)+.09*cos(a),.001)
    assert isfinite(m) and m>=.99999
    grid.append(round(m,6))
   data['curves'][f'{i}{j}{k}']=grid
  print(i,j,max(grid),flush=True)
Path('assets/binary.js').write_text('const binary='+json.dumps(data,separators=(',',':'))+';')
