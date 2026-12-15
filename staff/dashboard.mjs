import {
  managementClient, verifiedManagementSession, staffCapability, permissions, roles, watchAccount
} from './session.mjs';

const tasks = [
  ['Park bildirimleri', '/staff/parking-reports/', 'parking_reports.read'],
  ['Destek talepleri ve arşiv', '/staff/tasks/?task=support', 'support.read'],
  ['İşletme otopark kayıtları', '/staff/tasks/?task=parking', 'parking_records.edit'],
  ['Toplu duyuru yayınlama', '/staff/tasks/?task=announce', 'announcements.publish'],
  ['Üye engelleme ve engel kaldırma', '/staff/tasks/?task=block', 'users.block'],
  ['Moderatör yönetimi', '/staff/tasks/?task=moderators', 'staff.moderators.manage', ['founder', 'admin']]
];

const founderSections = [
  ['Rol yönetimi', '/admin/roles/'],
  ['Üye yönetimi', '/admin/members/'],
  ['Yetki ayarları ve işlem geçmişi', '/staff/permissions/'],
  ['İşletme başvuruları', '/admin/business/'],
  ['Kurucu paneli ve sistem durumu', '/admin/'],
  ['Sokak parkı ve bildirimci moderasyonu', '/admin/#community-reports'],
  ['Otopark hata bildirimleri ve arşiv', '/admin/parking-reports/'],
  ['Destek arşivi', '/admin/support-archive/'],
  ['Duyuru yönetimi ve geçmişi', '/admin/#flash-admin']
];

const status = document.querySelector('#status');
const panel = document.querySelector('#panel');
const mfa = document.querySelector('#mfa');
const userLogin = document.querySelector('#login');
const retry = document.querySelector('#retry');

function el(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function renderLinks(node, items) {
  node.replaceChildren(...items.map(([label, href]) => {
    const link = el('a', label);
    link.href = href;
    return link;
  }));
}

function renderCode(client, factor) {
  const form = el('form');
  const label = el('label', 'Authenticator uygulamasındaki 6 haneli kod');
  const input = el('input');
  input.inputMode = 'numeric';
  input.autocomplete = 'one-time-code';
  input.pattern = '[0-9]{6}';
  input.maxLength = 6;
  input.required = true;
  label.append(input);
  const submit = el('button', 'Doğrula');
  submit.type = 'submit';
  form.append(label, submit);
  mfa.append(form);
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      const result = await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code: input.value });
      if (result.error) throw result.error;
      input.value = '';
      const identity = await verifiedManagementSession(client);
      if (!identity.verifiedTotp) throw Error('TOTP doğrulaması tamamlanamadı.');
      mfa.replaceChildren();
      await showDashboard(identity);
    } catch {
      status.textContent = 'Kod doğrulanamadı. Authenticator uygulamasındaki güncel kodla tekrar deneyin.';
    } finally {
      submit.disabled = false;
    }
  };
}

async function showMfa(client) {
  status.textContent = 'Yönetim işlemleri için Authenticator doğrulaması gerekli.';
  const factors = await client.auth.mfa.listFactors();
  if (factors.error) throw Error('Doğrulama yöntemleri alınamadı.');
  const factor = factors.data.totp.find(item => item.status === 'verified');
  if (factor) return renderCode(client, factor);

  const start = el('button', 'Authenticator kur');
  start.type = 'button';
  mfa.append(start);
  start.onclick = async () => {
    start.disabled = true;
    try {
      const result = await client.auth.mfa.enroll({ factorType: 'totp' });
      if (result.error) throw result.error;
      const image = el('img');
      image.src = result.data.totp.qr_code;
      image.alt = 'Authenticator kurulum QR kodu';
      image.className = 'mfa-code';
      mfa.append(image, el('p', 'Manuel kurulum anahtarı: ' + result.data.totp.secret));
      start.remove();
      renderCode(client, result.data);
    } catch {
      status.textContent = 'Authenticator kurulamadı. Bağlantıyı kontrol edip tekrar deneyin.';
      start.disabled = false;
    }
  };
}

async function showDashboard(identity) {
  watchAccount(identity);
  document.querySelector('#role').textContent = roles[identity.role];
  const checks = await Promise.allSettled(Object.keys(permissions).map(async key => [
    key, await staffCapability(identity, key)
  ]));
  const effective = new Map(checks.filter(check => check.status === 'fulfilled').map(check => check.value));
  const links = tasks.filter(([, , key, allowedRoles]) =>
    effective.get(key) === true && (!allowedRoles || allowedRoles.includes(identity.role))
  );
  renderLinks(document.querySelector('#task-links'), links);
  document.querySelector('#empty-tasks').hidden = links.length > 0;
  document.querySelector('#founder').hidden = identity.role !== 'founder';
  if (identity.role === 'founder') renderLinks(document.querySelector('#founder-links'), founderSections);
  const count = [...effective.values()].filter(Boolean).length;
  const failed = checks.some(check => check.status === 'rejected');
  status.textContent = failed
    ? 'Bazı görev izinleri doğrulanamadı. Yalnızca doğrulanan görevler gösteriliyor.'
    : 'Yetkili hesap doğrulandı. Etkin görev izni: ' + count + '/' + Object.keys(permissions).length + '.';
  retry.hidden = !failed;
  panel.hidden = false;
}

async function open() {
  panel.hidden = true;
  retry.hidden = true;
  userLogin.hidden = true;
  mfa.replaceChildren();
  status.textContent = 'Oturum doğrulanıyor…';
  try {
    const client = await managementClient();
    const identity = await verifiedManagementSession(client);
    if (identity.verifiedTotp) await showDashboard(identity);
    else await showMfa(client);
  } catch (error) {
    status.textContent = error.message || 'Oturum doğrulanamadı.';
    userLogin.hidden = error.code !== 'login_required';
    retry.hidden = false;
  }
}

retry.onclick = open;
await open();
