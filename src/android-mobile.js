(() => {
  if (window.Capacitor?.getPlatform() !== 'android' || location.origin !== 'https://localhost') return;

  const script = document.currentScript;
  const profile = script.dataset.profile || 'staging';
  const origins = {staging:'https://rotapark-staging.pages.dev',release:'https://api.rotapark.com.tr'};
  const authOrigins = {staging:'https://dwlphvkcmvuroljxcdnq.supabase.co',release:'https://ipnvolosinwseweiqiji.supabase.co'};
  if (!Object.hasOwn(origins,profile)) return;
  const api = new URL(script.dataset.apiOrigin);
  if (api.origin !== origins[profile] || api.username || api.password || api.pathname !== '/' || api.search || api.hash) return;
  const callback = 'tr.com.rotapark.app://auth/callback';
  const pendingKey = 'rotapark.android.auth.pending';
  const native = (method, args) => window.Capacitor.nativePromise('RotaparkAuth', method, args);
  const fetchLocal = window.fetch.bind(window);
  const loginEndpoints = new Set(['/api/auth-config', '/api/otp-preflight', '/api/member-access']);
  const apiTimeoutMs = 15000;
  const withApiDeadline = caller => {
    if (AbortSignal.any && AbortSignal.timeout) {
      return AbortSignal.any([caller, AbortSignal.timeout(apiTimeoutMs)]);
    }
    const controller = new AbortController();
    const cancel = () => controller.abort(caller.reason);
    if (caller.aborted) {
      cancel();
    } else {
      const timer = setTimeout(() => {
        controller.abort(new DOMException('Sunucu isteği zaman aşımına uğradı.', 'TimeoutError'));
      }, apiTimeoutMs);
      caller.addEventListener('abort', cancel, { once: true });
      controller.signal.addEventListener('abort', () => {
        clearTimeout(timer);
        caller.removeEventListener('abort', cancel);
      }, { once: true });
    }
    return controller.signal;
  };
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) {
      return fetchLocal(input, init);
    }
    const request = new Request(input, init);
    const target = new URL(api.origin);
    target.pathname = url.pathname;
    target.search = url.search;
    const signal = withApiDeadline(request.signal);
    const response = await fetchLocal(target, {
      method: request.method,
      headers: request.headers,
      body: request.body ? await request.arrayBuffer() : undefined,
      cache: request.cache,
      signal,
      credentials: 'omit',
      redirect: 'error',
      mode: 'cors',
      keepalive: request.keepalive
    }).catch(error => {
      if (signal.aborted) {
        if (signal.reason?.name === 'TimeoutError') {
          throw new DOMException('Sunucu isteği zaman aşımına uğradı. Yeniden deneyin.', 'TimeoutError');
        }
        throw signal.reason || error;
      }
      throw new DOMException('ROTAPARK sunucusuna bağlanılamadı. İnternet bağlantınızı kontrol edin.',
        'RotaparkConnectionError');
    });
    const contentType = response.headers.get('Content-Type') || '';
    if (loginEndpoints.has(target.pathname) &&
        !/^application\/json(?:\s*;|\s*$)/i.test(contentType)) {
      throw new DOMException(
        'Giriş sunucusu beklenen JSON yanıtını vermedi. Lütfen daha sonra tekrar deneyin.',
        'RotaparkUnexpectedResponse'
      );
    }
    if (/^(?:text\/html|application\/xhtml\+xml)(?:\s*;|\s*$)/i.test(contentType)) {
      throw new DOMException('ROTAPARK sunucusu beklenmeyen bir sayfa döndürdü. Yeniden deneyin.',
        'RotaparkUnexpectedResponse');
    }
    return response;
  };

  window.rotaparkAndroidLocate = (success, failure) => {
    const geo = navigator.geolocation;
    const usable = ({ coords: { latitude, longitude, accuracy } }) =>
      Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
      Number.isFinite(longitude) && Math.abs(longitude) <= 180 &&
      (latitude !== 0 || longitude !== 0) &&
      Number.isFinite(accuracy) && accuracy > 0 && accuracy <= 250;
    const retry = () => geo.getCurrentPosition(position => {
      if (usable(position)) success(position);
      else failure({ code: 2 });
    }, failure, {
      enableHighAccuracy: true, timeout: 20000, maximumAge: 0
    });
    geo.getCurrentPosition(position => {
      if (usable(position)) success(position);
      else retry();
    }, error => {
      if (error.code === 1) failure(error);
      else retry();
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 30000 });
  };

  const handleCallback = raw => {
    let url;
    try { url = new URL(raw); } catch { return; }
    if (url.protocol !== 'tr.com.rotapark.app:' || url.host !== 'auth' ||
        url.pathname !== '/callback' || url.username || url.password || url.hash) return;
    const code = url.searchParams.get('code');
    let pending;
    try { pending = JSON.parse(localStorage.getItem(pendingKey)); } catch { return; }
    if (!code || !pending || !Number.isFinite(pending.expires) || pending.expires <= Date.now()) return;
    localStorage.removeItem(pendingKey);
    const account = new URL('/account/index.html', location.origin);
    account.searchParams.set('code', code);
    if (pending.next) account.searchParams.set('next', pending.next);
    if (pending.theme === 'gold') account.searchParams.set('theme', 'gold');
    location.replace(account);
  };

  window.rotaparkAndroidAuth = Object.freeze({
    profile,
    redirectTo: callback,
    expectCallback(next) {
      const theme = new URL(location.href).searchParams.get('theme');
      localStorage.setItem(pendingKey, JSON.stringify({ expires: Date.now() + 15 * 60 * 1000, next, theme }));
    },
    async openStaff() {
      await native('openStaff', {});
    },
    async open(url, authOrigin) {
      const target = new URL(url);
      if (target.protocol !== 'https:' || target.origin !== authOrigins[profile] || target.origin !== new URL(authOrigin).origin ||
          target.pathname !== '/auth/v1/authorize' || target.username || target.password) {
        throw new Error('Geçersiz giriş adresi.');
      }
      await native('open', { url: target.href });
    }
  });
  window.Capacitor.addListener('RotaparkAuth', 'callback', event => handleCallback(event.url));
  native('takeCallback', {}).then(event => handleCallback(event.url)).catch(() => {});
})();
