import { createAuthRouteHandler } from '@zavoddan/auth/server';

export const { POST } = createAuthRouteHandler({ client: 'factory' });
