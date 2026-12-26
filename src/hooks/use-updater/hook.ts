import { isTauri } from '@tauri-apps/api/core';
import { relaunch } from '@tauri-apps/plugin-process';
import { check, type Update } from '@tauri-apps/plugin-updater';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { UpdaterStatus, UseUpdaterResult } from './types';

export const useUpdater = (): UseUpdaterResult => {
  const [status, setStatus] = useState<UpdaterStatus>('idle');
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const updateRef = useRef<Update | null>(null);
  const checkingRef = useRef(false);
  const didCheckRef = useRef(false);

  const checkForUpdates = useCallback(async () => {
    if (!isTauri() || checkingRef.current) {
      return;
    }

    checkingRef.current = true;
    setStatus('checking');
    setError(null);

    try {
      const update = await check();

      if (update) {
        updateRef.current = update;
        setAvailableVersion(update.version);
        setStatus('available');
        setDismissed(false);
      } else {
        updateRef.current = null;
        setAvailableVersion(null);
        setStatus('upToDate');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus('error');
    } finally {
      checkingRef.current = false;
    }
  }, []);

  const installAndRelaunch = useCallback(async () => {
    const update = updateRef.current;
    if (!update) {
      return;
    }

    setStatus('downloading');
    setError(null);
    setDownloadProgress(0);

    try {
      let downloaded = 0;
      let contentLength = 0;

      await update.downloadAndInstall((event) => {
        switch (event.event) {
          case 'Started':
            contentLength = event.data.contentLength ?? 0;
            downloaded = 0;
            setDownloadProgress(contentLength > 0 ? 0 : null);
            break;
          case 'Progress':
            downloaded += event.data.chunkLength;
            if (contentLength > 0) {
              setDownloadProgress(Math.min(100, Math.round((downloaded / contentLength) * 100)));
            }
            break;
          case 'Finished':
            setDownloadProgress(100);
            break;
        }
      });

      await relaunch();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus('error');
    }
  }, []);

  const dismiss = useCallback(() => {
    setDismissed(true);
  }, []);

  useEffect(() => {
    if (!isTauri() || didCheckRef.current) {
      return;
    }

    didCheckRef.current = true;
    void checkForUpdates();
  }, [checkForUpdates]);

  return {
    status,
    availableVersion,
    downloadProgress,
    error,
    dismissed,
    check: checkForUpdates,
    installAndRelaunch,
    dismiss
  };
};
