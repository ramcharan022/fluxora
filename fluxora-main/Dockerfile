FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY . .
# The application applies its idempotent PostgreSQL schema before seeding or serving.
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["npm","start"]
