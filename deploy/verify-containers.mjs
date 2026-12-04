// Local, disposable Docker smoke test. Never connects to Atlas or the VPS.
// Requires Node 24, built images, Docker, and openssl (or OPENSSL_BIN).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, chmodSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, relative, basename, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const prefix = `rently-check-${process.pid}-${Date.now()}`;
const network = `${prefix}-net`;
const containers = [];
const temp = mkdtempSync(join(tmpdir(), "rently-container-check-"));
chmodSync(temp, 0o755);
const frontend = process.env.RENTLY_FRONTEND_IMAGE || "rently/frontend:local";
const backend = process.env.RENTLY_BACKEND_IMAGE || "rently/backend:local";
let networkCreated = false;

function run(command, args, allowFailure = false) {
  const result = spawnSync(command, args, {
    encoding: "utf8", timeout: 90000,
    env: { ...process.env, MSYS_NO_PATHCONV: "1" },
  });
  if (!allowFailure && (result.error || result.status !== 0)) {
    throw new Error(`${command} ${args.join(" ")}\n${result.error || result.stderr || result.stdout}`);
  }
  return (result.stdout || "").trim();
}
const docker = (...args) => run("docker", args);
function start(suffix, image, args = [], command = []) {
  const name = `${prefix}-${suffix}`;
  containers.push(name);
  docker("run", "-d", "--name", name, "--network", network,
    "--read-only", "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
    ...args, image, ...command);
  return name;
}
async function retry(fn) {
  let error;
  for (let attempt = 0; attempt < 30; attempt++) {
    try { return fn(); } catch (caught) { error = caught; }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  throw error;
}

try {
  const model = JSON.parse(docker("compose", "--env-file", join(root, ".env.production.example"),
    "-f", join(root, "compose.prod.yaml"), "config", "--format", "json"));
  assert.deepEqual(Object.keys(model.services).sort(), ["backend", "frontend"]);
  assert.equal(model.networks.proxy.external, true);
  assert.equal(model.networks.proxy.name, "proxy");
  for (const [name, service] of Object.entries(model.services)) {
    assert.ok(!service.ports?.length, `${name} publishes host ports`);
    assert.ok(service.networks.proxy.aliases.includes(`rently-${name}`));
  }
  const certDir = join(temp, "certs", "live", "rently.example.com");
  mkdirSync(certDir, { recursive: true });
  run(process.env.OPENSSL_BIN || "openssl", ["req", "-x509", "-newkey", "rsa:2048",
    "-nodes", "-days", "1", "-subj", "/CN=rently.example.com",
    "-keyout", join(certDir, "privkey.pem"), "-out", join(certDir, "fullchain.pem")]);
  // Disposable self-signed test key, never a production certificate.
  chmodSync(join(certDir, "privkey.pem"), 0o644);
  const challengeDir = join(temp, "acme", ".well-known", "acme-challenge");
  mkdirSync(challengeDir, { recursive: true });
  writeFileSync(join(challengeDir, "smoke-check"), "rently-acme-check");
  let site = readFileSync(join(root, "deploy/nginx/rently.conf.example"), "utf8");
  site = site.replaceAll("listen 80;", "listen 8080;").replaceAll("listen 443 ssl;", "listen 8443 ssl;");
  writeFileSync(join(temp, "rently.conf"), site);
  writeFileSync(join(temp, "nginx.conf"), `worker_processes 1;
pid /tmp/nginx.pid;
error_log /dev/stderr warn;
events { worker_connections 128; }
http {
 include /etc/nginx/mime.types;
 access_log /dev/stdout;
 client_body_temp_path /tmp/client_temp;
 proxy_temp_path /tmp/proxy_temp;
 fastcgi_temp_path /tmp/fastcgi_temp;
 uwsgi_temp_path /tmp/uwsgi_temp;
 scgi_temp_path /tmp/scgi_temp;
 include /checks/rently.conf;
}
`);
  writeFileSync(join(temp, "echo.cjs"), `const http=require('node:http'),crypto=require('node:crypto');
http.createServer(async(req,res)=>{const chunks=[];for await(const c of req)chunks.push(c);
const body=Buffer.concat(chunks);res.setHeader('Content-Type','application/json');
res.end(JSON.stringify({url:req.url,method:req.method,headers:req.headers,bytes:body.length,
sha256:crypto.createHash('sha256').update(body).digest('hex')}));}).listen(3000,'0.0.0.0');
`);
  docker("network", "create", network);
  networkCreated = true;
  const staticServer = start("frontend", frontend, [
    "--network-alias", "rently-frontend", "--memory", "64m", "--pids-limit", "64",
    "--tmpfs", "/tmp:rw,noexec,nosuid,size=16m,uid=101,gid=101",
  ]);
  let api = start("api", backend, ["--network-alias", "rently-backend",
    "--mount", `type=bind,source=${temp},target=/checks,readonly`, "--entrypoint", "node"], ["/checks/echo.cjs"]);
  const edge = start("edge", frontend, [
    "--mount", `type=bind,source=${temp},target=/checks,readonly`,
    "--mount", `type=bind,source=${join(temp, "certs")},target=/etc/letsencrypt,readonly`,
    "--mount", `type=bind,source=${join(temp, "acme")},target=/var/www/certbot,readonly`,
    "--tmpfs", "/tmp:rw,noexec,nosuid,size=16m,uid=101,gid=101",
  ], ["-c", "/checks/nginx.conf", "-g", "daemon off;"]);
  const probe = script => JSON.parse(docker("exec", api, "node", "-e", script));
  const get = (path, method = "GET") => probe(`fetch('http://rently-frontend:8080${path}',{method:${JSON.stringify(method)}}).then(async r=>console.log(JSON.stringify({status:r.status,type:r.headers.get('content-type'),body:await r.text()})))`);
  await retry(() => assert.equal(get("/healthz").status, 200));
  assert.equal(get("/properties/deep/link").type, "text/html");
  assert.equal(get("/pdf-assets/standard_fonts/LICENSE_FOXIT").status, 200);
  const worker = docker("exec", staticServer, "find", "/usr/share/nginx/html/assets", "-name", "*.mjs").split("\n")[0];
  assert.ok(worker, "PDF module worker was not shipped");
  assert.equal(get(worker.replace("/usr/share/nginx/html", ""), "HEAD").type, "application/javascript");
  const wasm = docker("exec", staticServer, "find", "/usr/share/nginx/html/pdf-assets/wasm", "-name", "*.wasm").split("\n")[0];
  assert.ok(wasm, "PDF WASM assets were not shipped");
  assert.equal(get(wasm.replace("/usr/share/nginx/html", ""), "HEAD").type, "application/wasm");
  assert.equal(get("/pdf-assets/missing.file").status, 404);
  assert.equal(get("/api/health").status, 404);
  assert.equal(docker("exec", staticServer, "id", "-u"), "101");
  assert.equal(docker("exec", api, "id", "-u"), "1000");

  function edgeRequest(path, { method = "GET", body = "", headers = {}, port = 8443 } = {}) {
    return probe(`const https=require('node:https'),http=require('node:http');
const req=(${port === 8443 ? "https" : "http"}).request({hostname:${JSON.stringify(edge)},port:${port},
path:${JSON.stringify(path)},method:${JSON.stringify(method)},rejectUnauthorized:false,
headers:{host:'rently.example.com',...${JSON.stringify(headers)}}},res=>{const c=[];res.on('data',x=>c.push(x));res.on('end',()=>console.log(JSON.stringify({status:res.statusCode,headers:res.headers,body:Buffer.concat(c).toString()})));});
req.on('error',e=>{console.error(e.message);process.exit(1)});req.end(${JSON.stringify(body)});`);
  }
  await retry(() => assert.equal(edgeRequest("/api/health").status, 200));
  const redirect = edgeRequest("/login?from=test", { port: 8080 });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.location, "https://rently.example.com/login?from=test");
  const challenge = edgeRequest("/.well-known/acme-challenge/smoke-check", { port: 8080 });
  assert.equal(challenge.status, 200);
  assert.equal(challenge.body, "rently-acme-check");
  assert.equal(edgeRequest("/api?x=1").headers.location, "https://rently.example.com:8443/api/?x=1");
  const signedBody = '{ "id": "evt_test", "nested": { "amount": 1234 } }\n';
  const signed = edgeRequest("/api/webhooks/stripe?check=one%20two&x=1", {
    method: "POST", body: signedBody,
    headers: { "content-type": "application/json", "stripe-signature": "test-unaltered", "x-forwarded-for": "198.51.100.99" },
  });
  const echoed = JSON.parse(signed.body);
  assert.equal(echoed.url, "/webhooks/stripe?check=one%20two&x=1");
  assert.equal(echoed.method, "POST");
  assert.equal(echoed.sha256, createHash("sha256").update(signedBody).digest("hex"));
  assert.equal(echoed.headers["stripe-signature"], "test-unaltered");
  assert.equal(echoed.headers["x-forwarded-proto"], "https");
  assert.notEqual(echoed.headers["x-forwarded-for"], "198.51.100.99");
  assert.equal(signed.headers["cache-control"], "private, no-store");
  const multipart = "--check\r\nContent-Disposition: form-data; name=documents; filename=test.pdf\r\nContent-Type: application/pdf\r\n\r\n%PDF-test\r\n--check--\r\n";
  const upload = JSON.parse(edgeRequest("/api/house/rooms/test/documents?download=true", {
    method: "POST", body: multipart, headers: { "content-type": "multipart/form-data; boundary=check" },
  }).body);
  assert.equal(upload.url, "/house/rooms/test/documents?download=true");
  assert.equal(upload.sha256, createHash("sha256").update(multipart).digest("hex"));
  // Exercise an upload above Nginx's default 1 MiB and the configured 40 MiB cap.
  const large = probe(`const https=require('node:https'),body=Buffer.alloc(2*1024*1024,65);
const req=https.request({hostname:${JSON.stringify(edge)},port:8443,path:'/api/upload?large=1',method:'POST',rejectUnauthorized:false,
headers:{host:'rently.example.com','content-type':'multipart/form-data; boundary=large','content-length':body.length}},res=>{const c=[];res.on('data',x=>c.push(x));res.on('end',()=>console.log(JSON.stringify({status:res.statusCode,body:Buffer.concat(c).toString()})))});
req.on('error',e=>{console.error(e.message);process.exit(1)});req.end(body);`);
  assert.equal(large.status, 200);
  assert.equal(JSON.parse(large.body).bytes, 2 * 1024 * 1024);
  const tooLarge = probe(`const https=require('node:https');
const req=https.request({hostname:${JSON.stringify(edge)},port:8443,path:'/api/upload',method:'POST',rejectUnauthorized:false,
headers:{host:'rently.example.com','content-length':41*1024*1024}},res=>{res.resume();res.on('end',()=>console.log(JSON.stringify({status:res.statusCode})))});
req.on('error',e=>{console.error(e.message);process.exit(1)});req.end();`);
  assert.equal(tooLarge.status, 413);

  // Force a DIFFERENT IP: occupy the old one before recreating the fixture API.
  const oldIP = docker("inspect", api, "--format", `{{(index .NetworkSettings.Networks "${network}").IPAddress}}`);
  docker("rm", "-f", api);
  start("ip-holder", backend, ["--ip", oldIP, "--entrypoint", "node"], ["-e", "setInterval(()=>{},1000)"]);
  api = start("api-recreated", backend, ["--network-alias", "rently-backend",
    "--mount", `type=bind,source=${temp},target=/checks,readonly`, "--entrypoint", "node"], ["/checks/echo.cjs"]);
  await new Promise(resolve => setTimeout(resolve, 12000));
  await retry(() => assert.equal(edgeRequest("/api/health?recreated=1").status, 200));
  console.log("PASS: two-service Compose/no published ports, non-root/read-only frontend, SPA/PDF assets, HTTPS/ACME, redirects, API prefix/query/body/signature preservation, upload size limits, forwarded headers, cache policy, and DNS recovery after a changed API IP.");
} catch (error) {
  for (const name of containers) console.error(run("docker", ["logs", "--tail", "20", name], true));
  throw error;
} finally {
  for (const name of containers.reverse()) run("docker", ["rm", "-f", name], true);
  if (networkCreated) run("docker", ["network", "rm", network], true);
  const rel = relative(resolve(tmpdir()), resolve(temp));
  if (!rel.startsWith("..") && !isAbsolute(rel) && basename(temp).startsWith("rently-container-check-")) {
    rmSync(temp, { recursive: true, force: true });
  }
}
