# Security Spec

## Data Invariants
1. A User profile cannot have its `userId` spoofed or modified.
2. Only the owner of the PrivateUserInfo can create or update it.
3. A Project must have an ownerId matching the creator's uid.
4. A Project's status can only transition if allowed.
5. A Post authorId must match the creator's uid.
6. A Post's likesCount can be incremented, but not arbitrarily set.

## The "Dirty Dozen" Payloads
1. Spoof User ID on profile creation
2. Read PrivateUserInfo of another user
3. Update someone else's Project
4. Missing required field on Project creation
5. Exceed string constraint on Project description
6. Create Post acting as someone else
7. Update Post likesCount by a large number directly
8. Add a User skill that isn't a string
9. Delete a Project without being owner
10. Send unverified email to PrivateUserInfo
11. Add self as a member with 'admin' role without being owner
12. Modify createdAt timestamp on an existing entity

## Test Runner
(We'll write tests in firestore.rules.test.ts)
