/**
 * Swagger API Documentation Configuration
 */

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CodeAlpha Full-Stack APIs',
      version: '1.0.0',
      description: 'Complete REST API documentation for all three applications',
      contact: {
        name: 'CodeAlpha Support',
        url: 'https://codealpha.dev'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'E-Commerce API'
      },
      {
        url: 'http://localhost:3001',
        description: 'Social Media API'
      },
      {
        url: 'http://localhost:3002',
        description: 'Full-Stack API'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Bearer token for API authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            name: {
              type: 'string',
              example: 'John Doe'
            },
            email: {
              type: 'string',
              example: 'john@example.com'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Product: {
          type: 'object',
          properties: {
            id: {
              type: 'integer'
            },
            name: {
              type: 'string'
            },
            price: {
              type: 'number'
            },
            description: {
              type: 'string'
            },
            stock: {
              type: 'integer'
            },
            image: {
              type: 'string'
            }
          }
        },
        Post: {
          type: 'object',
          properties: {
            id: {
              type: 'integer'
            },
            authorId: {
              type: 'integer'
            },
            content: {
              type: 'string'
            },
            likes: {
              type: 'array',
              items: {
                type: 'integer'
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            statusCode: {
              type: 'integer'
            },
            error: {
              type: 'string'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            statusCode: {
              type: 'integer'
            },
            message: {
              type: 'string'
            },
            data: {
              type: 'object'
            }
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: []
};

const specs = swaggerJsdoc(options);
module.exports = specs;
