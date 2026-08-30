import { withSupabase } from '@supabase/server'
import { resolveEnv } from '@supabase/server/core'

const { data: env, error: envError } = resolveEnv({
  publishableKeys: {
    default: '123',
  },
  secretKeys: {
    default: '123',
  },
  url: 'http://localhost',
})

if (envError) {
  throw envError
}

console.log('Sandbox server started')

export default {
  fetch: withSupabase({ auth: 'none', env }, async (req, ctx) => {
    const action = new URL(req.url).pathname
    if (action === '/hello') {
      return Response.json({ hello: 'world' })
    }

    if (action === '/create') {
      const worker = await EdgeRuntime.userWorkers.create({
        servicePath: '/sandbox/main/worker',
      })
      const res = await worker.fetch(req)
      return res
    }

    return Response.json({ hello: ctx.userClaims?.email })
  }),
} satisfies Deno.ServeDefaultExport
