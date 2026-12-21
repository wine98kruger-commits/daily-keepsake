// Local-only preview server. No installation or external packages needed.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname,"public");
const types = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".ttf":"font/ttf",".txt":"text/plain; charset=utf-8"};
const port = 8787;
const server = http.createServer((request,response) => {
  let relative;
  try { relative = decodeURIComponent(new URL(request.url,"http://localhost").pathname).replace(/^\/+/, ""); }
  catch (_) {response.writeHead(400).end(); return;}
  const file = path.resolve(root,relative || "index.html");
  if (!file.startsWith(root + path.sep)) {response.writeHead(403).end(); return;}
  fs.stat(file,(error,stat)=>{
    if(error || !stat.isFile()){response.writeHead(404,{"Content-Type":"text/plain"}).end("Not found");return;}
    response.writeHead(200,{"Content-Type":types[path.extname(file).toLowerCase()] || "application/octet-stream","Cache-Control":"no-store","Content-Length":stat.size});
    if(request.method === "HEAD"){response.end();return;}
    fs.createReadStream(file).on("error",()=>response.destroy()).pipe(response);
  });
});
server.on("error",error=>{console.error("Preview failed:",error.message);process.exitCode=1;});
server.listen(port,"localhost",()=>console.log("Daily Keepsake preview: http://localhost:"+port+"\nPress Ctrl+C to stop."));
