const origin = 'https://staging-rotapark-unified.rotapark-staging.pages.dev';
const project = 'https://dwlphvkcmvuroljxcdnq.supabase.co';

export function previewRpcFetch(fetcher = fetch, siteOrigin = location.origin) {
  if (siteOrigin !== origin) return fetcher;
  return (resource, options) => {
    const url = new URL(typeof resource === 'string' || resource instanceof URL ? resource : resource.url);
    const rpc = /^\/rest\/v1\/rpc\/([a-z_]+)$/.exec(url.pathname);
    if (url.origin !== project || !rpc) return fetcher(resource, options);
    const request = new Request(resource, options);
    return fetcher(new Request(origin + '/api/preview-rpc?name=' + rpc[1], request), { signal: request.signal });
  };
}
