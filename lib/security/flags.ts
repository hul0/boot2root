import crypto from "node:crypto"

function getFlagHmacSecret(): string {
  const secret = process.env.FLAG_HMAC_SECRET
  if (!secret || secret.length < 16) {
    throw new Error(
      "FLAG_HMAC_SECRET must be configured with at least 16 characters."
    )
  }
  return secret
}

export function hashFlag(plainFlag: string): string {
  const normalized = plainFlag.trim()
  return crypto
    .createHmac("sha256", getFlagHmacSecret())
    .update(normalized, "utf8")
    .digest("hex")
}

export function verifyFlag(
  submittedFlag: string,
  storedHmacHex: string
): boolean {
  const candidateHex = hashFlag(submittedFlag)
  const candidateBuf = Buffer.from(candidateHex, "hex")
  const storedBuf = Buffer.from(storedHmacHex, "hex")

  if (candidateBuf.length !== storedBuf.length || candidateBuf.length === 0) {
    return false
  }

  return crypto.timingSafeEqual(candidateBuf, storedBuf)
}
