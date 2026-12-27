# lively-backend

## Local development

1. Install dependencies with `bun install`.
2. Configure development credentials for authentication, Kafka, and PostgreSQL. Keep local settings out of version control.
3. Run `bun run dev` to start the server from `src/index.js`.
4. Check the HTTP endpoint with `curl http://localhost:5000/`.

The HTTP endpoint confirms that Express is responding. Socket connections also require an authentication token. The separate database processor runs with `bun run db`.

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.3.8. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
