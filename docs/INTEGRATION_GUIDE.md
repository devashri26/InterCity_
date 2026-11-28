# Integration Guide - Extra Features (C1-C14)

This guide explains how to integrate the 14 new features into the existing City Courier Management System without breaking current functionality.

## Architecture Overview

All new features are implemented following the existing pattern:
- **Models** → **Repositories** → **Services** → **Controllers** → **DTOs**

## Key Design Principles

1. **Non-Breaking:** All existing code remains unchanged
2. **Backward Compatible:** New fields in `Courier` and `User` are optional
3. **Modular:** Each feature can be enabled/disabled independently
4. **Secure:** Role-based access control on all endpoints
5. **Extensible:** Easy to add more features in the future

---

## Integration Checklist

### Step 1: Database Migration
The application uses Spring JPA with `spring.jpa.hibernate.ddl-auto=update`, so:
- New tables will be automatically created
- New fields in existing tables will be added automatically
- No manual SQL needed

**Verify:** After first run, check MySQL:
```sql
USE courier_db;
SHOW TABLES; -- Should see new tables: ratings, saved_addresses, coupons, etc.
DESC couriers; -- Should have new fields: scheduled_pickup_at, is_return_pickup, etc.
DESC users; -- Should have new fields: razorpay_customer_id, default_payment_method_id
```

### Step 2: Update Front-End

New API endpoints to integrate in the frontend:

#### Ratings (C1)
- UI for rating modal after delivery confirmation
- Display agent ratings in profile
- Ratings section in my account

#### Address Book (C4)
- Saved addresses dropdown in booking form
- Address management page
- Quick add address during checkout

#### Coupons (C3)
- Coupon code input field in checkout
- Real-time validation message
- Display applied discount

#### Shipment Templates (C13)
- Template selector in booking form
- Template management page
- Quick book button on each template

#### Subscriptions (C10)
- Plans display page
- Subscribe button for each plan
- Current subscription display
- Free delivery indicator

#### Packaging (C11)
- Packaging materials selector in checkout
- Quantity selector
- Add packaging cost to final bill

#### Invoices (C5)
- Invoice download button after booking
- Invoice history in my account
- PDF viewer or download

#### Delivery Preferences (C14)
- Checkboxes for delivery preferences
- Preference selection UI
- Surcharge display

### Step 3: Update Courier Booking Flow

Modify `CourierRequest` and booking logic to support:
1. Scheduled pickup time
2. Delivery preferences
3. Insurance option with declared value
4. Dimensions for volumetric weight
5. Coupon code
6. Multi-stop delivery addresses

**Example updated CourierRequest:**
```java
public class CourierRequest {
    // Existing fields...
    
    // C2: Scheduled Pickup
    private LocalDateTime scheduledPickupAt;
    
    // C3: Coupon
    private String couponCode;
    
    // C7: Insurance
    private Boolean hasInsurance;
    private Double declaredValue;
    
    // C8: Volumetric Weight
    private Double length;
    private Double width;
    private Double height;
    
    // C9: Multi-stop
    private List<DeliveryStopDTO> deliveryStops;
    
    // C14: Delivery Preferences
    private String deliveryPreferences; // "CALL_BEFORE,RING_TWICE"
    
    // Getters and setters...
}
```

### Step 4: Update Fare Calculation

Modify existing fare calculation logic to use the new `PricingService`:

**Before:**
```java
Double price = calculateBasePrice(weight);
courier.setPrice(price);
```

**After:**
```java
Double chargeableWeight = pricingService.getChargeableWeight(actualWeight, volumetricWeight);
PricingService.FareBreakdown breakdown = pricingService.calculateCompleteFare(
    actualWeight,
    volumetricWeight,
    hasInsurance,
    declaredValue,
    couponDiscount,
    deliveryPreferences,
    scheduledPickupAt,
    sender
);
courier.setPrice(breakdown.getTotalPrice());
// Store breakdown details for invoice generation
```

### Step 5: Update Payment Processing

After successful payment:
1. Generate invoice via `InvoiceService`
2. Mark coupon as used via `CouponService`
3. Update subscription delivery count via `SubscriptionService`
4. Create packaging orders via `PackagingService`

```java
// After payment success
invoiceService.generateInvoice(courierId, ...breakdown details...);
if (couponCode != null) {
    couponService.markCouponAsUsed(couponCode);
}
subscriptionService.incrementDeliveryCount(customerEmail);
// Packaging orders already created if selected
```

### Step 6: Update Delivery Completion Flow

When marking a courier as DELIVERED:
1. Enable rating submission (C1)
2. Generate PDF invoice if not already done (C5)
3. Create return pickup option (C6)

```java
if (courier.getStatus() == CourierStatus.DELIVERED) {
    // Allow customer to rate
    // Allow customer to book return pickup
    // Ensure invoice is generated
    if (!invoice.getPdfGenerated()) {
        // Trigger PDF generation
    }
}
```

### Step 7: Update Admin Dashboard

Add new dashboard sections:
1. **Ratings Dashboard (C1):**
   - Average agent ratings
   - Recent reviews
   - Agent performance metrics

2. **Coupon Management (C3):**
   - Create/edit coupons
   - Usage statistics
   - Revenue impact

3. **Subscription Analytics (C10):**
   - Active subscriptions
   - Revenue by plan
   - Churn rate

