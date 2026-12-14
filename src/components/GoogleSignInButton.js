/**
 * ShopSphere - Google OAuth 2.0 Sign-In Component
 * Seamlessly integrates Google Identity Services (GIS) and standard OAuth 2.0 redirect flow.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

const GoogleSignInButton = ({ text = 'Continue with Google', onSuccessRedirect }) => {
  const { googleLogin } = useAuth();
  const { error, info } = useToast();
  const googleBtnRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [gisLoaded, setGisLoaded] = useState(false);

  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

  // Handle token returned by Google Identity Services prompt/button
  const handleCredentialResponse = useCallback(async (response) => {
    if (!response || !response.credential) {
      error('Failed to obtain Google authentication token.');
      return;
    }

    setLoading(true);
    try {
      await googleLogin({ credential: response.credential });
      if (onSuccessRedirect) {
        onSuccessRedirect();
      }
    } catch (err) {
      error(err.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  }, [googleLogin, onSuccessRedirect, error]);

  // Initialize Google Identity Services if window.google is ready
  useEffect(() => {
    if (!clientId) return;

    const checkGisInterval = setInterval(() => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        clearInterval(checkGisInterval);
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
            auto_select: false
          });

          if (googleBtnRef.current) {
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              type: 'standard',
              theme: 'outline',
              size: 'large',
              text: 'continue_with',
              shape: 'rectangular',
              logo_alignment: 'left',
              width: 320
            });
          }
          setGisLoaded(true);
        } catch (initErr) {
          console.warn('[GIS Init Warning]', initErr);
        }
      }
    }, 200);

    return () => clearInterval(checkGisInterval);
  }, [clientId, handleCredentialResponse]);

  // Fallback click handler if GIS button is not rendered or backend redirect flow is desired
  const handleManualGoogleClick = async () => {
    if (!clientId) {
      info(
        'Google OAuth Credentials needed. Add your GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env & frontend/.env to enable live Google Sign-In.'
      );
      return;
    }

    setLoading(true);
    try {
      const data = await authService.getGoogleAuthUrl();
      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        error('Could not initiate Google login. Please try again.');
      }
    } catch (err) {
      error(err.message || 'Google OAuth service unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="google-auth-wrapper">
      {/* Hidden GIS container where Google renders its native button when configured */}
      <div
        ref={googleBtnRef}
        style={{ display: gisLoaded && clientId ? 'block' : 'none', minHeight: 44 }}
        className="gis-native-btn-container"
      />

      {/* Styled Branded Button (always visible as primary or fallback) */}
      {(!gisLoaded || !clientId) && (
        <button
          type="button"
          className="btn-google"
          onClick={handleManualGoogleClick}
          disabled={loading}
        >
          <svg className="google-icon" viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>{loading ? 'Connecting to Google...' : text}</span>
        </button>
      )}
    </div>
  );
};

export default GoogleSignInButton;
