/** Barrel router — mounts all NexusHealth API routes. */

import { Router } from 'express';
import claimsRouter  from './claims.js';
import contactRouter from './contact.js';
import chatRouter    from './chat.js';
import fhirRouter    from './fhir.js';
import searchRouter  from './search.js';
import seedRouter    from './seed.js';
import demoRouter    from './demo.js';

const router: Router = Router();

router.use('/claims',        claimsRouter);
router.use('/contact',       contactRouter);
router.use('/chat',          chatRouter);
router.use('/fhir',          fhirRouter);
router.use('/search',        searchRouter);
router.use('/seed',          seedRouter);
router.use('/demo/pipeline', demoRouter);

export default router;
