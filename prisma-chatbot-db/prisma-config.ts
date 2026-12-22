import { defineConfig } from 'prisma/config'
import 'dotenv/config'

export default defineConfig({
  schema: 'schema.prisma',
  migrations: { path: '../prisma-chatbot-db/migrations' },
  datasource: { url: 'postgresql://postgres:password@172.25.0.11:5432' },
})
