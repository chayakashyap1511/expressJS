import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET!;

const authMiddleware = (requiredRole?: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const token = req.header('Authorization');

        if (!token) {
            return res.status(401).json({ message: 'No token, authorization denied' });
        }

        try {
            const decoded = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET) as any;
            (req as any).user = decoded.user;

            console.log('Token User Role========', (req as any).user.role);
            if (requiredRole && (req as any).user.role !== requiredRole) {
                console.log('requiredRole=============', requiredRole);
                return res.status(403).json({ message: 'Access denied, insufficient permissions' });
            }

            next();
        } catch (err) {
            res.status(401).json({ message: 'Token is not valid' });
        }
    };
};

export default authMiddleware;