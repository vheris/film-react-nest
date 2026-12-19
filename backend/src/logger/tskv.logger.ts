import { Injectable, LogLevel } from '@nestjs/common';
import { StructuredLogger } from './structured.logger';

function escapeValue(value: unknown): string {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\0/g, '\\0');
}

@Injectable()
export class TSKVLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ) {
    return [
      `level=${level}`,
      `message=${escapeValue(message)}`,
      `optionalParams=${escapeValue(optionalParams)}`,
    ].join('\t');
  }
}
