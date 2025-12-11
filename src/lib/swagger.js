import { createSwaggerSpec } from 'next-swagger-doc';

export const getApiDocs = async () => {
  const spec = createSwaggerSpec({
    // Laisse apiFolder par sécurité, mais la clé 'apis' ci-dessous est celle qui compte
    apiFolder: 'app/api', 
    
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Apprends-moi API',
        version: '1.0',
      },
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      security: [],
    },
    
    // 👇 C'EST ICI LA CLÉ DU SUCCÈS 👇
    // On force le scanner à regarder tous les fichiers .js dans app/api et ses sous-dossiers
    apis: ['src/app/api/**/*.js', './src/app/api/**/*.jsx'], 
  });
  
  return spec;
};