import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
dotenv.config();

export const kafkaClient = new Kafka({
    clientId: 'lively',
    brokers: process.env.KAFKA_BROKERS.split(','),
    connectionTimeout: 10000,
    requestTimeout: 30000,
});
