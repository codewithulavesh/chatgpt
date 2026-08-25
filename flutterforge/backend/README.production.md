# FlutterForge Backend Production Checklist

## Required

- NODE_ENV=production
- Strong JWT_SECRET
- Restricted CORS_ORIGIN
- HTTPS termination
- Reverse proxy
- Persistent project storage
- Persistent database
- Persistent Supabase configuration
- Flutter SDK installed
- Flutter executable available to backend
- Export directory writable
- Storage directories writable

## Validation

Run:

npm run typecheck
npm test
npm run lint

Then:

npm run build

## Runtime

Run:

npm start

## Security

Never commit:

.env
JWT secrets
Supabase service-role keys
OpenRouter keys
generated project secrets

## Agent isolation

Generated Flutter projects must remain inside the configured
PROJECTS_ROOT.

Never execute arbitrary shell commands supplied directly by users.

All Flutter commands must go through the controlled Flutter
execution layer.

## Export isolation

Generated ZIP files must be created under EXPORTS_ROOT.

Never construct filesystem paths directly from unvalidated
user-controlled values.

## Production deployment

Use a process supervisor/container platform.

Expose only the HTTP/HTTPS port.

Do not expose internal project directories.

Do not expose Supabase service credentials.

Configure log rotation and persistent logs.

Use a reverse proxy for TLS and request limits.
