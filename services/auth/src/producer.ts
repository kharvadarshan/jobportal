import { Kafka, Producer, Admin } from 'kafkajs';
import dotenv from 'dotenv';
dotenv.config();

let producer:Producer | undefined;


const REQUIRED_TOPICS = ["send-mail","otp-send-mail"];


export const connectKafka = async()=>{
        try{
            const kafka = new Kafka({
                        clientId:"auth-service",
                        brokers:[process.env.KAFKA_BROKER || "localhost:9092"]
                    });
            
            const admin = kafka.admin();

            try {
            await admin.connect();
            console.log("✅Connected to Kafka Admin.")

            const existingTopics = await admin.listTopics();
            const topicsToCreate = REQUIRED_TOPICS
            .filter((topic) => !existingTopics.includes(topic))
            .map((topic)=>({
                topic,
                numPartitions:1,
                replicationFactor:1,
            }))
            
                if( topicsToCreate?.length > 0){
                    await admin.createTopics({ topics: topicsToCreate });
    
                    topicsToCreate.forEach((t)=>
                        console.log(`Topic '${t.topic} created.'`)
                    );
                };
            }finally {
                
                await admin.disconnect();
                console.log("✅ Kafka Admin disconnected.");
            }


            producer = kafka.producer();
            await producer.connect();

            console.log("✅ connected to kafka producer.");   
        }catch(error)
        {
             console.log("❌Failed to connect to kafka.",error);

             if(producer) {
                try {
                    await producer.disconnect();
                }catch(err) {
                    console.error("Error disconnecting producer:",err);
                }
             }
             console.warn("⚠️ Application will continue  without Kafka");
        }
};


export const publishToTopic  = async(topic:string,message:any) =>{
    if(!producer){
        console.warn("⚠️Kafka producer is not initialized.");
        return false;
    }

    try{
    
        await producer.send({
            topic:topic,
            messages: [
                {
                    value: JSON.stringify(message),
                    timestamp: Date.now().toString(),
                }
            ]
        });

        console.log(`✅ Message published to topic: ${topic}`);
        return true;

    }catch(error)
    {
        console.log("❌Failed to publish message to kafka",error);
        return false;
    }
};

export const disconnectKafka = async()=>{
    if(!producer){
        return;
    }

    try {

        await producer.disconnect();
        console.log("✅ Kafka Producer disconnected.");

    }catch(error){

        console.error("❌ Error disconnecting from Kafka: ",error);
    }


};


