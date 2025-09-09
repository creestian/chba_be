import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { logger } from './logger';

interface TokenPayload {
  userId: string;
  isPremium: boolean;
  type: 'access' | 'refresh';
}

class CryptoUtils {
  private jwtSecret: string;
  private refreshSecret: string;

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
    this.refreshSecret = process.env.REFRESH_SECRET || 'your-super-secret-refresh-key';

    if (process.env.NODE_ENV === 'production' && 
        (this.jwtSecret === 'your-super-secret-jwt-key' || this.refreshSecret === 'your-super-secret-refresh-key')) {
      logger.error('Default secrets detected in production environment');
      throw new Error('JWT secrets must be configured for production');
    }
  }

  // JWT Token Operations
  generateAccessToken(payload: Omit<TokenPayload, 'type'>): string {
    return jwt.sign(
      { ...payload, type: 'access' },
      this.jwtSecret,
      { expiresIn: '15m' } // Short-lived access token
    );
  }

  generateRefreshToken(payload: Omit<TokenPayload, 'type'>): string {
    return jwt.sign(
      { ...payload, type: 'refresh' },
      this.refreshSecret,
      { expiresIn: '7d' } // Longer-lived refresh token
    );
  }

  verifyAccessToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as TokenPayload;
      if (decoded.type !== 'access') {
        throw new Error('Invalid token type');
      }
      return decoded;
    } catch (error) {
      logger.warn('Access token verification failed:', error);
      throw new Error('Invalid access token');
    }
  }

  verifyRefreshToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.refreshSecret) as TokenPayload;
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }
      return decoded;
    } catch (error) {
      logger.warn('Refresh token verification failed:', error);
      throw new Error('Invalid refresh token');
    }
  }

  // Generate secure random token for API keys or sessions
  generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  // Password hashing (for future admin/user accounts)
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  // HMAC signature for webhook verification
  generateHMAC(data: string, secret?: string): string {
    const key = secret || this.jwtSecret;
    return crypto.createHmac('sha256', key).update(data).digest('hex');
  }

  verifyHMAC(data: string, signature: string, secret?: string): boolean {
    const key = secret || this.jwtSecret;
    const expectedSignature = this.generateHMAC(data, key);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }

  // Encrypt sensitive data (for database storage)
  encrypt(text: string): { encrypted: string; iv: string } {
    const algorithm = 'aes-256-cbc';
    const key = crypto.createHash('sha256').update(this.jwtSecret).digest();
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipher(algorithm, key);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return {
      encrypted,
      iv: iv.toString('hex')
    };
  }

  decrypt(encrypted: string, ivHex: string): string {
    const algorithm = 'aes-256-cbc';
    const key = crypto.createHash('sha256').update(this.jwtSecret).digest();
    const iv = Buffer.from(ivHex, 'hex');
    
    const decipher = crypto.createDecipher(algorithm, key);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  // Generate anonymous user ID
  generateAnonymousUserId(): string {
    const timestamp = Date.now().toString(36);
    const randomPart = crypto.randomBytes(8).toString('hex');
    return `anon_${timestamp}_${randomPart}`;
  }
}

export const cryptoUtils = new CryptoUtils();