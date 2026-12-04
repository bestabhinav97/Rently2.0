const { start } = require("./harness");
start({ port: 3100, origin: "http://127.0.0.1:5174" }).then(runtime => {
  console.log("Isolated Rently test API ready on " + runtime.base);
  const stop = () => runtime.close().then(() => process.exit(0));
  process.once("SIGINT", stop); process.once("SIGTERM", stop);
}).catch(error => { console.error(error); process.exitCode = 1; });
