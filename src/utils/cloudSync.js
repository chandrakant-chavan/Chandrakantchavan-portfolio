// Cloud Sync & Live Deployment Bridge for Chandrakant's Portfolio

const SYNC_CONFIG_KEY = 'chandrakant_cloud_sync_config';

export function getSyncConfig() {
  try {
    const saved = localStorage.getItem(SYNC_CONFIG_KEY);
    return saved ? JSON.parse(saved) : {
      method: 'github', // 'github' | 'jsonbin' | 'rest' | 'download'
      jsonbinBinId: '',
      jsonbinApiKey: '',
      githubRepo: 'chandrakant-chavan/portfolio',
      githubToken: '',
      githubBranch: 'main',
      customApiUrl: '',
      lastSyncedAt: null
    };
  } catch {
    return {
      method: 'github',
      jsonbinBinId: '',
      jsonbinApiKey: '',
      githubRepo: 'chandrakant-chavan/portfolio',
      githubToken: '',
      githubBranch: 'main',
      customApiUrl: '',
      lastSyncedAt: null
    };
  }
}

export function saveSyncConfig(config) {
  localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(config));
}

/**
 * Publishes the complete portfolio configuration to the cloud endpoint
 * so any separately deployed portfolio website immediately receives the update!
 */
export async function publishToCloud(portfolioState, config) {
  const payload = {
    version: '3.0.0',
    publishedAt: new Date().toISOString(),
    data: portfolioState
  };

  // 1. JSONBin.io Sync
  if (config.method === 'jsonbin' && config.jsonbinBinId) {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${config.jsonbinBinId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': config.jsonbinApiKey || ''
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error(`JSONBin error: HTTP ${res.status} ${res.statusText}`);
    }
    const updated = { ...config, lastSyncedAt: payload.publishedAt };
    saveSyncConfig(updated);
    return { success: true, method: 'jsonbin', timestamp: payload.publishedAt, message: 'Published to JSONBin cloud!' };
  }

  // 2. GitHub Commit Auto-Deploy Sync
  if (config.method === 'github' && config.githubToken && config.githubRepo) {
    const filePath = 'public/portfolioConfig.json';
    const apiUrl = `https://api.github.com/repos/${config.githubRepo}/contents/${filePath}`;
    
    // First, get file sha if it already exists
    let sha = '';
    try {
      const getRes = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${config.githubToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      if (getRes.ok) {
        const fileInfo = await getRes.json();
        sha = fileInfo.sha;
      }
    } catch {}

    const contentBase64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload, null, 2))));

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${config.githubToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.github.v3+json'
      },
      body: JSON.stringify({
        message: 'feat: update portfolio live data from Admin Studio',
        content: contentBase64,
        branch: config.githubBranch || 'main',
        ...(sha ? { sha } : {})
      })
    });

    if (!putRes.ok) {
      const err = await putRes.json().catch(() => ({}));
      throw new Error(`GitHub error: ${err.message || putRes.statusText}`);
    }

    const updated = { ...config, lastSyncedAt: payload.publishedAt };
    saveSyncConfig(updated);

    return {
      success: true,
      method: 'github',
      timestamp: payload.publishedAt,
      message: 'Committed to GitHub! Netlify / Vercel will auto-redeploy your portfolio in ~30s.'
    };
  }

  // 3. Custom REST Endpoint Sync
  if (config.method === 'rest' && config.customApiUrl) {
    const res = await fetch(config.customApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`API error: ${res.statusText}`);
    const updated = { ...config, lastSyncedAt: payload.publishedAt };
    saveSyncConfig(updated);
    return { success: true, method: 'rest', timestamp: payload.publishedAt, message: 'Published to custom API!' };
  }

  // 4. Fallback: Download JSON file if no remote cloud is configured
  downloadLocalJson(payload);
  const updated = { ...config, lastSyncedAt: payload.publishedAt };
  saveSyncConfig(updated);
  return {
    success: true,
    method: 'download',
    timestamp: payload.publishedAt,
    message: 'Saved locally and downloaded portfolioConfig.json! Place it into public/ to deploy.'
  };
}

export function downloadLocalJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `portfolioConfig.json`;
  a.click();
  URL.revokeObjectURL(a);
}
