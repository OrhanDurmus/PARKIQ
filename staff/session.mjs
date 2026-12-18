import { previewRpcFetch } from '../src/preview-rpc.mjs';

export const permissions = {
  'parking_reports.read': 'Park bildirimlerini görüntüle',
  'parking_reports.moderate': 'Park bildirimlerini yönet',
  'support.read': 'Destek taleplerini görüntüle',
  'support.reply': 'Destek taleplerini yanıtla',
  'users.block': 'Kullanıcı engelleme ve engel kaldırma',
  'announcements.publish': 'Toplu duyuru yayınla',
  'staff.moderators.manage': 'Moderatör yönetimi',
  'parking_records.edit': 'İşletme otoparklarını düzenle'
};

export const roles = { founder: 'Kurucu', admin: 'Yönetici', moderator: 'Moderatör' };
let clientPromise;
const watched = new WeakSet();

export function managementFetch(resource, options = {}) {
  const timeout = AbortSignal.timeout(12000);
  return fetch(resource, {
    ...options,
    cache: 'no-store',
    signal: options.signal && AbortSignal.any ? AbortSignal.any([options.signal, timeout]) : options.signal || timeout
  });
}

export function managementClient() {
  clientPromise ??= (async () => {
    const response = await managementFetch('/api/auth-config');
    if (!response.ok) throw Error('Giriş ayarları alınamadı.');
    const config = await response.json();
    if (!config?.configured || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url) ||
      typeof config.anonKey !== 'string' || !config.anonKey) {
      throw Error('Giriş yapılandırması bulunamadı.');
    }
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.120.0');
    return createClient(config.url, config.anonKey, {
      auth: { flowType: 'pkce', detectSessionInUrl: false },
      global: { fetch: previewRpcFetch(managementFetch) }
    });
  })().catch(error => { clientPromise = undefined; throw error; });
  return clientPromise;
}

export async function verifiedManagementSession(client) {
  const { data: { session }, error } = await client.auth.getSession();
  if (error || !session?.access_token) {
    throw Object.assign(Error('Önce ROTAPARK hesabına giriş yapın.'), { code: 'login_required' });
  }
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user?.id || user.id !== session.user?.id) {
    throw Error('Oturum doğrulanamadı. Yeniden giriş yapın.');
  }
  const { data: { session: current }, error: currentError } = await client.auth.getSession();
  if (currentError || !current?.access_token || current.user?.id !== user.id) {
    throw Error('Oturum değişti. Yeniden giriş yapın.');
  }
  const result = await client.rpc('rotapark_my_role');
  if (result.error) throw Error('Hesap rolü doğrulanamadı.');
  if (!Object.hasOwn(roles, result.data)) throw Error('Bu bölüme erişim yetkiniz yok.');
  const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel(current.access_token);
  if (assurance.error || !assurance.data) throw Error('İkinci aşama doğrulaması kontrol edilemedi.');
  const methods = assurance.data.currentAuthenticationMethods;
  const verifiedTotp = assurance.data.currentLevel === 'aal2' && Array.isArray(methods) &&
    methods.some(entry => (typeof entry === 'string' ? entry : entry?.method) === 'totp');
  return { client, user, role: result.data, verifiedTotp };
}

export async function requireManagementSession(allowedRoles = Object.keys(roles)) {
  const identity = await verifiedManagementSession(await managementClient());
  if (!allowedRoles.includes(identity.role)) throw Error('Bu bölüme erişim yetkiniz yok.');
  if (!identity.verifiedTotp) throw Error('Yönetim Merkezi’nde Authenticator doğrulamasını tamamlayın.');
  return identity;
}

export async function managementToken({ client, user }) {
  const { data: { session }, error } = await client.auth.getSession();
  if (error || !session?.access_token || session.user?.id !== user.id) {
    throw Error('Oturum değişti. Yönetim Merkezi’ne dönüp yeniden giriş yapın.');
  }
  return session.access_token;
}

export async function staffFetch(identity, resource, options = {}) {
  const headers = new Headers(options.headers);
  headers.set('Authorization', 'Bearer ' + await managementToken(identity));
  return managementFetch(resource, { ...options, headers });
}

export async function staffCapability(identity, permission) {
  const response = await staffFetch(identity, '/api/staff/capability?' + new URLSearchParams({ permission }));
  if (response.status === 403) return false;
  if (!response.ok) throw Error(response.status === 401 ? 'Oturum sona erdi.' : 'Yetki servisi kullanılamıyor.');
  const result = await response.json();
  if (result.allowed !== true || result.permission !== permission) throw Error('Yetki yanıtı doğrulanamadı.');
  return true;
}

// Privileged module pages are reloaded on a real account change, not on token refresh.
export function watchAccount({ client, user }) {
  if (watched.has(client)) return;
  watched.add(client);
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || (event === 'SIGNED_IN' && session?.user?.id !== user.id)) {
      location.replace('/staff/');
    }
  });
}

export function managementMemberAction(client, operation, args) {
  return client.rpc('rotapark_management_member_action', { p_operation: operation, p_args: args });
}
