import { Injectable, LogLevel } from '@nestjs/common';
import { StructuredLogger } from './structured.logger';

@Injectable()
export class JsonLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ) {
    return JSON.stringify({ level, message, optionalParams });
  }
}
