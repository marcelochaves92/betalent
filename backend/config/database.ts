import app from '@adonisjs/core/services/app'
import env from '#start/env'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  connection: env.get('DB_CONNECTION') ?? 'mysql',
  connections: {
    sqlite: {
      client: 'better-sqlite3',
      connection: {
        filename: app.tmpPath('db.sqlite3'),
      },
      useNullAsDefault: true,
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
      schemaGeneration: {
        enabled: true,
        rulesPaths: ['./database/schema_rules.js'],
      },
      seeders: {
        paths: ['database/seeders'],
      },
    },
    mysql: {
      client: 'mysql2',
      connection: {
        host: env.get('MYSQL_HOST') ?? process.env.MYSQL_HOST ?? '127.0.0.1',
        port: env.get('MYSQL_PORT') ?? Number(process.env.MYSQL_PORT) ?? 3306,
        user: env.get('MYSQL_USER') ?? process.env.MYSQL_USER ?? 'root',
        password: env.get('MYSQL_PASSWORD') ?? process.env.MYSQL_PASSWORD ?? '',
        database: env.get('MYSQL_DB') ?? process.env.MYSQL_DB ?? 'multigateway',
      },
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
      seeders: {
        paths: ['database/seeders'],
      },
      schemaGeneration: {
        enabled: true,
        rulesPaths: ['./database/schema_rules.js'],
      },
      debug: app.inDev,
    },
  },
})

export default dbConfig
