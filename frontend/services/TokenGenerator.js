import * as Crypto from "expo-crypto";

class TokenGenerator {
  // Generate a unique token ID
  generateTokenId() {
    return Crypto.randomUUID();
  }

  // Create a payment token
  async createToken(amount, buyerKey, sellerKey) {
    const now = new Date();
    const expiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const token = {
      token_id: this.generateTokenId(),
      amount: amount,
      currency: "NPR",
      issued_at: now.toISOString(),
      expires_at: expiry.toISOString(),
      issuer: "bank_public_key_hash", // In real app, this comes from bank
      from: buyerKey,
      to: sellerKey,
      bank_signature: await this.generateSignature(amount, buyerKey), // Simplified
      authorization_signature: null, // Added by buyer during transfer
    };

    return token;
  }

  // Simple signature generation (in production, use real RSA)
  async generateSignature(amount, publicKey) {
    const data = `${amount}:${publicKey}:${Date.now()}`;
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      data
    );
    return hash;
  }

  // Authorize token (buyer signs it)
  async authorizeToken(token, buyerPrivateKey) {
    const authData = `${token.token_id}:${token.amount}:${token.to}`;
    const signature = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      authData + buyerPrivateKey
    );

    return {
      ...token,
      authorization_signature: signature,
    };
  }

  // Validate token structure
  validateToken(token) {
    const required = [
      "token_id",
      "amount",
      "currency",
      "issued_at",
      "expires_at",
    ];

    for (const field of required) {
      if (!token[field]) {
        return { valid: false, error: `Missing field: ${field}` };
      }
    }

    // Check if token is expired
    const expiry = new Date(token.expires_at);
    if (expiry < new Date()) {
      return { valid: false, error: "Token expired" };
    }

    return { valid: true };
  }
}

export default new TokenGenerator();
