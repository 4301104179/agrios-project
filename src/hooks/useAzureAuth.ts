import { useState } from "react";
import { msalConfig } from "@/config/msalConfig";

export function useAzureAuth() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loginWithAzure = async () => {
    try {
      setIsLoading(true);
      setError("");

      const { clientId, redirectUri, scope, authority } = msalConfig.auth;
      const responseType = "code";
      const state = Math.random().toString(36).substring(7); // Random state for security

      // Store state in sessionStorage for verification
      sessionStorage.setItem("azure_auth_state", state);
      console.log(redirectUri, "redirectUri");
      const authUrl =
        `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
        `client_id=${clientId}&` +
        `response_type=${responseType}&` +
        `redirect_uri=${redirectUri}&` +
        `scope=${encodeURIComponent(scope)}&` +
        `state=${state}&` +
        `response_mode=query`;

      console.log(window.location.origin, "current domain", authUrl);
      return
      window.location.href = authUrl;
    } catch (err: any) {
      setError("Azure SSO thất bại: " + (err.message || "Unknown error"));
      setIsLoading(false);
    }
  };

  return {
    loginWithAzure,
    isLoading,
    error,
  };
}
