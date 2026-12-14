/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Override the enquiry endpoint (defaults to /enquiry.php on the same host). */
  readonly VITE_ENQUIRY_URL?: string;
  /** Base address of the content API (defaults to the site's own api/ folder). */
  readonly VITE_CONTENT_BASE?: string;
}
