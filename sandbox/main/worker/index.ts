export default {
  fetch: (req, info) => {
    console.log('info', info)

    return Response.json({ message: 'Served by Sandbox' })
  },
} satisfies Deno.ServeDefaultExport
