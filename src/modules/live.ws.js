import { z } from 'zod';
import { kafkaConsumer, kafkaProducer } from '../kafka.js';

const LocationUpdateSchema = z.object({
    username: z.string().min(1, "Username is required").max(100),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
});

// Start Kafka components
const consumer = await kafkaConsumer();
const producer = await kafkaProducer();
const activeUsers = new Map();

export function setupLiveSockets(io) {
    // Consume location updates from Kafka and broadcast to clients
    consumer.run({
        eachMessage: async ({ topic, partition, message, heartbeat }) => {
            try {
                const data = JSON.parse(message.value.toString());

                // Update local state snapshot (always do this for history)
                activeUsers.set(data.id, {
                    username: data.username,
                    lat: data.lat,
                    lng: data.lng,
                    timestamp: message.timestamp // Use Kafka message timestamp
                });

                // Only broadcast to live users if the message is "fresh" (e.g. within last 30s)
                // This prevents "broadcast storms" of old history when the server restarts
                const isFresh = Date.now() - parseInt(message.timestamp) < 30000;

                if (isFresh) {
                    io.emit('server:location:update', {
                        id: data.id,
                        username: data.username,
                        latitude: data.lat,
                        longitude: data.lng,
                    });
                }

                await heartbeat();
            } catch (err) {
                console.error("Error processing Kafka message:", err);
            }
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected to live socket: ${socket.id}`);

        // Send current snapshot of all active users to the new connection
        // This snapshot is built from Kafka history on server start
        activeUsers.forEach((data, id) => {
            socket.emit('server:location:update', {
                id,
                username: data.username,
                latitude: data.lat,
                longitude: data.lng
            });
        });

        socket.on('location_update', async (data) => {
            try {
                const validatedData = LocationUpdateSchema.parse(data);

                const displayName = socket.user?.name || socket.user?.email || validatedData.username;

                await producer.send({
                    topic: 'location-updates',
                    messages: [
                        {
                            key: socket.id,
                            value: JSON.stringify({
                                id: socket.id,
                                username: displayName,
                                lat: validatedData.lat,
                                lng: validatedData.lng
                            }),
                        },
                    ],
                });
            } catch (error) {
                if (error instanceof z.ZodError) {
                    socket.emit('error', {
                        message: 'Invalid data format',
                        errors: error.issues
                    });
                } else {
                    console.error('Socket error:', error);
                }
            }
        });

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id}`);
            // Note: In a Kafka-based system, we might want to broadcast disconnection
            // if we track it in Kafka, otherwise socket.io broadcast still works for peer-to-peer cleanup.
            socket.broadcast.emit('user_disconnected', { id: socket.id });
        });
    });
}
