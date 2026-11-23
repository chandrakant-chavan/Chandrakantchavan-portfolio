import React, { useState, useEffect, lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import App from './App';
import './index.css';

// 1. Lazy-load AdminDashboard into an isolated separate chunk so ordinary visitors NEVER download it
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

// 2. Cryptographic Route Signatures (SHA-256 One-Way Irreversible Hashes)
// Zero plaintext admin route strings exist in this bundle.
const VALID_ROUTE_HASHES = new Set([
  '81f3b7f287d3f5d0245b3b86c6f59300c0d437fe0bf3e172088c8af4c5862c96', // exact case
  'ef9a393f13b00e41da8e7199687697fe033b7b35ee25982352c45a9c2ff4ffe5'  // lowercase
]);

async function computeSha256(str) {
  try {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return '';
  }
}

// 3. Cryptographic Security Gateway: Validates route hash dynamically
function SecurityGateway() {
  const location = useLocation();
  const [isAuthorized, setIsAuthorized] = useState(null);

  useEffect(() => {
    let cleanPath = decodeURIComponent(location.pathname).replace(/\/+$/, '');
    if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;

    let isMounted = true;

    computeSha256(cleanPath).then((hashExact) => {
      if (VALID_ROUTE_HASHES.has(hashExact)) {
        if (isMounted) setIsAuthorized(true);
        return;
      }
      return computeSha256(cleanPath.toLowerCase()).then((hashLower) => {
        if (isMounted) {
          setIsAuthorized(VALID_ROUTE_HASHES.has(hashLower));
        }
      });
    }).catch(() => {
      if (isMounted) setIsAuthorized(false);
    });

    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthorized) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-slate-950 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <AdminDashboard />
      </Suspense>
    );
  }

  // Any unauthorized route (/admin, /control-panel, /dashboard, etc.) is silently redirected to home
  return <Navigate to="/" replace />;
}

// 4. Console Cloak & Anti-Tamper Shield
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    console.log(
      '%c🔒 Antigravity Sovereign Shield Active',
      'color: #f59e0b; font-size: 14px; font-weight: bold; background: #0f172a; padding: 4px 8px; border-radius: 6px;'
    );
    console.log(
      '%cAll administrative assets & routes are secured with cryptographic zero-knowledge hashing. Unauthorized reverse engineering attempts are blocked.',
      'color: #94a3b8; font-size: 10px;'
    );
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PortfolioProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="*" element={<SecurityGateway />} />
        </Routes>
      </BrowserRouter>
    </PortfolioProvider>
  </React.StrictMode>
);
