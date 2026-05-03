import { kafkaClient } from '../kafka/client.js';


async function kafkaConsumer(groupId = 'socket-server-5000') {
    const kafkaConsumer = kafkaClient.consumer({
        groupId: groupId,
    });
    await kafkaConsumer.connect();

    await kafkaConsumer.subscribe({
        topics: ['location-updates'],
        fromBeginning: true,
    });

    return kafkaConsumer
}

async function kafkaProducer() {
    const kafkaProducer = kafkaClient.producer();
    await kafkaProducer.connect();
    return kafkaProducer
}

export { kafkaConsumer, kafkaProducer };