# Security Specification & Test Suite

## 1. Data Invariants
- An employee record can only be modified by administrators or HR.
- Attendance records must belong to an existing employee ID.
- Leave requests can only be submitted for valid employees.
- Audit logs are system logs and read-only for authenticated audit users.
- Device telemetry and tracking policies require authenticated access.

## 2. Dirty Dozen Security Test Payloads
1. Unauthenticated write attempt to `/employees/emp-1`.
2. Spoofed email write to `/employees/emp-1` with `email_verified: false`.
3. Unauthenticated read attempt to `/audit_logs/log-1`.
4. Overly long string attack on `Device.name` exceeding 256 characters.
5. Injected system fields in employee updates.
6. Deleting audit logs by a non-admin user.
7. Modifying `createdAt` or immutable timestamp fields on attendance records.
8. Unauthenticated creation of leave requests.
9. Injecting invalid data types in tracking policy.
10. Impersonating another employee's UID in attendance check-in.
11. Modifying approved status on leave requests without manager or HR permission.
12. Bulk querying collections without user filtering or auth token.
