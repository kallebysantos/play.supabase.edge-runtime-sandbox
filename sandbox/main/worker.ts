let worker = null

export default {
  fetch: async (req) => {
    console.log('req', req)

    const action = new URL(req.url).pathname
    if (action.startsWith('/init')) {
      if (worker) {
        console.log('Worker aleady exists', worker)
        return Response.json(worker, { status: 200 })
      }

      worker = await req.json()
      return Response.json(worker, { status: 201 })
    }

    if (action.startsWith('/terminate')) {
      console.log('Worker terminating', worker)
      worker = null
      return Response.json({ message: 'Terminating' }, { status: 201 })
    }

    return Response.json({ message: 'Served by Sandbox' })
  },
} satisfies Deno.ServeDefaultExport
