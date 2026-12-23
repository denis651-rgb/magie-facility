import { registerHooks } from 'node:module'

// The server-rendering tests inspect markup; Next.js normally loads CSS.
registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith('file:') && url.endsWith('.css')) {
      return { format: 'module', source: 'export default {}', shortCircuit: true }
    }
    return nextLoad(url, context)
  },
})
