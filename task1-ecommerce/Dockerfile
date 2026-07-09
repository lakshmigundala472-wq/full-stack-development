FROM node:18-alpine

WORKDIR /app

# Copy entire project structure
COPY . .

# Navigate to ecommerce directory and install
WORKDIR /app/task1-ecommerce

RUN npm install --production

# Expose port
EXPOSE ${PORT:-3000}

# Start application
CMD ["npm", "start"]
