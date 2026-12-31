import csv,json
import numpy as np
from scipy.optimize import least_squares
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from common import OUT,SITES,SINGLE,WIDE,RHO,amplification,flux,calibrate,save_csv

def load(stem):
    if not (OUT/(stem+'.csv')).is_file():
        raise SystemExit('First run step_02_clean.py')
    with (OUT/(stem+'.csv')).open(encoding='utf-8') as f:
        rows=list(csv.reader(f))[1:]
    data={}
    for site in SITES:
        lines,t,m,e=np.array([r[1:] for r in rows if r[0]==site],float).T
        data[site]=(t,*flux(m,e),lines.astype(int))
    return data

def evaluate(p, data):
    residuals,coeffs=[],{}
    for key,(t,f,err,_) in data.items():
        b,r=calibrate(amplification(t,p),f,err)
        coeffs[key]=b.tolist()
        residuals.extend(r)
    return np.asarray(residuals),coeffs

def fit(data, binary):
    low=[7503.,.02,12.]
    high=[7509.,.5,85.]
    if binary:
        low += [1.43,.004,5.55]
        high += [1.95,.035,6.1]
    p0=WIDE if binary else SINGLE
    opt=least_squares(lambda p:evaluate(p,data)[0],p0,bounds=(low,high),
                      x_scale='jac',max_nfev=150,diff_step=1e-7)
    if not opt.success:
        raise RuntimeError(opt.message)
    r,coeff=evaluate(opt.x,data)
    if min(v[0] for v in coeff.values())<=0:
        raise ValueError('Negative source flux')
    return dict(params=opt.x.tolist(),chi2=float(r@r),dof=len(r)-len(p0)-6,
                site_Fs_Fb=coeff,near_bound=bool(np.any(opt.active_mask)))

summary={'event':'KMT-2016-BLG-1397','rho_assumed':RHO,'reference':'arXiv:1810.10792, Table 1',
         'parameter_order':['t0','u0','tE','s','q','alpha_rad'],'wide_table':WIDE,'single_table':SINGLE}
for stem in ['valid','clean']:
    data=load(stem)
    one,two=fit(data,False),fit(data,True)
    delta=one['chi2']-two['chi2']
    summary[stem]=dict(single=one,wide=two,delta_chi2=delta)
    print(stem,'chi2 1L1S, 2L1S, delta:',np.round([one['chi2'],two['chi2'],delta],2))
    print('1L1S',np.round(one['params'],5),'2L1S',np.round(two['params'],5))
(OUT/'summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')

plt.rcParams.update({'text.color':'#142c45','axes.labelcolor':'#142c45','xtick.color':'#435a70','ytick.color':'#435a70','axes.edgecolor':'#b3c3d1','axes.spines.top':False,'axes.spines.right':False,'axes.titleweight':'bold','axes.titlepad':12})
fig,axes=plt.subplots(3,2,figsize=(13,8),height_ratios=[2.8,1,1],sharex='col',layout='constrained')
colors=['#356abc','#aa3f26','#128276']
out=[]
for k,(site,(t,f,err,lines)) in enumerate(data.items()):
    fs,fb=two['site_Fs_Fb'][site]
    aobs=(f-fb)/fs
    predictions=[]
    for model in [one,two]:
        scale,bg=model['site_Fs_Fb'][site]
        predictions.append(scale*amplification(t,model['params'])+bg)
    r1,r2=[(f-pred)/err for pred in predictions]
    out.extend(zip([site]*len(t),lines,t,f,err,aobs,err/fs,*predictions,r1,r2))
    for j in range(2):
        axes[0,j].errorbar(t,aobs,yerr=err/fs,fmt='.',ms=3.5,lw=.65,alpha=.79,color=colors[k],label=site)
        for i,r in enumerate([r1,r2],1):
            axes[i,j].scatter(t,r,s=7,alpha=.8,color=colors[k])

        grid=np.linspace(*( (7438,7683) if not j else (7497,7524) ),2401)
        a,b=one['site_Fs_Fb'][site]
        axes[0,j].plot(grid,(a*amplification(grid,one['params'])+b-fb)/fs,
                       '--',color=colors[k],lw=1,label=None)
for j,(lo,hi) in enumerate([(7438,7683),(7497,7524)]):
    grid=np.linspace(lo,hi,2401)
    axes[0,j].plot(grid,amplification(grid,two['params']),color='#102037',lw=1.8,label='2L1S')
    axes[0,j].plot([],[],'--',lw=1,color='gray',label='1L1S')
    axes[0,j].set_title(['2016 season  /  I band','Peak region  /  anomaly near 7513'][j])
    for ax in axes[:,j]:
        ax.set_xlim(lo,hi)
        ax.axvspan(7511,7515,color='#edaf36',alpha=.17)
        ax.grid(alpha=.18)
    for ax in axes[1:,j]:
        ax.axhline(0,c='black',lw=.8)
    axes[2,j].set_xlabel('HJD − 2 450 000, days')
axes[0,0].set_ylabel('Magnification (2L1S scale)')
axes[1,0].set_ylabel('1L1S · residual / σ')
axes[2,0].set_ylabel('2L1S · residual / σ')
for ax in axes[1:].flat:
    ax.set_ylim(-11,12)
axes[0,0].legend(ncol=2,fontsize=9)
fig.suptitle('KMT-2016-BLG-1397   /   KMTNet · KASI    —    Local fits based on Zang et al. (2018)',fontsize=15)
fig.savefig(OUT/'replay.png',dpi=180)
save_csv('replay.csv',['site','line','hjd_minus_2450000','F','F_err','A_on_wide_scale','A_err','F_1L1S','F_2L1S','residual_1L1S_sigma','residual_2L1S_sigma'],out)
print('Results:',OUT)
