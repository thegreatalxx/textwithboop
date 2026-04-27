FROM node:22-alpine

# Install wget for health checks
RUN apk add --no-cache wget

WORKDIR /app

# Install dependencies first for caching
COPY package*.json ./
RUN npm install

# Copy source files
COPY . .

# Ensure Convex is deployed
RUN npx convex deploy --yes 2>/dev/null || true

# Default: run server
EXPOSE 3456
CMD ["npm", "run", "start"]