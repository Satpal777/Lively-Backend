import { kafkaConsumer } from '../kafka.js';
import { db } from './db.js';
import { locationLogs } from './schema.js';

async function startDbProcessor() {
    console.log('Starting DB Processor Service...');

    const consumer = await kafkaConsumer('db-processor');
    console.log('DB Processor connected to Kafka.');

    await consumer.run({
        eachMessage: async ({ topic, partition, message, heartbeat }) => {
            try {
                const data = JSON.parse(message.value.toString());

                console.log(`[DB-LOG]: Saving location for ${data.username}`, new Date().toTimeString());

                await db.insert(locationLogs).values({
                    socketId: data.id,
                    username: data.username,
                    latitude: data.lat,
                    longitude: data.lng,
                });

                await heartbeat();

            } catch (err) {
                console.error('Error saving to DB:', err);
            }
        },
    });
}

startDbProcessor().catch(console.error);
