import argon2 from 'argon2';

export class PasswordHasher {
  private readonly options: argon2.Options;

  constructor(options?: argon2.Options) {
    this.options = options ?? {
      type: argon2.argon2id,
      memoryCost: 19_456,
      timeCost: 2,
      parallelism: 1,
    };
  }

  public hash(plain: string): Promise<string> {
    return argon2.hash(plain, this.options);
  }

  public async verify(hash: string, plain: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plain);
    } catch {
      return false;
    }
  }
}
