FROM node:18-alpine

WORKDIR /app

# Copy shared utilities first
COPY shared ./shared

# Copy app package files
COPY task2-social-media/package*.json ./

# Install dependencies
RUN npm install --production

# Copy application code
COPY task2-social-media/. .

# Expose port
EXPOSE ${PORT:-3000}

# Start application
CMD ["npm", "start"]
