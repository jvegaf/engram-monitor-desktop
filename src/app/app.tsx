import queryClient from '@config/react-query';
import { useTheme } from '@hooks/use-theme';
import { useUpdater } from '@hooks/use-updater';
import { UpdateBanner } from '@molecules/update-banner';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import Router from './Router';

const App = () => {
  useTheme();
  const { status, availableVersion, downloadProgress, error, dismissed, check, installAndRelaunch, dismiss } =
    useUpdater();

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={Router} />
      <UpdateBanner
        status={status}
        availableVersion={availableVersion}
        downloadProgress={downloadProgress}
        error={error}
        dismissed={dismissed}
        onInstall={installAndRelaunch}
        onDismiss={dismiss}
        onCheck={check}
      />
    </QueryClientProvider>
  );
};

export default App;
