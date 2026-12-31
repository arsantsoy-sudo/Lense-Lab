# LenseLab

[한국어](README.ko.md) · [Experiment notes](experiment/README.md) · [English figure](figures/KMT-2016-BLG-1397.png)

**Arsan Tsoy · Astana, Kazakhstan**  
A student study of gravitational microlensing. How much of the structure just after the peak of KMT-2016-BLG-1397 can a single lens explain?

![KMTNet I-band photometry with single- and binary-lens fits and their normalized residuals](figures/KMT-2016-BLG-1397.png)

The shaded interval marks a known anomaly. Near day 7513 the single-lens model underpredicts the flux at multiple observatories. A wide binary lens fits this part of the light curve more closely.

| Local fit · 890 observations | χ² | χ² / dof | Einstein time |
| --- | ---: | ---: | ---: |
| Single lens, one source (1L1S) | 3671.52 | 4.17 | 28.13 days |
| Binary lens, one source (2L1S) | 2608.53 | 2.97 | 40.11 days |

This is a **partial reproduction** of [Zang et al. (2018), AJ 156, 236](https://arxiv.org/abs/1810.10792), initialized from Table 1. Only the wide solution was explored. Filtering 52 of 942 measurements shifted the fitted mass ratio from 0.0100 to 0.0158. The size of this shift and the remaining scatter limit the interpretation.

## Explore or reproduce

Open `index.html` locally with its adjacent folders. Switch between English, Korean and Russian and compare 60 simulated binary-lens configurations. These illustrations are separate from the fitted data.

To repeat the analysis, run the following from the repository root in a Python 3.11 or 3.12 environment.

```sh
python -m pip install -r requirements.txt
python experiment/run_all.py
```

The script downloads the [KMTNet photometry](https://kmtnet.kasi.re.kr/ulens/kmtnet_data_archive/webpages/Zang_et_al_2018_AJ_156_236.html) and writes a new figure, audit and fit results to `experiment/results/`. See [methods and acknowledgements](experiment/README.md) for the cuts, physical assumptions and numerical checks.

Open **KMTNet** in the original simulator for the interactive observation viewer, site filters and English figure. The language menu offers English, Korean and Russian. The viewer starts with derived plot coordinates from the reference fit. You can also import your own replay.csv.
