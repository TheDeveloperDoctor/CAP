export interface ProposalInputs {
  readonly jobDescription: string;
  readonly platform: 'upwork' | 'linkedin' | 'email' | 'other';
  readonly tone: 'senior-direct' | 'consultative' | 'concise';
}
