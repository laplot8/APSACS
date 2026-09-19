import app from './app';
import { env } from './config/environment';
import { connectDatabase, disconnectDatabase } from './config/database';
import logger from './utils/logger.util';

async function start(){
  await connectDatabase();
  const server=app.listen(env.PORT,()=>logger.info(`Server listening on port ${env.PORT} (${env.NODE_ENV})`));
  let shuttingDown=false;
  const shutdown=async(signal:string)=>{if(shuttingDown)return;shuttingDown=true;logger.info(`${signal} received, shutting down`);server.close(async()=>{await disconnectDatabase();process.exit(0);});setTimeout(()=>process.exit(1),10000).unref();};
  process.on('SIGTERM',()=>void shutdown('SIGTERM')); process.on('SIGINT',()=>void shutdown('SIGINT'));
  process.on('unhandledRejection',(reason)=>{logger.error('Unhandled rejection',reason);void shutdown('unhandledRejection');});
  process.on('uncaughtException',(error)=>{logger.error('Uncaught exception',error);void shutdown('uncaughtException');});
}
void start().catch(error=>{logger.error('Failed to start server',error);process.exit(1);});
