import { Module } from '@nestjs/common'
import { ConfigModule as NestConfigModule } from '@nestjs/config'
import * as Joi from 'joi'

@Module({
    imports:[ NestConfigModule.forRoot({
        validationSchema: Joi.object({
            MONGODB_URI: Joi.string().required()        
        }),
        envFilePath: '.env',
        isGlobal: true,
    })],
})
export class ConfigModule {}
