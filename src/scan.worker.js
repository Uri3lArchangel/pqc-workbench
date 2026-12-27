import {
  scanSelectedFiles,
} from '../packages/shared/scan-engine.mjs';

self.onmessage = async (event) => {
  if (event.data?.type !== 'scan' || !Array.isArray(event.data.files)) return;

  try {
    const report = await scanSelectedFiles(event.data.files, {
      onProgress: (progress) => self.postMessage({ type: 'progress', ...progress }),
    });
    self.postMessage({
      type: 'complete',
      report,
    });
  } catch (error) {
    self.postMessage({ type: 'error', message: error instanceof Error ? error.message : 'Scan failed. No report was created.' });
  }
};
