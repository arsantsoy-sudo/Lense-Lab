# LenseLab
### Gravitational Microlensing Simulator and Light Curve Analysis

**Author:** Arsan Tsoy

[Interactive Simulator](https://arsantsoy-sudo.github.io/Lense-Lab/index.html) · [KMTNet Observations](https://arsantsoy-sudo.github.io/Lense-Lab/index.html#kmtnet) · [한국어](README.ko.md)

---

## About the Project

**LenseLab** is an interactive simulator for exploring gravitational microlensing. You can follow the paths of light around a star, change the position of a planet and see how the brightness of a distant background star changes over time.

I built LenseLab to connect two views of the same event. The diagram shows where the source and the lens are in the sky. The light curve shows what a telescope would measure.

**Try it in the simulator.** Open **Star + planet**, select **Difference** and change the mass ratio from 0.016 to 0.001. Keep the separation and angle fixed. Which part of the curve changes most?

Open **KMTNet** to compare both models with real observations. The viewer works in your browser without installing Python.

## Research Question

**Where does the single-lens model miss a feature in the light curve of KMT-2016-BLG-1397?**

The [experiment](experiment/README.md) compares two models of the same event.

- **1L1S** — one lens and one background source.
- **2L1S** — two lensing masses and one background source. Here I tested the published wide star–planet solution.

## Dataset

The [Korea Microlensing Telescope Network (KMTNet)](https://kmtnet.kasi.re.kr/ulens/) recorded the event in 2016. The analysis uses 942 I-band measurements from three observatories in Australia, Chile and South Africa. After filtering, 890 measurements remained.

## How LenseLab Works

**1. Simulating the light curve**

The simulator shows how the light paths and the brightness of the source change as the lens moves across the line of sight. In **Star + planet**, you can vary the planet-to-star mass ratio, projected separation and trajectory angle across 60 precomputed configurations.

**2. Fitting the observations**

The Python scripts convert the measured magnitudes to flux and fit both models to the same observations. Each telescope has its own source and background flux estimates.

**3. Comparing the residuals**

For each measurement, the script subtracts the predicted flux from the observed flux and divides by the measurement uncertainty. This makes it easier to see where several observations differ from the model in the same direction.

## Results

<img width="1100" alt="KMT-2016-BLG-1397 light curve and normalized residuals for the single and binary lens fits" src="figures/KMT-2016-BLG-1397.png" />

The most interesting part of the curve is on the **falling side of the peak**. Around day 7513, several telescopes recorded more light than the single-lens model predicted. The difference is easiest to see in the middle and bottom panels on the right.

| Model | Observations | Einstein crossing time | χ² | χ² / dof |
|---|---:|---:|---:|---:|
| 1L1S | 890 | 28.13 days | 3671.52 | 4.17 |
| 2L1S | 890 | 40.11 days | 2608.53 | 2.97 |

The wide 2L1S fit reduced χ² by **1062.99**. The fitted mass ratio also changed from 0.0100 to 0.0158 when 52 measurements were excluded. The [experiment notes](experiment/README.md#results) show both runs so you can see how the selection affected the fit.

This is a partial reproduction of [Zang et al. (2018)](https://arxiv.org/abs/1810.10792). I used their published parameters as starting values and already knew the anomaly interval. The experiment does not establish an independent discovery.

## Repository Guide

| Location | Contents |
|---|---|
| [`assets/`](assets/) | Simulator, translations and precomputed light curves |
| [`experiment/`](experiment/README.md) | Python scripts, filtering criteria and a worked example |
| [`figures/`](figures/) | Light curve and residual plots |
| [`requirements.txt`](requirements.txt) | Python dependencies |

## Getting Started

[Open LenseLab](https://arsantsoy-sudo.github.io/Lense-Lab/index.html) in English, [한국어](https://arsantsoy-sudo.github.io/Lense-Lab/ko.html) or [Русский](https://arsantsoy-sudo.github.io/Lense-Lab/ru.html). To try the simulator offline, download the repository and open `index.html`.

To reproduce the KMTNet analysis with Python 3.11 or 3.12, run the following commands.

```bash
git clone https://github.com/arsantsoy-sudo/Lense-Lab.git
cd Lense-Lab
python -m pip install -r requirements.txt
python experiment/run_all.py
python experiment/check.py
```

The first run downloads the photometry from KASI. The scripts save the fitted curves, observation log and numerical results in `experiment/results/`.

## Data Sources

- [Zang et al. (2018), AJ 156, 236](https://arxiv.org/abs/1810.10792) — Figure 1 and Table 1
- [KMTNet / KASI photometry archive](https://kmtnet.kasi.re.kr/ulens/kmtnet_data_archive/webpages/Zang_et_al_2018_AJ_156_236.html)
- [VBMicrolensing](https://github.com/valboz/VBMicrolensing) — binary-lens calculations
- [Observatory acknowledgements](experiment/README.md#references-and-acknowledgements)
