# Momentum Tensor Model

## Physics Basis
In general relativity, the stress-energy tensor describes how mass-energy curves spacetime. Objects follow geodesics (shortest paths) through curved space.

## Trading Application
Volume "curves" price-space. When volume confirms price movement, the price-volume manifold curves in a predictable direction. Tokens follow momentum geodesics until external forces (whale dumps, rugs) disrupt.

## Tensor Components
- `T_pp`: Price autocorrelation (trend persistence)
- `T_vv`: Volume autocorrelation (volume trend)
- `T_pv`: Price-volume cross-correlation (volume confirming price)
- `T_curvature`: Second derivative of price (acceleration)

## Geodesic Score
Weighted combination of tensor components → [-1, 1]
- `> 0.65`: POSITIVE_CURVATURE (bullish)
- `< -0.40`: NEGATIVE_CURVATURE (bearish)
- Between: FLAT_SPACE (no signal)
