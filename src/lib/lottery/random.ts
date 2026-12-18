
export function secureRandomInt(max: number): number {
  if (
    !Number.isSafeInteger(max) ||
    max <= 0 ||
    max > 2 ** 32
  ) {
    throw new Error("Limite aleatório inválido.")
  }

  const range = 2 ** 32
  const limit = range - (range % max)
  const buffer = new Uint32Array(1)

  do {
    globalThis.crypto.getRandomValues(buffer)
  } while (buffer[0] >= limit)

  return buffer[0] % max
}

export function shuffleNumbers(
  numbers: number[]
): number[] {
  const copy = [...numbers]

  for (let i = copy.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1)

    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }

  return copy
}
