import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory', 'database'] as const),
  DB_CONNECTION: Env.schema.enum.optional(['mysql', 'sqlite'] as const),
  MYSQL_HOST: Env.schema.string.optional(),
  MYSQL_PORT: Env.schema.number.optional(),
  MYSQL_USER: Env.schema.string.optional(),
  MYSQL_PASSWORD: Env.schema.string.optional(),
  MYSQL_DB: Env.schema.string.optional(),
  GATEWAY_1_URL: Env.schema.string.optional(),
  GATEWAY_2_URL: Env.schema.string.optional(),
  GATEWAY_1_EMAIL: Env.schema.string.optional(),
  GATEWAY_1_TOKEN: Env.schema.string.optional(),
  GATEWAY_2_AUTH_TOKEN: Env.schema.string.optional(),
  GATEWAY_2_AUTH_SECRET: Env.schema.string.optional(),
})
