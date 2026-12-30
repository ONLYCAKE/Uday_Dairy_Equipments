import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

export function apiSuccess<T>(data: T, meta?: Record<string, unknown>, status = 200) {
  return NextResponse.json(
    meta ? { data, meta } : { data },
    { status }
  );
}

export function apiError(
  code: string,
  message: string,
  status = 400,
  fields?: Record<string, string[]>
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(fields ? { fields } : {}),
        requestId: randomUUID(),
      },
    },
    { status }
  );
}
