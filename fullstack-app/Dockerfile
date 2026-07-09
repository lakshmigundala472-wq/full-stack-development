FROM node:18-alpine

WORKDIR /app

# Copy shared utilities first
COPY shared ./shared

# Copy app package files
COPY fullstack-app/package*.json ./

# Install dependencies
RUN npm install --production

# Copy application code
COPY fullstack-app/. .

# Expose port
EXPOSE ${PORT:-3000}

# Start application
CMD ["npm", "start"]
