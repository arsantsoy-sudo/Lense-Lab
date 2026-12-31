# KMT-2016-BLG-1397 · Reproduction notes

[English overview](../README.md) · [한국어](../README.ko.md) · [Figure](../figures/KMT-2016-BLG-1397.png) · [Reference results](reference.json)

## Source and procedure

1. Run `python experiment/run_all.py` from the project root after installing the [requirements](../requirements.txt). For an offline rerun, place the original `Zang_et_al_2018_AJ_156_236_data.tar.gz` in `experiment/raw/`. [Download script](step_01_download.py) verifies the archive checksum and extracts the three I-band files. Raw observations are excluded from this repository.
2. [Screen measurements](step_02_clean.py). HJD′ = HJD − 2,450,000 in days. Convert magnitude I to relative flux F = 10^(0.4(18 − I)) with σF = 0.4 ln(10) F σI. Fit source and blend fluxes separately for each site using robust regression at the published starting parameters. Reject KMTC measurements in [7545, 7546) and measurements more than 35 days from 7506.5 if both absolute normalized residuals exceed 5. The camera window removed zero rows. The second rule removed 34 KMTA, 10 KMTC and 8 KMTS points. This model-dependent cut uses prior information.
3. [Fit both samples](step_03_replay.py). Minimize squared residuals with bounded SciPy least squares. For each site fit F = Fs A(t) + Fb using weighted linear least squares at each step. The single lens uses a point source. The wide binary uses [VBMicrolensing](https://github.com/valboz/VBMicrolensing) with fixed uniform source radius ρ = 0.001 in Einstein units. Fit t₀, u₀, tᴇ and, for 2L1S, s, q and α in radians. See [initial values and equations](common.py).
4. Read `results/replay.png` and `results/summary.json`. The upper panels share the 2L1S flux calibration. Each point below represents (observed flux − fitted flux) / σF. The highlighted time interval was chosen after consulting the published event. Both fits use identical observations within each sample.

| Sample | N | χ² (1L1S) | χ² (2L1S) | Δχ² | q | tᴇ (2L1S, days) |
|---|---:|---:|---:|---:|---:|---:|
| All valid | 942 | 13739.75 | 12753.51 | 986.24 | 0.0100 | 45.15 |
| Filtered | 890 | 3671.52 | 2608.53 | 1062.99 | 0.0158 | 40.11 |

The solutions are local. A competing binary-source model, close configurations, parallax and uncertainty rescaling were not tested. Δχ² alone does not establish a planet. The fit is distinct from the authors’ analysis.

## Check one exposure

Run `python experiment/check.py` after fitting. It recalculates the measured flux and residuals from the original magnitudes and saved predictions. At HJD′ 7513.09001 (KMTA row 56), the normalized residual changes from +4.324 to +0.063. The script also checks the narrower interval [7512, 7514) inside the highlighted band.

## Simulator

The separate [grid generator](curves.py) uses 4 mass ratios, 5 separations and 3 trajectory angles. Run `python experiment/curves.py` from the root only to rebuild `assets/binary.js`. This overwrites the simulation grid. It does not change the observation figure.

## References and acknowledgements

- [Zang et al. (2018), AJ 156, 236](https://arxiv.org/abs/1810.10792), Table 1 and Figure 1. [KASI photometry archive](https://kmtnet.kasi.re.kr/ulens/kmtnet_data_archive/webpages/Zang_et_al_2018_AJ_156_236.html).
- Kim et al. (2016), JKAS 49, 37. [KMTNet acknowledgements](https://kmtnet.kasi.re.kr/ulens/kmtnet_data_archive/webpages/acknowledgments.html).

This research has made use of the KMTNet system operated by the Korea Astronomy and Space Science Institute (KASI) and the data were obtained at three host sites of CTIO in Chile, SAAO in South Africa, and SSO in Australia.
