
require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log('====================================');
            console.log('       DEPLOYFLOW BACKEND');
            console.log('====================================');
            console.log(`Server running on port ${PORT}`);
            console.log(`API: http://localhost:${PORT}`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log('====================================');
        });

    } catch (error) {
        console.error('Failed to start DeployFlow backend.');
        console.error(`Error type: ${error.name}`);
console.error(`Error code: ${error.code || 'Unknown'}`);
console.error(`Error code name: ${error.codeName || 'Unknown'}`);
console.error(`Authentication failure: ${/auth|credential|password/i.test(error.message || '')}`);
        process.exit(1);
    }
};

startServer();
