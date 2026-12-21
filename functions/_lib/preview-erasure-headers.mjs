import { nativeStagingRequest } from './native-staging.mjs';
import { previewHost, previewProject, readPreviewErasureProof } from './preview-erasure-gate.mjs';

export async function previewErasureHeaders(request, env, data, fetcher) {
  if ((new URL(request.url).origin !== 'https://' + previewHost && !nativeStagingRequest(request)) ||
      String(env.SUPABASE_URL || '').replace(/\/$/, '') !== previewProject) throw Error('preview scope');
  const proof = data?.previewErasureProof || await readPreviewErasureProof(env, { fetcher });
  if (!proof) throw Error('unverified checkpoint');
  return { 'x-rp-proof': proof.token, 'x-rp-checkpoint': proof.manifest };
}

export async function previewRpcHeaders(request, env, { data, fetcher } = {}) {
  if ((new URL(request.url).origin !== 'https://' + previewHost && !nativeStagingRequest(request)) ||
      String(env.SUPABASE_URL || '').trim().replace(/\/$/, '') !== previewProject) return {};
  return previewErasureHeaders(request, env, data, fetcher);
}
