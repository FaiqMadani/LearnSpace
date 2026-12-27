# LearnSpace RBAC Security Specification

## 1. Data Invariants
- `users/{uid}`: Document ID equals `uid` equals `request.auth.uid` on self-creation. Self-registration strictly enforces `role == 'USER'`. Users cannot read other users' profiles (PII isolation) or modify `role`, `email`, `uid`, or `createdAt`.
- `admins/{adminUid}`: Trusted marker docs exclusively managed by existing verified admins (`madanifaiq11@gmail.com` with `email_verified == true` or existing `/admins/{uid}`).
- `categories/{categoryId}`: Readable for catalog rendering; create/update/delete strictly restricted to `isAdmin()`. Deleting a category in the UI is blocked if any `materials` document references it.
- `materials/{materialId}`: Only `status == 'published'` is readable by non-admins. `draft` is strictly admin-only. `categoryId` must reference an existing `categories/{categoryId}` document on create/update.
- `quizzes/{quizId}`: Only published quizzes (`isPublished == true` or `status == 'published'`) are readable by non-admins. Admin-only writes.
- `questions/{questionId}`: Never stores `correctAnswer` or `explanation`. Stores `score` (weight) safely. Admin-only writes; requires parent `quizzes/{quizId}` via `existsAfter()`.
- `question_answers/{questionId}`: `list` is strictly admin-only. `get` requires `isAdmin()` or an existing `question_submissions/{uid}__{questionId}` lock document.
- `question_submissions/{submissionId}`: Deterministic ID `{uid}__{questionId}`, immutable for participants, admin-only update/delete.
- `quiz_attempts/{attemptId}`: `get` and `list` strictly scoped to `resource.data.userId == request.auth.uid || isAdmin()`. Immutable for participants.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Self-assigned ADMIN on signup**: `POST /users/u1` with `{ "uid": "u1", "name": "Attacker", "email": "a@example.com", "role": "ADMIN", "createdAt": "..." }` → Denied (`incoming().role == 'USER'`).
2. **Role escalation on profile update**: `PATCH /users/u1` with `{ "role": "ADMIN" }` → Denied (`affectedKeys().hasOnly(['name'])`).
3. **Cross-user PII read**: User `u1` requests `GET /users/u2` or `LIST /users` → Denied (`uid == request.auth.uid || isAdmin()`).
4. **Email spoofing for admin bypass**: Token with `email: "madanifaiq11@gmail.com", email_verified: false` attempts `POST /categories/c1` → Denied (`isVerified()`).
5. **Unprivileged material creation**: USER creates `POST /materials/m1` → Denied (`isAdmin()`).
6. **Draft material leak**: USER runs `GET /materials/draft-mat` (`status: "draft"`) → Denied (`resource.data.status == 'published' || isAdmin()`).
7. **Orphaned material write**: ADMIN creates `POST /materials/m2` with `categoryId: "nonexistent"` → Denied (`exists(/categories/nonexistent)`).
8. **Shadow ghost field**: USER creates `POST /users/u1` with extra `{ "isSuperAdmin": true }` → Denied (`hasOnly(...)`).
9. **Answer-key pre-read**: USER calls `GET /question_answers/q1` before creating `question_submissions/u1__q1` → Denied (`exists(.../question_submissions/u1__q1)`).
10. **Answer-key bulk scraping**: USER calls `LIST /question_answers` → Denied (`isAdmin()`).
11. **Forged attempt ownership**: USER `u1` creates `POST /quiz_attempts/att1` with `userId: "u2"` → Denied (`incoming().userId == request.auth.uid`).
12. **Path ID poisoning**: Request targeting `/materials/..invalid$id..` or 200-char ID → Denied (`isValidId()`).
