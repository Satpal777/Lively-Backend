import { kafkaClient } from './client.js';

async function setup() {
    const admin = kafkaClient.admin();

    console.log(`Kafka Admin Connecting...`);
    await admin.connect();
    console.log(`Kafka Admin Connecting Success...`);

    console.log(`Ensuring topic has 2 partitions...`);
    try {
        await admin.createPartitions({
            topicPartitions: [{ topic: 'location-updates', count: 2 }],
        });
        console.log(`Partitions increased to 2.`);
    } catch (err) {
        if (err.name === 'KafkaJSProtocolError' && err.code === 37) {
            console.log('Topic already has 2 or more partitions.');
        } else {
            // If it doesn't exist yet, create it
            await admin.createTopics({
                topics: [{ topic: 'location-updates', numPartitions: 2 }],
            });
            console.log('Topic created with 2 partitions.');
        }
    }

    await admin.disconnect();
}

setup();
