export const sendRequestError = (code: number, message?: string) => {
  throw createError({
    statusCode: code,
    message: message,
  })
}
