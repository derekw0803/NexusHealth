import { NextResponse } from 'next/server';
import { queryClaims, getStats, getClaim, updateClaim, decryptPHI, auditLog, getAuditLog } from '@/lib/claimsStore';

// PATCH /api/claims/hub — update stage (validate, queue, etc.)
export async function PATCH(request) {
  const body = await request.json().catch(() => null);
  if (!body?.claimId) return NextResponse.json({ error: 'claimId required' }, { status: 400 });
  const { claimId, hospitalId, stage } = body;
  const claim = await getClaim(claimId);
  if (!claim) return NextResponse.json({ error: 'Claim not found' }, { status: 404 });
  if (hospitalId && claim.hospitalId !== hospitalId)
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  await updateClaim(claimId, { stage });
  await auditLog({ hospitalId: claim.hospitalId, action: 'STAGE_UPDATED', resource: 'Claim/' + claimId, detail: 'Stage → ' + stage });
  return NextResponse.json({ success: true, claimId, stage });
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/claims/hub — Central Claims Repository
//
// Supported query params:
//   hospitalId  — filter to one hospital (required for non-admin)
//   stage       — filter by pipeline stage
//   denialCode  — filter by X12 denial code
//   limit       — max results (default 50, max 100)
//   offset      — pagination offset
//   claimId     — get single claim (full detail, PHI decrypted for authorized user)
//   view        — 'stats' | 'audit' | 'list' (default: list)
// ─────────────────────────────────────────────────────────────────────────────

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const hospitalId  = searchParams.get('hospitalId');
  const stage       = searchParams.get('stage');
  const denialCode  = searchParams.get('denialCode');
  const claimId     = searchParams.get('claimId');
  const view        = searchParams.get('view') || 'list';
  const limit       = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
  const offset      = parseInt(searchParams.get('offset') || '0');
  const includesPHI = searchParams.get('includePHI') === 'true';

  // ── Stats view — aggregate data only, no PHI ────────────────────────────
  if (view === 'stats') {
    const stats = await getStats(hospitalId);
    return NextResponse.json({
      stats,
      hospitalId:  hospitalId || 'all',
      generatedAt: new Date().toISOString(),
      phiIncluded: false,
    });
  }

  // ── Audit log view ────────────────────────────────────────────────────────
  if (view === 'audit') {
    const log = await getAuditLog(hospitalId, limit);
    return NextResponse.json({
      auditLog:    log,
      total:       log.length,
      hospitalId:  hospitalId || 'all',
      phiIncluded: false,
    });
  }

  // ── Single claim detail ────────────────────────────────────────────────────
  if (claimId) {
    const claim = await getClaim(claimId);
    if (!claim) {
      return NextResponse.json({ error: 'Claim not found', claimId }, { status: 404 });
    }

    // Row-level security: verify hospital match
    if (hospitalId && claim.hospitalId !== hospitalId) {
      await auditLog({ hospitalId, action: 'UNAUTHORIZED_CLAIM_ACCESS', resource: 'Claim/' + claimId, severity: 'HIGH' });
      return NextResponse.json({ error: 'Access denied — claim belongs to a different organization' }, { status: 403 });
    }

    // Log PHI access if decrypting
    if (includesPHI) {
      await auditLog({
        hospitalId: claim.hospitalId,
        userId:     searchParams.get('userId') || 'api',
        action:     'PHI_ACCESSED',
        resource:   'Claim/' + claimId,
        detail:     'Full claim with decrypted PHI requested',
        phiFields:  ['patientName','patientDOB','patientMRN','memberId','serviceDate'],
      });

      // Decrypt PHI fields for authorized access
      const full = {
        ...claim,
        patientName:    decryptPHI(claim.patientName),
        patientDOB:     decryptPHI(claim.patientDOB),
        patientMRN:     decryptPHI(claim.patientMRN),
        memberId:       decryptPHI(claim.memberId),
        serviceDate:    decryptPHI(claim.serviceDate),
        patientAddress: decryptPHI(claim.patientAddress),
        _phiDecrypted:  true,
        _accessedAt:    new Date().toISOString(),
      };
      return NextResponse.json({ claim: full, phiIncluded: true });
    }

    // Return with PHI as encrypted descriptors (default)
    return NextResponse.json({ claim, phiIncluded: false });
  }

  // ── List view — paginated claims, PHI stripped ────────────────────────────
  const result = await queryClaims({ hospitalId, stage, denialCode, limit, offset });

  await auditLog({
    hospitalId:  hospitalId || 'all',
    action:      'CLAIMS_LIST_VIEWED',
    resource:    'ClaimsHub',
    detail:      `Query: stage=${stage||'all'} denialCode=${denialCode||'all'} total=${result.total}`,
    phiIncluded: false,
  });

  return NextResponse.json({
    ...result,
    hospitalId:  hospitalId || 'all',
    filters:     { stage: stage || null, denialCode: denialCode || null },
    generatedAt: new Date().toISOString(),
    phiIncluded: false,
    _note:       'PHI fields are encrypted. Pass ?claimId=X&includePHI=true for authorized decryption.',
  });
}
