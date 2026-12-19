import { JsonLogger } from './json.logger';
import { TSKVLogger } from './tskv.logger';

describe('JsonLogger', () => {
  it('сохраняет типы сообщения и параметров без лишнего массива', () => {
    const line = new JsonLogger().formatMessage(
      'warn',
      { id: 2 },
      false,
      'Films',
    );
    expect(JSON.parse(line)).toEqual({
      level: 'warn',
      message: { id: 2 },
      optionalParams: [false, 'Films'],
    });
  });
});

describe('TSKVLogger', () => {
  it('экранирует разделители и обратный слеш в одной строке', () => {
    expect(
      new TSKVLogger().formatMessage('log', 'a\tb\r\nc\\d', 42, 'Films'),
    ).toBe('level=log\tmessage=a\\tb\\r\\nc\\\\d\toptionalParams=[42,"Films"]');
  });

  it('записывает объект в одно поле', () => {
    expect(new TSKVLogger().formatMessage('debug', { id: 1 })).toBe(
      'level=debug\tmessage={"id":1}\toptionalParams=[]',
    );
  });
});

describe.each([new JsonLogger(), new TSKVLogger()])('%p', (logger) => {
  afterEach(() => {
    jest.restoreAllMocks();
  });
  const levels = [
    ['log', 'log'],
    ['warn', 'warn'],
    ['error', 'error'],
    ['debug', 'debug'],
    ['verbose', 'log'],
    ['fatal', 'error'],
  ] as const;
  it.each([...levels])(
    '%s выводит одну запись в console.%s',
    (level, method) => {
      const spy = jest
        .spyOn(console, method)
        .mockImplementation(() => undefined);
      logger[level]('test', 'Context');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        logger.formatMessage(level, 'test', 'Context'),
      );
    },
  );
});
