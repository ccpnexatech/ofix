import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { configure } from './create-app.js'
import { readEnvironment } from './shared/infrastructure/environment.js'

const { PORT } = readEnvironment()
await configure(await NestFactory.create(AppModule)).listen(PORT)