4. **Packaging Inventory (C11):**
   - Stock levels
   - Popular items
   - Inventory alerts

---

## Enabling Features Progressively

If you want to enable features gradually:

### Phase 1 (MVP Features)
- C1: Ratings & Reviews
- C4: Address Book
- C3: Coupons

**Changes:** Only new tables, no changes to booking flow

### Phase 2 (Enhanced Pricing)
- C8: Volumetric Weight
- C7: Insurance
- C14: Delivery Preferences

**Changes:** Update pricing calculation

### Phase 3 (Advanced Features)
- C2: Scheduled Pickup
- C9: Multi-stop
- C6: Return Pickup

**Changes:** Modify courier booking model

### Phase 4 (Subscriptions & B2B)
- C10: Subscription Plans
- C13: Shipment Templates
- C12: Saved Payment Methods

### Phase 5 (Logistics)
- C5: Invoice/PDF
- C11: Packaging Shop

---

## Configuration Updates

### application.properties

No changes needed - JPA auto-create tables.

If you want to control table creation:
```properties
# Option 1: Auto-update (safe)
spring.jpa.hibernate.ddl-auto=update

# Option 2: Create if not exists (requires careful first run)
spring.jpa.hibernate.ddl-auto=create-drop
```

### application-prod.properties

Ensure same settings as development for consistency.

---

## Testing New Features

### Unit Test Example (Ratings)

```java
@Test
public void testSubmitRating() {
    // Create a delivered courier
    Courier courier = new Courier();
    courier.setStatus(Courier.CourierStatus.DELIVERED);
    courierRepository.save(courier);
    
    // Submit rating
    RatingRequest request = new RatingRequest();
    request.setCourierId(courier.getCourierId());
    request.setAgentRating(5);
    request.setDeliveryRating(4);
    
    RatingResponse response = ratingService.submitRating(request, "customer@email.com");
    
    Assert.assertNotNull(response.getRatingId());
    Assert.assertEquals(5, (int) response.getAgentRating());
}
```

### Integration Test Example (Coupon Validation)

```java
@Test
public void testCouponValidation() {
    // Create coupon
    Coupon coupon = new Coupon();
    coupon.setCode("FIRST50");
    coupon.setDiscountPercentage(50.0);
    coupon.setMaxDiscountAmount(500.0);
    coupon.setMinPurchaseAmount(100.0);
    couponRepository.save(coupon);
    
    // Validate coupon
    CouponValidationRequest request = new CouponValidationRequest();
    request.setCouponCode("FIRST50");
    request.setCartValue(500.0);
    
    CouponValidationResponse response = couponService.validateAndApplyCoupon(request);
    
    Assert.assertTrue(response.getIsValid());
    Assert.assertEquals(250.0, response.getDiscountAmount(), 0.01);
}
```

---

## Performance Considerations

1. **Indexing:** Add indexes for frequently queried fields:
   ```sql
   CREATE INDEX idx_courier_sender ON couriers(sender_id);
   CREATE INDEX idx_rating_agent ON ratings(agent_id);
   CREATE INDEX idx_saved_addr_user ON saved_addresses(user_id);
   CREATE INDEX idx_coupon_code ON coupons(code);
   ```

2. **Pagination:** Add pagination to list endpoints:
   ```java
   public Page<RatingResponse> getAgentRatings(Long agentId, Pageable pageable);
   ```

3. **Caching:** Consider caching for:
   - Active coupons
   - Subscription plans
   - Packaging materials

---

## Troubleshooting

### Issue: Table not created
**Solution:** 
- Verify DDL auto setting
- Check MySQL error logs
- Restart application

### Issue: Foreign key constraint error
**Solution:**
- Ensure parent records exist before creating child records
- Check cascading relationships
- Verify data integrity

### Issue: Price calculation incorrect
**Solution:**
- Verify all price components in breakdown
- Check tax calculation (18% GST)
- Test with known values

### Issue: Coupon validation failing
**Solution:**
- Check coupon validity dates
- Verify usage limits
- Check minimum purchase amount

---

## Migration Guide (If Upgrading)

If upgrading from previous version without these features:

1. **Backup database:** `mysqldump courier_db > backup.sql`
2. **Deploy new code:** All new tables will be auto-created
3. **Verify data:** Check no data loss in existing tables
4. **Test thoroughly:** Test all existing features
5. **Enable features:** Gradually enable new features in UI
6. **Monitor:** Watch for performance issues

---

## Support & Maintenance

- Monitor application logs for errors
- Track feature adoption via analytics
- Collect user feedback for improvements
- Performance monitoring for slow queries
- Regular backup schedule

---

## Next Steps

1. Review the `EXTRA_FEATURES.md` for detailed feature specifications
2. Update frontend to match API contracts
3. Add tests for each feature
4. Deploy to staging environment
5. Performance testing
6. User acceptance testing
7. Production deployment

---

## Resources

- **Models:** `src/main/java/com/courier/model/`
- **Services:** `src/main/java/com/courier/service/`
- **Controllers:** `src/main/java/com/courier/controller/`
- **DTOs:** `src/main/java/com/courier/dto/`
- **Repositories:** `src/main/java/com/courier/repository/`

---

## Questions?

Refer to:
1. Code documentation (Javadoc)
2. EXTRA_FEATURES.md for feature details
3. Existing service implementations for patterns
4. Spring Boot documentation
5. Spring Data JPA documentation
