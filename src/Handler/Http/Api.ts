import lambdaApi, { type Request, type Response } from 'lambda-api';
import { APIGatewayEvent, Context } from 'aws-lambda';
import { getClient } from '../../Service/Postgres.js';

const api = lambdaApi.default({
  base: '/api',
  errorHeaderWhitelist: [
    'Access-Control-Allow-Origin',
    'Access-Control-Allow-Methods',
    'Access-Control-Allow-Headers',
    'Access-Control-Allow-Credentials',
  ],
});

api.get('ping', async (_req: Request, res: Response) => {
  res.json('pong');
});

api.get('db', async (_req: Request, res: Response) => {
  const db = await getClient();
  const result = await db.query('SELECT now(), version()');

  res.json(result.rows[0]);
});

export const handle = async (event: APIGatewayEvent, context: Context) => api.run(event, context);
