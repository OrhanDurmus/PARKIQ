import {guardPreviewRequest} from './_lib/preview-erasure-gate.mjs';
import {guardNativeStaging,nativeStagingRequest} from './_lib/native-staging.mjs';
export function onRequest(ctx){
 return nativeStagingRequest(ctx.request)?guardNativeStaging(ctx):guardPreviewRequest(ctx);
}
