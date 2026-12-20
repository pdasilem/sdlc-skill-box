# When to Mock

Mock at **system boundaries** only:

- External APIs (payment, email, etc.)
- Databases (sometimes - prefer test DB)
- Time/randomness
- File system (sometimes)

Don't mock:

- Your own classes/modules
- Internal collaborators
- Anything you control

Prefer, in this order: the real implementation, a fake (in-memory version), a stub (canned data), an interaction mock (verifies calls; use sparingly). Crash and rollback behavior needs the real boundary: an injected exception is not process termination, and a mocked transaction call is not a database rollback.

Every mocked boundary needs a contract test or a recorded fixture, see Mock drift in the `tdd` skill.

## Designing for Mockability

At system boundaries, design interfaces that are easy to mock:

**1. Use dependency injection**

Pass external dependencies in rather than creating them internally.

Easy to mock:

```typescript
function processPayment(order, paymentClient) {
  return paymentClient.charge(order.total);
}
```

Hard to mock:

```typescript
function processPayment(order) {
  const client = new StripeClient(process.env.STRIPE_KEY);
  return client.charge(order.total);
}
```

**2. Prefer SDK-style interfaces over generic fetchers**

Create specific functions for each external operation instead of one generic function with conditional logic.

Good, each function is independently mockable:

```typescript
const api = {
  getUser: (id) => fetch(`/users/${id}`),
  getOrders: (userId) => fetch(`/users/${userId}/orders`),
  createOrder: (data) => fetch('/orders', { method: 'POST', body: data }),
};
```

Bad, mocking requires conditional logic inside the mock:

```typescript
const api = {
  fetch: (endpoint, options) => fetch(endpoint, options),
};
```

The SDK approach means:
- Each mock returns one specific shape
- No conditional logic in test setup
- Easier to see which endpoints a test exercises
- Type safety per endpoint
