const http = require('node:http');
const fs = require('node:fs');
const types = {'/':'text/html','/style.css':'text/css','/app.js':'text/javascript','/scene.js':'text/javascript','/practices.js':'text/javascript'};
const audio = new Set(['/practice-5.mp3','/practice-10.mp3','/preview.mp3']);
http.createServer((req,res)=>{
  const path = req.url.split('?')[0];
  if (path === '/v1/') return res.writeHead(302,{Location:'https://pausestate.net/v1/'}).end();
  if (audio.has(path)) {
    const file = __dirname + '/../guided' + path;
    return fs.stat(file,(err,stat)=>{
      if(err) return res.writeHead(404).end();
      const {size}=stat;
      const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      const start=range ? Number(range[1]) : 0;
      const end=range?.[2] ? Math.min(Number(range[2]),size-1) : size-1;
      if(start>end) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
      const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':end-start+1};
      if(range) headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      res.writeHead(range?206:200,headers);
      if(req.method==='HEAD') return res.end();
      const stream=fs.createReadStream(file,{start,end});
      res.on('close',()=>stream.destroy());
      stream.on('error',()=>res.destroy()).pipe(res);
    });
  }
  if (!Object.hasOwn(types,path)) return res.writeHead(404).end();
  fs.readFile(__dirname + '/../guided' + (path==='/'?'/index.html':path),(error,data)=>{
    if(error) return res.writeHead(500).end();
    res.writeHead(200,{'Content-Type':types[path]+'; charset=utf-8','Cache-Control':'no-cache'}).end(data);
  });
}).listen(process.env.PORT||3127,'127.0.0.1',function(){
  console.log('PauseState running at http://127.0.0.1:'+this.address().port);
});
