const json = schema => ({ 'application/json': { schema } })
const object = properties => ({ type: 'object', properties })
const string = example => ({ type: 'string', example })
const response = (description, properties) => ({ description, content: json(object(properties)) })
const user = { $ref: '#/components/schemas/User' }

function auth(operationId, summary, success) {
    return {
        post: {
            tags: ['Authentication'], operationId, summary,
            requestBody: {
                required: true,
                content: json({ $ref: '#/components/schemas/Credentials' })
            },
            responses: {
                ...success,
                400: response('Missing credentials', { error: string('Email and password are required') }),
                401: response('Authentication failed', { error: string('Invalid login credentials') })
            }
        }
    }
}

function protectedGet(operationId, summary, success) {
    return {
        get: {
            tags: ['Protected'], operationId, summary,
            security: [{ bearerAuth: [] }],
            responses: {
                ...success,
                401: response('Missing or invalid bearer token', {
                    error: { type: 'string', enum: ['401 Unauthorized', 'Invalid token'] }
                })
            }
        }
    }
}

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'API reference',
        version: '1.0.0',
        description: 'Try the public endpoint without signing in. For protected requests, log in and paste the access token into **Authorize**. Swagger adds the Bearer prefix.'
    },
    tags: [{ name: 'Authentication' }, { name: 'Public' }, { name: 'Protected' }],
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
        },
        schemas: {
            Credentials: {
                type: 'object', required: ['email', 'password'],
                properties: {
                    email: { ...string('user@example.com'), format: 'email' },
                    password: { type: 'string', format: 'password', writeOnly: true }
                }
            },
            User: object({
                id: { type: 'string', format: 'uuid' },
                email: { ...string('user@example.com'), format: 'email' }
            })
        }
    },
    paths: {
        '/auth/signup': auth('signup', 'Create an account', {
            201: response('Account created', { message: string('Success'), user })
        }),
        '/auth/login': auth('login', 'Log in', {
            200: response('Copy the value of `"token "` (including the trailing space in the field name) for Authorize.', {
                'token ': string('<access-token>'), refresh_token: string('<refresh-token>')
            })
        }),
        '/public/info': {
            get: {
                tags: ['Public'], operationId: 'info', summary: 'Get public information',
                responses: {
                    200: response('Public greeting', { message: string('Welcome stranger! This info is public.') })
                }
            }
        },
        '/protected/profile': protectedGet('profile', 'Get your profile', {
            200: response('Current user', { user })
        }),
        '/protected/dashboard': protectedGet('dashboard', 'Get your dashboard', {
            200: response('Dashboard greeting', { message: string('Welcome to your dashboard!') })
        }),
        '/auth/logout': protectedGet('logout', 'Log out', {
            204: { description: 'No content. Clear the saved token in Authorize.' }
        })
    }
}
