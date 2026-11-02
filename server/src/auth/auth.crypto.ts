import { createHash, randomBytes } from 'node:crypto';
import * as argon2 from 'argon2';

/**
 * Argon2id parameters following OWASP guidance (memory 19 MiB, 2 passes, 1 lane).
 * Changing these only affects new hashes; existing hashes keep their own parameters.
 */
/** Hashes a password with Argon2id. The plain password is never stored. */
export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

/** Checks a password against a stored Argon2id hash. Returns false instead of throwing on a bad hash. */
export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

/**
 * Creates a random, single-use token. The raw token goes to the member (in a link or cookie);
 * only its SHA-256 hash is stored, so a database leak cannot be used to log in.
 */
export function createOpaqueToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: hashToken(token) };
}

/** SHA-256 of a token, hex encoded. Tokens are high-entropy, so a fast hash is appropriate here. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
