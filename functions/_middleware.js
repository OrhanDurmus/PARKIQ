import {guardPreviewRequest} from './_lib/preview-erasure-gate.mjs';
export function onRequest(ctx){return guardPreviewRequest(ctx);}
