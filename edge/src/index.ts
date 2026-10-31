export default {
  async fetch(request, env): Promise<Response> {
    const incomingUrl = new URL(request.url);
    const originUrl = new URL(env.ORIGIN);

    // Preserve the requested path and query parameters.
    const targetUrl = new URL(
      incomingUrl.pathname + incomingUrl.search,
      originUrl.origin
    );

    // Preserve the original request headers and identify the original host.
    const headers = new Headers(request.headers);
    headers.set("X-Forwarded-Host", incomingUrl.host);
    headers.set("X-Forwarded-Proto", incomingUrl.protocol.replace(":", ""));

    // Forward the request to Amplify.
    const upstreamRequest = new Request(targetUrl.toString(), {
      method: request.method,
      headers,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : request.body,
      redirect: "manual",
    });

    const upstreamResponse = await fetch(upstreamRequest);

    // Return the Amplify response without changing its HTML.
    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: upstreamResponse.headers,
    });
  },
} satisfies ExportedHandler<Env>;