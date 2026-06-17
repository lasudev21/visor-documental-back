import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

type AuthTokenPayload = JwtPayload & {
  userId?: string | number;
};

const getBearerToken = (authorizationHeader?: string) => {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
};

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = getBearerToken(req.header("authorization"));

  if (!token) {
    return res.status(401).json({
      ok: false,
      message: "Unauthorized: missing or invalid Bearer token",
    });
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({
      ok: false,
      message: "Server JWT configuration missing",
    });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);

    if (typeof decoded === "string") {
      return res.status(401).json({
        ok: false,
        message: "Unauthorized: invalid token payload",
      });
    }

    const payload = decoded as AuthTokenPayload;
    const payloadUserId = payload.userId ?? payload.sub;

    if (!payloadUserId) {
      return res.status(401).json({
        ok: false,
        message: "Unauthorized: token without user identifier",
      });
    }

    req.userId = String(payloadUserId);

    return next();
  } catch {
    return res.status(401).json({
      ok: false,
      message: "Unauthorized: invalid or expired token",
    });
  }
};
