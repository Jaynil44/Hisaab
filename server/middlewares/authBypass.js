//by GEMINI.
import { requireAuth } from '@clerk/express';

//this one bypasses the auth when in testing mode, and works normally in prod.
//its just that this if condition shouldn't pass in prod.

const protectRoute = (req, res, next) => {
    // 1. DEV BYPASS: Check for the special header
    if (process.env.NODE_ENV !== 'production' && req.headers['x-test-user-id']) {
        console.log(`⚠️  TEST MODE: Bypassing Clerk for User ${req.headers['x-test-user-id']}`);
        
        // Manually inject the auth object that Clerk usually provides
        req.auth = { 
            userId: req.headers['x-test-user-id'],
            sessionId: "test_session_mock",
            claims: {} 
        };
        
        return next(); // Skip to the controller
    }

    // 2. PRODUCTION/NORMAL: Call the real Clerk middleware
    // requireAuth() returns a function, so we execute it with (req, res, next)
    return requireAuth()(req, res, next);
};

export default protectRoute;