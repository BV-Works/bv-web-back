import { env } from '../config/env.js';

const createTurnstileError = (message, statusCode, code) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
};

export const verifyTurnstileToken = async ({ token, remoteIp }) => {
  let response;

  try {
    const body = new URLSearchParams({
      secret: env.turnstileSecretKey,
      response: token,
      ...(remoteIp ? { remoteip: remoteIp } : {}),
    });

    response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
        signal: AbortSignal.timeout(10_000),
      },
    );
  } catch {
    throw createTurnstileError(
      'Turnstile verification service is unavailable',
      503,
      'TURNSTILE_UNAVAILABLE',
    );
  }

  if (!response.ok) {
    throw createTurnstileError(
      'Turnstile verification service is unavailable',
      503,
      'TURNSTILE_UNAVAILABLE',
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw createTurnstileError(
      'Turnstile verification service is unavailable',
      503,
      'TURNSTILE_UNAVAILABLE',
    );
  }

  if (!result || typeof result.success !== 'boolean') {
    throw createTurnstileError(
      'Turnstile verification service is unavailable',
      503,
      'TURNSTILE_UNAVAILABLE',
    );
  }

  if (!result.success) {
    throw createTurnstileError(
      'Turnstile verification failed',
      400,
      'TURNSTILE_VERIFICATION_FAILED',
    );
  }

  if (
    typeof result.hostname !== 'string' ||
    typeof result.action !== 'string'
  ) {
    throw createTurnstileError(
      'Turnstile verification service is unavailable',
      503,
      'TURNSTILE_UNAVAILABLE',
    );
  }

  if (
    !env.turnstileAllowedHostnames.includes(result.hostname) ||
    result.action !== 'contact'
  ) {
    throw createTurnstileError(
      'Turnstile verification failed',
      400,
      'TURNSTILE_VERIFICATION_FAILED',
    );
  }

  return true;
};
