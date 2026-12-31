import numpy as np
from common import RAW, OUT, SITES, SINGLE, WIDE, amplification, flux, calibrate, save_csv

log, clean, valid = [], [], []
for site in SITES:
    rows = []
    path = RAW/(site+'_I.pysis.mag')
    if not path.exists():
        raise SystemExit('First run step_01_download.py')
    for line_id, line in enumerate(path.read_text('ascii').splitlines(), 1):
        if not line.strip() or line.startswith('#'):
            continue
        try:
            t,m,e = map(float,line.split())
        except ValueError as exc:
            raise ValueError(f'{site}, line {line_id}: unexpected format') from exc
        if not np.isfinite([t,m,e]).all() or e<=0:
            log.append([site,line_id,t,m,e,'invalid','',''])
            continue
        rows.append((line_id,t,m,e))
    ids,t,m,e = np.array(sorted(rows,key=lambda r:r[1])).T
    f,sigma = flux(m,e)
    r1,r2 = [calibrate(amplification(t,p),f,sigma,robust=True)[1] for p in (SINGLE,WIDE)]
    reasons = []
    for j in range(len(t)):
        reason = 'keep'
        if site=='KMTC' and 7545 <= t[j] < 7546:
            reason = 'KMTC_camera_7545'
        elif abs(t[j]-WIDE[0])>35 and min(abs(r1[j]),abs(r2[j]))>5:
            reason = 'wing_both_over_5sigma'
        row = [site,int(ids[j]),t[j],m[j],e[j]]
        log.append(row+[reason,r1[j],r2[j]])
        valid.append(row)
        if reason=='keep':
            clean.append(row)
        reasons.append(reason)
    print(site,len(rows),'->',reasons.count('keep'), 'camera:',reasons.count('KMTC_camera_7545'))
cols=['site','line','hjd_minus_2450000','I_mag','error_mag']
save_csv('audit.csv',cols+['reason','residual_PSPL_sigma','residual_wide_sigma'],log)
save_csv('valid.csv',cols,valid)
save_csv('clean.csv',cols,clean)
print('Rows before and after cuts:',len(valid),len(clean),'Folder:',OUT)
