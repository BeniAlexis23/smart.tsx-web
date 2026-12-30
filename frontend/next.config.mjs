export default {
  devIndicators: false,
  poweredByHeader: false,
  ...(process.env.STANDALONE === "1" && {
    output: "standalone",
    outputFileTracingRoot: new URL("../", import.meta.url).pathname,
  }),
};
