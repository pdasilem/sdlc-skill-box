# Good and Bad Tests

## Good Tests

**Through the public interface**: test through real interfaces, not mocks of internal parts.

Good, observable behavior:

```typescript
test("user can checkout with valid cart", async () => {
  const cart = createCart();
  cart.add(product);
  const result = await checkout(cart, paymentMethod);
  expect(result.status).toBe("confirmed");
});
```

Characteristics:

- Tests behavior users/callers care about
- Uses public API only
- Survives internal refactors
- Describes WHAT, not HOW
- One rule per test, its inputs in one table
- Named by the rule: what happens, under which condition
- Self-contained: each test shows its own setup, even at the cost of repetition

## Bad Tests

**Implementation-detail tests**: coupled to internal structure.

```typescript
test("checkout calls paymentService.process", async () => {
  const mockPayment = jest.mock(paymentService);
  await checkout(cart, payment);
  expect(mockPayment.process).toHaveBeenCalledWith(cart.total);
});
```

Red flags:

- Mocking internal collaborators
- Testing private methods
- Asserting on call counts/order
- Test breaks when refactoring without behavior change
- Test name describes HOW not WHAT
- Verifying through external means instead of interface

Bad, bypasses the interface to verify:

```typescript
test("a paid order is refunded on cancel", async () => {
  await cancelOrder(paidOrder.id);
  const row = await db.query("SELECT * FROM refunds WHERE order_id = ?", [paidOrder.id]);
  expect(row).toBeDefined();
});
```

Good, verifies through the interface:

```typescript
test("a paid order is refunded on cancel", async () => {
  await cancelOrder(paidOrder.id);
  const cancelled = await getOrder(paidOrder.id);
  expect(cancelled.refunded).toBe(100);
});
```

**Tautological tests**: the expected value restates the implementation, so the test passes by construction.

Bad, the expected value is recomputed the way the code computes it:

```typescript
test("calculateTotal sums line items", () => {
  const items = [{ price: 10 }, { price: 5 }];
  const expected = items.reduce((sum, i) => sum + i.price, 0);
  expect(calculateTotal(items)).toBe(expected);
});
```

Good, the expected value is an independent, known literal:

```typescript
test("calculateTotal sums line items", () => {
  expect(calculateTotal([{ price: 10 }, { price: 5 }])).toBe(15);
});
```
