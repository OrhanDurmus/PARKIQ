export const key='admin:flash:current';
export const historyPrefix='admin:flash:history:';
export const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
