import type { UpdaterStatus } from '@hooks/use-updater';

export interface UpdateBannerProps {
  status: UpdaterStatus;
  availableVersion: string | null;
  downloadProgress: number | null;
  error: string | null;
  dismissed: boolean;
  onInstall: () => void;
  onDismiss: () => void;
  onCheck: () => void;
}
