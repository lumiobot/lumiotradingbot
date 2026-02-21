/**
 * LUMIO — Momentum Tensor
 * General relativity → price-volume curvature prediction.
 * Mass curves spacetime. Volume curves price-space.
 * Tokens follow momentum geodesics until external forces disrupt.
 * Built by Lumio 👽
 */
import { logger } from '../../scripts/utils/logger.mjs';

export class MomentumTensor {
  constructor() { this.tensors = new Map(); }

  compute(tokenMint, history) {
    if (history.length < 10) return { signal: 'INSUFFICIENT_DATA', tensor: null };
    const p = this.normalize(history.map(h=>h.price));
    const v = this.normalize(history.map(h=>h.volume));
    const T_pp = this.autocorr(p);
    const T_vv = this.autocorr(v);
    const T_pv = this.crossCorr(p, v);
    const accel = [];
    for (let i=2;i<p.length;i++) accel.push(p[i]-2*p[i-1]+p[i-2]);
    const T_curve = accel.length ? accel.reduce((s,a)=>s+a,0)/accel.length : 0;
    const geodesic = T_pp*0.30 + T_pv*0.30 + T_vv*0.20 + T_curve*10*0.20;
    const signal = geodesic >= 0.65 ? 'POSITIVE_CURVATURE' : geodesic <= -0.40 ? 'NEGATIVE_CURVATURE' : 'FLAT_SPACE';
    if (signal !== 'FLAT_SPACE') logger.info(`[TENSOR] ${signal} on ${tokenMint.slice(0,12)} — ${geodesic.toFixed(4)}`);
    return { tokenMint, geodesic: parseFloat(geodesic.toFixed(4)), signal, tensor: { T_pp: +T_pp.toFixed(4), T_pv: +T_pv.toFixed(4), T_vv: +T_vv.toFixed(4), T_curvature: +T_curve.toFixed(6) }, timestamp: Date.now() };
  }

  normalize(arr) { const min=Math.min(...arr),r=Math.max(...arr)-min||1; return arr.map(v=>(v-min)/r); }
  autocorr(arr, lag=1) { const n=arr.length, m=arr.reduce((s,v)=>s+v,0)/n; let num=0,den=0; for(let i=0;i<n-lag;i++) num+=(arr[i]-m)*(arr[i+lag]-m); for(let i=0;i<n;i++) den+=(arr[i]-m)**2; return den?num/den:0; }
  crossCorr(a,b) { const n=Math.min(a.length,b.length),ma=a.reduce((s,v)=>s+v,0)/n,mb=b.reduce((s,v)=>s+v,0)/n; let num=0,da=0,db=0; for(let i=0;i<n;i++){num+=(a[i]-ma)*(b[i]-mb);da+=(a[i]-ma)**2;db+=(b[i]-mb)**2;} return Math.sqrt(da*db)?num/Math.sqrt(da*db):0; }
}
export default MomentumTensor;
