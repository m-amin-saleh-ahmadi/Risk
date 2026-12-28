# Risk Learning Integration

The Risk site consumes the shared M.A.S.A. Learning Singularity profile at `data/learning-profile.json`.

## Statistical learning available to each Risk module

- Ridge regression and binary logistic regression baselines
- Regression diagnostics (bias, MAE, RMSE and R²)
- Gaussian negative log-likelihood and uncertainty intervals
- Conformal calibration and train/evaluation leakage guards
- EWMA process monitoring
- Z-score anomaly screening
- Rolling-mean forecasting baseline

These methods are reusable primitives. A module must still provide a reviewed feature definition, labelled or observed data, split strategy, calibration and evaluation before its outputs are treated as predictions.

## Physics-informed pathways

- Hazard frequency: shallow-water physics routing where the hazard is hydraulic/flood flow and the required boundary/initial conditions exist.
- Fragility and vulnerability: linear-elastic and 1-D wave-equation pathways for bounded structural-response problems with measured material, geometry, loading and support conditions.

The other modules—loss and uncertainty, cascading risk, and mitigation decision—remain statistical, causal, network-based or optimization-based. They are not forced into artificial PDEs.

## Validation and governance

The physics plugins are residual operators tested with manufactured solutions in the shared Python/PyTorch engine. This is code-level verification, not field validation. The repository currently has no trained Risk-specific weights or approved project dataset. No automatic model promotion or engineering approval is enabled. Every deployed model requires an independent holdout, uncertainty calibration, domain-shift checks, a trusted solver or field benchmark and expert sign-off.

Model outputs must preserve source provenance, units, assumptions, uncertainty, profile version and validation status through the shared result contract.
