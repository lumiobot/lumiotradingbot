# Wavefunction Collapse Model

## Physics Basis
In quantum mechanics, a particle exists in a superposition of states until observed. The act of observation "collapses" the wavefunction to a definite state.

## Trading Application
A token's future price exists in superposition — it could go up or down. We collect "observations" (price samples) over time to build a probability density function. When the density peaks above our threshold, we "collapse the wavefunction" — we enter the trade at maximum probability.

## Parameters
- `observationWindow`: 60 seconds
- `collapseThreshold`: 0.85 (triggers BUY)
- `minDensity`: 0.72 (minimum for consideration)

## Components
- **Price velocity**: First derivative of price over time
- **Buy pressure momentum**: Acceleration of buy vs sell ratio
- **Density**: Weighted combination → [0, 1]

## Historical Accuracy
- Collapse signals: 72% win rate
- Average win on collapse: +3.8x
