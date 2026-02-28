# Multi-stage build for Angular
FROM node:18-alpine AS build

WORKDIR /app

# Configure npm for better network reliability
RUN npm config set fetch-retries 10 && \
    npm config set fetch-retry-mintimeout 30000 && \
    npm config set fetch-retry-maxtimeout 180000 && \
    npm config set registry https://registry.npmjs.org/ && \
    npm config set maxsockets 1

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
# Use npm install instead of npm ci to handle package.json/lock file mismatches
# This is necessary when package.json was modified but lock file wasn't updated
RUN for i in 1 2 3; do \
        echo "Attempt $i: Installing dependencies with npm install..." && \
        npm install --legacy-peer-deps && break || \
        (echo "Attempt $i failed. Waiting before retry..." && \
         sleep $((i * 10)) && \
         [ $i -eq 3 ] && exit 1 || true); \
    done

# Copy source code
COPY . .

# Build application
RUN npm run build -- --configuration production

# Production stage
FROM nginx:alpine AS production

# Copy built app
COPY --from=build /app/dist/property-rental /usr/share/nginx/html

# Copy nginx configuration
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

