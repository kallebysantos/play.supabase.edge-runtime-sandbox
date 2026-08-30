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

const sandboxes = new Map<string, { worker: EdgeRuntime.userWorkers; workdir: string }>()

export default {
  fetch: withSupabase({ auth: 'none', env }, async (req, ctx) => {
    const url = new URL(req.url)
    const action = url.pathname

    if (action === '/hello') {
      return Response.json({ hello: 'world' })
    }

    if (action.startsWith('/create')) {
      const id = '123' // crypto.randomUUID()
      const workdir = `/sandbox/sessions/${id}`

      await Deno.mkdir(workdir, { recursive: true })
      await Deno.copyFile('/sandbox/main/worker.ts', `${workdir}/index.ts`)

      const worker = await EdgeRuntime.userWorkers.create({
        servicePath: workdir,
      })

      const sandbox = {
        worker,
        workdir,
      }

      sandboxes.set(id, sandbox)

      const workerReq = new Request('http://sandbox/init', {
        method: 'POST',
        body: JSON.stringify({
          id,
          workerId: worker.key,
        }),
      })

      EdgeRuntime.applySupabaseTag(req, workerReq)

      return await sandbox.worker.fetch(workerReq)
    }

    if (action.startsWith('/terminate')) {
      const id = url.pathname.split('/').at(2)
      if (!id) {
        return new Response(null, { status: 400 })
      }

      const sandbox = sandboxes.get(id)
      if (!sandbox) {
        return new Response(null, { status: 404 })
      }

      const workerReq = new Request('http://sandbox/terminate', {
        method: 'POST',
        body: JSON.stringify({
          query: '123',
        }),
      })

      EdgeRuntime.applySupabaseTag(req, workerReq)

      return await sandbox.worker.fetch(workerReq)
    }

    return new Response()
  }),
} satisfies Deno.ServeDefaultExport
