/** Chat IDs, artifact IDs and file names taken from a URL. Rules out "..", empty and hidden names. */
export const isSafeSegment = (value: string) => /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(value);
