# ServEase – CMR Technical Campus Security Specification

## 1. Data Invariants
1. A user cannot self-escalate their `role` to `admin`, `faculty`, or `staff` during `/users/{userId}` creation or update; only `admin` accounts can modify role privileges.
2. PII fields inside `/users/{userId}` (`email`, `collegeId`, `rollNumber`, `authorizedContact`) are readable only by the owning user (`userId == request.auth.uid`) or an `admin`.
3. A `SupportRequest` can only be created with `studentUid == request.auth.uid`, initial `status == 'Pending'`, and server timestamp `createdAt == request.time`.
4. Students can read and list only their own `SupportRequest` and `Appointment` documents (`resource.data.studentUid == request.auth.uid`).
5. Once a `SupportRequest` reaches terminal status `'Closed'`, only an `admin` can modify it.
6. Internal staff notes (`isInternalNote == true`) inside `/supportRequests/{requestId}/updates/{updateId}` are readable only by `staff`, `faculty`, or `admin`.
7. Private 1-to-1 `/conversations/{conversationId}` and `/conversations/{conversationId}/messages/{messageId}` are readable and writable strictly by `studentUid` or `mentorUid` of the conversation (never other students).
8. Public catalogs (`departments`, `supportCategories`, `supportServices`, `facultyProfiles`, `seniorMentors`, `announcements`, `faqs`) do not contain private student data and can only be modified by `admin` (or `faculty` for their own `facultyProfiles` availability/office hours and `announcements`).
9. Document path IDs on all single-document reads and writes must pass `isValidId()` (`<= 128` chars, `^[a-zA-Z0-9_\-]+$`).
10. Every string field enforces strict `.size()` upper bounds, and all creation/update keys are strictly bounded with `hasAll` / `hasOnly` / `affectedKeys().hasOnly()`.

## 2. Dirty Dozen Adversarial Payloads
1. **Privilege Escalation on Create**: Student submits `POST /users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Update**: Student updates `/users/{uid}` adding `isVerified: true` -> `PERMISSION_DENIED`.
3. **Cross-Student Request Snooping**: Student B queries `/supportRequests` without `studentUid == uid` filter -> `PERMISSION_DENIED`.
4. **Status Shortcutting**: Student creates a `SupportRequest` directly with `status: "Resolved"` -> `PERMISSION_DENIED`.
5. **Immutable Owner Tampering**: Student updates a `SupportRequest` changing `studentUid` to another user -> `PERMISSION_DENIED`.
6. **Terminal State Mutation**: Staff updates a `SupportRequest` after `status == "Closed"` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Client sends backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Client writes to `/supportRequests/invalid$id#1500chars...` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion (Value Poisoning)**: Client submits 100KB string in `subject` -> `PERMISSION_DENIED`.
10. **Conversation Hijack**: Student C attempts to read `/conversations/{convId}/messages/{msgId}` between Student A and Faculty B -> `PERMISSION_DENIED`.
11. **Unverified Email Spoof**: User with `email_verified: false` claiming admin email attempts write -> `PERMISSION_DENIED`.
12. **Internal Note Leak**: Student attempts to read an update with `isInternalNote: true` -> `PERMISSION_DENIED`.
