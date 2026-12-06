/** Chyba validácie v dátovej vrstve; `message` je slovenská hláška pre používateľa. */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
