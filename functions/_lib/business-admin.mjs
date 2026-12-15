import { verifiedAdmin } from './admin-access.mjs';

export async function businessAdminAuthorized(request, env) {
  // Preserve the automation API. The browser console uses the Access-protected
  // route and never receives the deployment secret.
  if (new URL(request.url).pathname.startsWith('/admin/api/')) return Boolean(await verifiedAdmin(request, env));
  const token = env.ADMIN_TOKEN;
  return typeof token === 'string' && token.length >= 32 &&
    request.headers.get('Authorization') === 'Bearer ' + token;
}
