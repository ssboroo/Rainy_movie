export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { monitor } = await import("./lib/monitor");
    monitor();
  }
}
