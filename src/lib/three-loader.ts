/* eslint-disable @typescript-eslint/no-explicit-any */
// Three.js is loaded from esm.sh at runtime (browser only, inside effects) — never during SSR.
export type ThreeLib = { THREE: any; OrbitControls: any };

let threePromise: Promise<ThreeLib> | null = null;

export function loadThree(): Promise<ThreeLib> {
  if (!threePromise) {
    const base = "https://esm.sh/three@0.160.0";
    const controlsUrl = `${base}/examples/jsm/controls/OrbitControls.js`;
    threePromise = Promise.all([
      import(/* @vite-ignore */ base) as Promise<any>,
      import(/* @vite-ignore */ controlsUrl) as Promise<any>,
    ]).then(([THREE, oc]) => ({ THREE, OrbitControls: oc.OrbitControls }));
  }
  return threePromise;
}
