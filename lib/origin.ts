// Reject cross-site writes. APP_URL, when set, is the only accepted origin.
export function sameOrigin(req:Request){
  const o=req.headers.get("origin");
  if(!o)return false;
  try{
    const app=process.env.APP_URL;
    return app?new URL(o).origin===new URL(app).origin:new URL(o).host===req.headers.get("host");
  }catch{return false}
}
