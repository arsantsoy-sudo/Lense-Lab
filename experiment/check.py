"""Check saved predictions against the original photometry, without refitting."""
import csv, math
from pathlib import Path
root = Path(__file__).resolve().parent
with (root/'results/replay.csv').open() as f:
    rows = list(csv.DictReader(f))
raw = {p.name[:4]: p.read_text().splitlines() for p in (root/'raw').glob('*_I.pysis.mag')}
for model in ['1L1S','2L1S']:
    values = []
    window = []
    for row in rows:
        site, line = row['site'], int(row['line'])
        t, m, dm = map(float, raw[site][line-1].split())
        flux = 10**(0.4*(18-m))
        error = flux*dm*math.log(10)/2.5
        prediction = float(row['F_'+model])
        r = (flux-prediction)/error
        if t != float(row['hjd_minus_2450000']) or abs(r-float(row['residual_'+model+'_sigma']))>1e-6:
            raise ValueError((site,line))
        if site=='KMTA' and line==56:
            print(f'{model} KMTA #56: ({flux:.6f} - {prediction:.6f}) / {error:.6f} = {r:.3f}')
        values.append(r)
        if 7512 <= t < 7514:
            window.append(r)
    print('N =',len(values),'chi2 =',round(sum(r*r for r in values),2))
    print('7512 <= t < 7514: |r| > 3:',sum(abs(r)>3 for r in window),'/',len(window))
