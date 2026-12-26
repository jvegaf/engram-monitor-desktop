export type UpdaterStatus = 'idle' | 'checking' | 'available' | 'downloading' | 'error' | 'upToDate';

export interface UpdaterState {
  status: UpdaterStatus;
  availableVersion: string | null;
  downloadProgress: number | null;
  error: string | null;
  dismissed: boolean;
}

export interface UseUpdaterResult extends UpdaterState {
  check: () => Promise<void>;
  installAndRelaunch: () => Promise<void>;
  dismiss: () => void;
}
