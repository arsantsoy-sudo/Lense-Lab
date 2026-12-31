from pathlib import Path
import csv
import numpy as np
from scipy.optimize import least_squares
from VBMicrolensing import VBMicrolensing

ROOT = Path(__file__).resolve().parent
RAW, OUT = ROOT / 'raw', ROOT / 'results'
OUT.mkdir(exist_ok=True)
SITES = ['KMTA', 'KMTC', 'KMTS']

SINGLE = [7506.04, 0.18, 28.]
WIDE = [7506.5, 0.090, 41., 1.68, 0.016, 5.81]
RHO = 0.001
vb = VBMicrolensing()
vb.Tol = 1e-5

def amplification(t, p):
    t0, u0, te = p[:3]
    tau = (np.asarray(t) - t0) / te
    if len(p) == 3:
        u = np.hypot(tau, u0)
        return (u*u + 2) / (u * np.hypot(u, 2))
    s, q, alpha = p[3:]
    x = tau*np.cos(alpha) - u0*np.sin(alpha)
    y = tau*np.sin(alpha) + u0*np.cos(alpha)
    return np.array([vb.BinaryMag2(s,q,float(X),float(Y),RHO) for X,Y in zip(x,y)])

def flux(m, err):
    f = 10**(0.4*(18-m))
    return f, f*err*np.log(10)/2.5

def calibrate(a, f, sigma, robust=False):

    design = np.column_stack([a, np.ones(len(a))]) / sigma[:,None]
    target = f/sigma
    coeff = np.linalg.lstsq(design, target, rcond=None)[0]
    if robust:
        coeff = least_squares(lambda b: design@b-target, coeff, loss='soft_l1', f_scale=2).x
    return coeff, target - design@coeff

def save_csv(name, columns, rows):
    with (OUT/name).open('w', newline='', encoding='utf-8') as file:
        w = csv.writer(file)
        w.writerow(columns)
        w.writerows(rows)
