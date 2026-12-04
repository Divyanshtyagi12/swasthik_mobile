export interface AuthUser {
  uid: string;
  displayName: string | null;
  getIdToken: () => Promise<string>;
}

export interface OtpConfirmation {
  confirm: (code: string) => Promise<void>;
}
