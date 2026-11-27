/** Attend le délai indiqué — simule la latence réseau des API maquettes. */
export function attendre(delai: number): Promise<void> {
  return new Promise((resoudre) => setTimeout(resoudre, delai))
}