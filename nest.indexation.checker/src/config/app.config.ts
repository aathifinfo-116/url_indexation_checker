export const appConfig = () => {
    return {
        environment: process.env.ENV_MODE || 'DEVELOPMENT',
        database: {
            type: 'postgres',
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 5432,     
            name: process.env.DB_NAME || 'indexation_checker',
            username: process.env.DB_USERNAME || 'postgres',
            password: process.env.DB_PASSWORD || 'Y --- IGNORE ---',
            synchronize: true, 
            autoLoadEntities: true,
        }
    }
}