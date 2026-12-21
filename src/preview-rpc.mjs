const origin = 'https://staging-rotapark-unified.rotapark-staging.pages.dev';
const project = 'https://dwlphvkcmvuroljxcdnq.supabase.co';

export function previewRpcFetch(fetcher = fetch, siteOrigin = location.origin, native = Boolean(globalThis.window?.rotaparkAndroidAuth)) {
  const android = native && siteOrigin === 'https://localhost';
  if (siteOrigin !== origin && !android) return fetcher;
  return async (resource, options) => {
    const url = new URL(typeof resource === 'string' || resource instanceof URL ? resource : resource.url);
    const rpc = /^\/rest\/v1\/rpc\/([a-z_]+)$/.exec(url.pathname);
    if (url.origin !== project || !rpc) return fetcher(resource, options);
    const request = new Request(resource, options);
    if (android) {
      // Strip Supabase transport headers; the Android bridge sends only the caller token to our gateway.
      if (rpc[1] !== 'rotapark_my_role') return Promise.resolve(Response.json({message:'Native QA RPC not allowed'},{status:403}));
      const headers = new Headers({'Content-Type':'application/json'});
      if (request.headers.has('Authorization')) headers.set('Authorization',request.headers.get('Authorization'));
      return fetcher(new Request(siteOrigin + '/api/preview-rpc?name=' + rpc[1], {method:'POST',headers,body:await request.arrayBuffer(),signal:request.signal}));
    }
    return fetcher(new Request(origin + '/api/preview-rpc?name=' + rpc[1], request), { signal: request.signal });
  };
}
