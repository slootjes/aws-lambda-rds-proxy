import createAPI, { type Request, type Response } from 'lambda-api';
import { APIGatewayEvent, Context } from 'aws-lambda';
import { getClient } from '../../Service/Postgres.js';

const api = createAPI({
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

api.get('verify', async (_req: Request, res: Response) => {
  const db = await getClient();
  const result = await db.query('SELECT session_user, pg_has_role(session_user, \'rds_iam\', \'MEMBER\') AS has_rds_iam;');

  res.json(result.rows[0]);
});

api.get('iam-grant', async (_req: Request, res: Response) => {
  const db = await getClient();
  await db.query('GRANT rds_iam TO postgres');

  res.json('OK');
});

api.get('iam-remove', async (_req: Request, res: Response) => {
  const db = await getClient();
  await db.query('REVOKE rds_iam FROM postgres');

  res.json('OK');
});

export const handle = async (event: APIGatewayEvent, context: Context) => api.run(event, context);
