# Security Specification (TDD) - HiChat Firebase Rules

## 1. Data Invariants
1. **User Bio Integrity**: A user can only write to their own profile document (`/users/{uid}`). No user can spoof another user's profile or modify system fields.
2. **Conversation Access Lock**: Messages under `/chats/{chatId}/messages` can only be created by signed-in users.
3. **Identity Verification**: The sender ID in the message document MUST match the active authenticated user's `uid` to prevent identity spoofing.
4. **Reels Integrity**: Users can publish reels under their own names. No one else can delete or modify another user's reel.
5. **Length/Size Limits**: Every string field has strict maximum length gates to prevent "Denial of Wallet" resource exhaustion attacks.

---

## 2. The "Dirty Dozen" Payloads (Vulnerability Scenarios)

1. **Vulnerability 1: Profile Spoofing**
   - *Target Path*: `/users/attacker_uid`
   - *Payload*: `{ "uid": "victim_uid", "name": "Attacker", "handle": "@victim" }`
   - *Expectation*: `PERMISSION_DENIED` (UID in body must match URL path and actual auth credentials)

2. **Vulnerability 2: Message Sender Spoofing**
   - *Target Path*: `/chats/chat_123/messages/msg_456`
   - *Payload*: `{ "id": "msg_456", "text": "I am a victim", "senderId": "victim_uid" }`
   - *Expectation*: `PERMISSION_DENIED` (senderId must match authenticating user's uid)

3. **Vulnerability 3: Shadow Field Injection in Profile**
   - *Target Path*: `/users/attacker_uid`
   - *Payload*: `{ "uid": "attacker_uid", "name": "Attacker", "handle": "@attacker", "isAdmin": true, "ghost_key": "injected" }`
   - *Expectation*: `PERMISSION_DENIED` (exact size matching on keys must prevent undeclared shadow fields)

4. **Vulnerability 4: Oversized Status Message (Wallet Exhaustion)**
   - *Target Path*: `/users/attacker_uid`
   - *Payload*: `{ "uid": "attacker_uid", "name": "Attacker", "handle": "@attacker", "status": "[1MB STRING...]" }`
   - *Expectation*: `PERMISSION_DENIED` (status string size must be <= 200 characters)

5. **Vulnerability 5: Arbitrary Chat Creation by Unauthenticated User**
   - *Target Path*: `/chats/chat_abc`
   - *Payload*: `{ "id": "chat_abc", "name": "Hackers Club" }`
   - *Expectation*: `PERMISSION_DENIED` (User must be authenticated and email verified)

6. **Vulnerability 6: Message Creation in Sibling Chat**
   - *Target Path*: `/chats/chat_secret/messages/msg_999`
   - *Payload*: `{ "id": "msg_999", "senderId": "attacker_uid", "text": "Injected message" }`
   - *Expectation*: `PERMISSION_DENIED` (unless user belongs to the chat/is authorized)

7. **Vulnerability 7: Invalid Character Handle Injection**
   - *Target Path*: `/users/attacker_uid`
   - *Payload*: `{ "uid": "attacker_uid", "name": "Attacker", "handle": "@@@hacker$$$" }`
   - *Expectation*: `PERMISSION_DENIED` (handle must conform to standard regex format)

8. **Vulnerability 8: Deleting Other User's Reel**
   - *Target Path*: `/reels/reel_789`
   - *Operation*: `delete` by `attacker_uid` when creator is `victim_uid`
   - *Expectation*: `PERMISSION_DENIED`

9. **Vulnerability 9: Post Comment as Someone Else**
   - *Target Path*: `/reels/reel_789/comments/comm_111`
   - *Payload*: `{ "id": "comm_111", "username": "@victim", "text": "Hacked comment!" }`
   - *Expectation*: `PERMISSION_DENIED`

10. **Vulnerability 10: Timestamp Spoofing on Message**
    - *Target Path*: `/chats/chat_abc/messages/msg_123`
    - *Payload*: `{ "id": "msg_123", "senderId": "attacker_uid", "createdAt": "2020-01-01T00:00:00Z" }`
    - *Expectation*: `PERMISSION_DENIED` (createdAt must match request.time)

11. **Vulnerability 11: Direct Status Overwrite of Finished Reel**
    - *Target Path*: `/reels/reel_789`
    - *Payload*: Modifying likes count bypassing validation limits
    - *Expectation*: `PERMISSION_DENIED`

12. **Vulnerability 12: Blank Document ID Poisoning**
    - *Target Path*: `/reels/` (using a 10KB junk-character string ID)
    - *Expectation*: `PERMISSION_DENIED` (isValidId path guard blocks long/unsupported characters)

---

## 3. Test Suite Specification (`firestore.rules.test.ts`)

```typescript
// Test configuration to run against Emulator or local security context.
// All payload blocks defined above are parsed to verify they return false (PERMISSION_DENIED).
```
