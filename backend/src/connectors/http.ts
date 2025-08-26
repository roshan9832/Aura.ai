import { register } from './sdk';

console.log('[Connector] Loading HTTP/Webhook connector...');

register({
  key: 'http',
  name: 'HTTP / Webhook',
  version: '0.1.0',
  ops: {
    // This is a "virtual" trigger, it doesn't poll or have a webhook registration.
    // It's activated by the webhook endpoint in the API directly.
    receive: {
        type: 'trigger',
        op: async (ctx, input, cfg) => {
            console.log('[HTTP Connector] "receive" trigger fired with input:', input);
            return input;
        }
    },
    // This is a standard action to make an outbound HTTP POST request.
    post: {
        type: 'action',
        op: async (ctx, input, cfg) => {
            console.log(`[HTTP Connector] "post" action firing. URL: ${cfg.url}, Payload:`, input);
            const res = await fetch(cfg.url, {
                method: 'POST',
                body: JSON.stringify(input),
                headers: {'content-type':'application/json'}
            });

            if (!res.ok) {
                console.error(`[HTTP Connector] POST request failed with status: ${res.status}`);
                throw new Error(`Request failed with status ${res.status}`);
            }

            console.log(`[HTTP Connector] POST request successful with status: ${res.status}`);
            return { status: res.status, body: await res.text() };
        }
    }
  }
});

console.log('[Connector] HTTP/Webhook connector loaded.');
