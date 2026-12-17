import { defineConfig, loadEnv, type Plugin } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

function localGeminiRagMiddleware(mode: string): Plugin {
  return {
    name: 'local-gemini-rag-api',
    configureServer(server) {
      server.middlewares.use('/api/rag', async (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        if (req.method !== 'POST') {
          next()
          return
        }

        try {
          const env = loadEnv(mode, process.cwd(), '')
          const chunksRaw: Buffer[] = []
          for await (const chunk of req) {
            chunksRaw.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
          }
          const parsed = JSON.parse(Buffer.concat(chunksRaw).toString('utf8') || '{}')
          const { generateGroundedAnswer } = await import('./api/rag.js')
          const result = await generateGroundedAnswer({
            query: parsed?.query,
            chunks: parsed?.chunks,
            history: parsed?.history,
            apiKey: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
            model: env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
          })
          res.statusCode = result.status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result.body))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Local API error',
              fallback: true,
            })
          )
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    localGeminiRagMiddleware(mode),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
  assetsInclude: ['**/*.svg', '**/*.csv'],
}))
