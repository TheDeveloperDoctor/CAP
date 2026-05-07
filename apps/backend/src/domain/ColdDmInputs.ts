export interface ColdDmInputs {
  readonly target: string;
  readonly platform: 'linkedin' | 'twitter' | 'email' | 'slack';
  readonly goal: 'start-conversation' | 'book-call' | 'offer-audit';
}
