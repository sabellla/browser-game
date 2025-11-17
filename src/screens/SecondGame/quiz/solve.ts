// naive Gaussian elimination for small systems (n <= 3 is fine)
export function solveLinear(Ain: number[][], bin: number[]): number[] {
    const n = Ain[0].length;
    // clone augmented matrix
    const M = Ain.map((row, i) => [...row, bin[i] ?? 0]);
  
    for (let col = 0; col < n; col++) {
      // pivot
      let piv = col;
      for (let r = col + 1; r < M.length; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      }
      if (Math.abs(M[piv][col]) < 1e-12) throw new Error("Singular / underdetermined");
  
      // swap
      [M[col], M[piv]] = [M[piv], M[col]];
  
      // normalize pivot row
      const f = M[col][col];
      for (let c = col; c <= n; c++) M[col][c] /= f;
  
      // eliminate others
      for (let r = 0; r < M.length; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
      }
    }
    // read solution
    return Array.from({ length: n }, (_, i) => M[i][n]);
  }
  
  export function withinTol(a: number[], b: number[], tol = 1e-3): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > tol) return false;
    return true;
  }
  