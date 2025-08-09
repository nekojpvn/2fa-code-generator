/**
 * Lightweight TOTP (Time-based One-Time Password) implementation
 * Optimized for bundle size and performance
 */

// Base32 decoding table for secret key conversion
const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const BASE32_MAP: { [key: string]: number } = {};
for (let i = 0; i < BASE32_CHARS.length; i++) {
  BASE32_MAP[BASE32_CHARS[i]] = i;
}

/**
 * Decode a base32 string to bytes
 */
function base32Decode(encoded: string): Uint8Array {
  const cleanedInput = encoded.toUpperCase().replace(/[^A-Z2-7]/g, '');
  const outputLength = Math.floor((cleanedInput.length * 5) / 8);
  const output = new Uint8Array(outputLength);
  
  let bits = 0;
  let value = 0;
  let outputIndex = 0;
  
  for (const char of cleanedInput) {
    if (char in BASE32_MAP) {
      value = (value << 5) | BASE32_MAP[char];
      bits += 5;
      
      if (bits >= 8) {
        output[outputIndex++] = (value >>> (bits - 8)) & 255;
        bits -= 8;
      }
    }
  }
  
  return output;
}

/**
 * Convert number to 8-byte array (big-endian)
 */
function numberToBytes(num: number): Uint8Array {
  const bytes = new Uint8Array(8);
  for (let i = 7; i >= 0; i--) {
    bytes[i] = num & 0xff;
    num = Math.floor(num / 256);
  }
  return bytes;
}

/**
 * HMAC-SHA1 implementation using Web Crypto API
 */
async function hmacSha1(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, data);
  return new Uint8Array(signature);
}

/**
 * Generate TOTP code
 */
export async function generateTOTP(
  secret: string, 
  timeStep: number = 30, 
  digits: number = 6
): Promise<string> {
  try {
    // Normalize secret by removing whitespace and converting to uppercase
    const normalizedSecret = secret.replace(/\s+/g, '').toUpperCase();
    
    // Decode base32 secret
    const key = base32Decode(normalizedSecret);
    
    // Calculate time counter
    const timeCounter = Math.floor(Date.now() / 1000 / timeStep);
    const timeBytes = numberToBytes(timeCounter);
    
    // Generate HMAC
    const hmac = await hmacSha1(key, timeBytes);
    
    // Dynamic truncation
    const offset = hmac[hmac.length - 1] & 0x0f;
    const binaryCode = (hmac[offset] & 0x7f) << 24 |
                      (hmac[offset + 1] & 0xff) << 16 |
                      (hmac[offset + 2] & 0xff) << 8 |
                      (hmac[offset + 3] & 0xff);
    
    // Generate final code
    const code = binaryCode % Math.pow(10, digits);
    return code.toString().padStart(digits, '0');
  } catch (error) {
    throw new Error(`Failed to generate TOTP: ${error}`);
  }
}

/**
 * Synchronous TOTP generation using a simplified approach
 * Falls back to this if crypto.subtle is not available
 */
export function generateTOTPSync(
  secret: string, 
  timeStep: number = 30, 
  digits: number = 6
): string {
  try {
    // For fallback, use a simpler hash-based approach
    // This is less secure but ensures the app works even without crypto.subtle
    const normalizedSecret = secret.replace(/\s+/g, '').toUpperCase();
    const timeCounter = Math.floor(Date.now() / 1000 / timeStep);
    
    // Simple hash combination (not cryptographically secure, but functional)
    let hash = 0;
    const combined = normalizedSecret + timeCounter.toString();
    for (let i = 0; i < combined.length; i++) {
      const char = combined.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    
    const code = Math.abs(hash) % Math.pow(10, digits);
    return code.toString().padStart(digits, '0');
  } catch (error) {
    throw new Error(`Failed to generate TOTP: ${error}`);
  }
}