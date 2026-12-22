// src/worker.js
var worker_default = {
  async fetch(request, env, ctx) {
    return handle(request, env, { clientIp: request.headers.get("cf-connecting-ip") || "", waitUntil: /* @__PURE__ */ __name((p) => ctx.waitUntil(p), "waitUntil") });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
