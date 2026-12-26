import { cn } from '@helpers/utils';
import { Download, RefreshCw, X } from 'lucide-react';
import type { FC } from 'react';
import type { UpdateBannerProps } from './types';

const UpdateBanner: FC<UpdateBannerProps> = ({
  status,
  availableVersion,
  downloadProgress,
  error,
  dismissed,
  onInstall,
  onDismiss,
  onCheck
}) => {
  if (dismissed || status === 'idle' || status === 'checking' || status === 'upToDate') {
    return null;
  }

  const canRetryInstall = status === 'error' && availableVersion !== null;

  return (
    <div
      role='status'
      aria-live='polite'
      className={cn(
        'fixed bottom-4 right-4 z-50 w-[320px] max-w-[calc(100vw-2rem)] rounded-lg border p-3 shadow-lg',
        'bg-gray-light-100 dark:bg-gray-dark-800',
        'border-gray-light-400 dark:border-gray-dark-600'
      )}
    >
      <div className='flex items-start justify-between gap-3'>
        <div className='min-w-0 flex-1'>
          {status === 'available' && (
            <>
              <p className='text-[12px] font-medium text-text-light dark:text-text-dark'>
                Update available{availableVersion ? ` · v${availableVersion}` : ''}
              </p>
              <p className='mt-0.5 text-[11px] text-gray-light-600 dark:text-gray-dark-300'>
                A new version is ready to install.
              </p>
            </>
          )}

          {status === 'downloading' && (
            <>
              <p className='text-[12px] font-medium text-text-light dark:text-text-dark'>Installing update…</p>
              <p className='mt-0.5 text-[11px] text-gray-light-600 dark:text-gray-dark-300'>
                {downloadProgress !== null ? `${downloadProgress}% downloaded` : 'Downloading…'}
              </p>
              <div className='mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-light-300 dark:bg-gray-dark-600'>
                <div
                  className='h-full rounded-full bg-accent transition-[width]'
                  style={{ width: `${downloadProgress ?? 5}%` }}
                />
              </div>
            </>
          )}

          {status === 'error' && (
            <>
              <p className='text-[12px] font-medium text-text-light dark:text-text-dark'>Update failed</p>
              <p className='mt-0.5 break-words text-[11px] text-gray-light-600 dark:text-gray-dark-300'>
                {error || 'An unexpected error occurred.'}
              </p>
            </>
          )}
        </div>

        {status !== 'downloading' && (
          <button
            type='button'
            aria-label='Dismiss update notification'
            onClick={onDismiss}
            className='shrink-0 text-gray-light-600 transition-colors hover:text-text-light dark:text-gray-dark-300 dark:hover:text-text-dark'
          >
            <X size={14} />
          </button>
        )}
      </div>

      {status === 'available' && (
        <div className='mt-3 flex items-center gap-2'>
          <button
            type='button'
            onClick={onInstall}
            className='inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-accent/20 px-3 py-1.5 text-[11px] text-accent transition-colors hover:bg-accent/30'
          >
            <Download size={12} />
            Install & relaunch
          </button>
          <button
            type='button'
            onClick={onDismiss}
            className='px-3 py-1.5 text-[11px] text-gray-light-700 transition-colors hover:underline dark:text-gray-dark-200'
          >
            Later
          </button>
        </div>
      )}

      {status === 'error' && (
        <div className='mt-3 flex items-center gap-2'>
          <button
            type='button'
            onClick={canRetryInstall ? onInstall : onCheck}
            className='inline-flex items-center gap-1.5 rounded-lg border border-gray-light-400 px-3 py-1.5 text-[11px] text-text-light transition-colors hover:bg-gray-light-200 dark:border-gray-dark-600 dark:text-text-dark dark:hover:bg-gray-dark-700'
          >
            <RefreshCw size={12} />
            Retry
          </button>
          <button
            type='button'
            onClick={onDismiss}
            className='px-3 py-1.5 text-[11px] text-gray-light-700 transition-colors hover:underline dark:text-gray-dark-200'
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

export default UpdateBanner;
