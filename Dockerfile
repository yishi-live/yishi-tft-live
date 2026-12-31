# 弈势 · 云顶之弈实时数据
# 构建：docker build -t yishi .    运行：docker run -p 8787:8787 -d yishi
FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8787
ENV HOST=0.0.0.0

COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --prod --frozen-lockfile

COPY server ./server
COPY public ./public
COPY scripts ./scripts
COPY data/catalog.json ./data/catalog.json
COPY data/snapshots ./data/snapshots

EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8787/api/status || exit 1
CMD ["node", "server/index.mjs"]
