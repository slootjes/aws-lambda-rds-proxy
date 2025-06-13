import { Signer } from '@aws-sdk/rds-signer';
import pg, { type ClientConfig, type Client as ClientInterface } from 'pg';
import { getCertificate } from './Rds.js';

const { Client } = pg;

let clientPromise: ClientInterface | Promise<ClientInterface> | null = null;

export async function getConfig(): Promise<ClientConfig> {
  const signer = new Signer({
    hostname: process.env.PGHOST!,
    port: Number(process.env.PGPORT),
    username: process.env.PGUSER!,
  });

  return {
    password: await signer.getAuthToken(),
    connectionTimeoutMillis: 3000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10_000,
    ssl: {
      ca: getCertificate(),
    },
  };
}

export async function getClient(): Promise<ClientInterface> {
  if (clientPromise === null) {
    clientPromise = getConfig()
      .then((config: ClientConfig) => {
        const client = new Client(config);
        client.on('error', (err: Error) => {
          console.error('Postgres error', err.stack);
          clientPromise = null;
        });
        client.on('end', () => {
          console.error('Postgres ended');
          clientPromise = null;
        });

        return client;
      })
      .then((client: ClientInterface) => client.connect().then(() => client));
  }

  return clientPromise as Promise<ClientInterface>;
}
