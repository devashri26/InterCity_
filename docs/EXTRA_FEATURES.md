# City Courier Management System - Extra Features (C1-C14)

This document details the implementation of 14 additional features for the City Courier Management System.

## Overview of Features

### C1. Ratings & Reviews
**Description:** Customers rate the delivery agent and delivery experience after a parcel is marked DELIVERED. Ratings are displayed in the admin dashboard.

**Implementation:**
- **Model:** `Rating` entity
- **Repository:** `RatingRepository`
- **Service:** `RatingService`
- **Controller:** `RatingController`
- **DTOs:** `RatingRequest`, `RatingResponse`
- **API Endpoints:**
  - `POST /api/ratings/submit` - Submit a rating
  - `GET /api/ratings/agent/{agentId}` - Get agent ratings (admin)
  - `GET /api/ratings/agent/{agentId}/average` - Get average rating
  - `GET /api/ratings/my-ratings` - Get customer's ratings

**Key Features:**
- Rating scale 1-5 for both agent and delivery experience
- Text reviews
- Average rating calculation for agents
- Admin dashboard view of ratings

---

### C2. Scheduled Pickup
**Description:** Customers can schedule a parcel pickup for a future date and time (e.g., tomorrow at 10 AM).

**Implementation:**
- **Model Field:** `Courier.scheduledPickupAt` (LocalDateTime)
- **Service:** Integration with `PricingService`
- **Benefits:**
  - 5% discount for pickups scheduled 24+ hours in advance
  - Regular pricing for immediate pickups

**Key Features:**
- Future pickup scheduling
- Automatic pricing adjustment
- Pickup time slot management (ready for integration)

---

### C3. Promo / Coupon Codes
**Description:** Customers can apply discount codes like `FIRST50` during booking. Coupons integrate with fare calculation.

**Implementation:**
- **Model:** `Coupon` entity
- **Repository:** `CouponRepository`
- **Service:** `CouponService`
- **Controller:** `CouponController`
- **DTOs:** `CouponValidationRequest`, `CouponValidationResponse`
- **API Endpoints:**
  - `POST /api/coupons/validate` - Validate and apply coupon
  - `POST /api/coupons/create` - Create coupon (admin)

**Key Features:**
- Coupon code validation
- Percentage-based discounts with max cap
- Minimum purchase requirement
- Usage limits and expiry dates
- Active/inactive status

---

### C4. Address Book
**Description:** Customers can save frequently used pickup and delivery addresses and reuse them during booking.

**Implementation:**
- **Model:** `SavedAddress` entity
- **Repository:** `SavedAddressRepository`
- **Service:** `AddressBookService`
- **Controller:** `AddressBookController`
- **DTO:** `SavedAddressDTO`
- **API Endpoints:**
  - `POST /api/addresses/save` - Save a new address
  - `GET /api/addresses/my-addresses` - Get all saved addresses
  - `GET /api/addresses/by-type/{addressType}` - Get by type (PICKUP/DELIVERY)
  - `GET /api/addresses/default/{addressType}` - Get default address
  - `PUT /api/addresses/{addressId}` - Update address
  - `DELETE /api/addresses/{addressId}` - Delete address

**Key Features:**
- Categorized addresses (PICKUP/DELIVERY)
- Default address for each type
- Quick address reuse in bookings
- Address labels (Home, Office, Warehouse, etc.)

---

### C5. Invoice / Receipt PDF
**Description:** Automatically generate a PDF invoice for each paid courier booking with a download option.

**Implementation:**
- **Model:** `Invoice` entity
- **Repository:** `InvoiceRepository`
- **Service:** `InvoiceService`
- **Controller:** `InvoiceController`
- **DTO:** `InvoiceDTO`
- **API Endpoints:**
  - `GET /api/invoices/{courierId}` - Get invoice for courier
  - `GET /api/invoices/my-invoices` - Get customer invoices
  - `GET /api/invoices/{invoiceId}/download` - Download PDF

**Key Features:**
- Automatic invoice generation on booking
- Unique invoice numbers (INV-YYYYMMDD-XXXXX)
- Breakdown of charges (base, insurance, tax, discount)
- PDF generation (ready for iText/Apache PDFBox integration)
- Invoice tracking and history

---

### C6. Return / Reverse Pickup
**Description:** Customers can book a return pickup from the recipient's address back to the original sender.

**Implementation:**
- **Model Field:** 
  - `Courier.isReturnPickup` (Boolean)
  - `Courier.originalCourierId` (Long) - References original courier
- **Logic:**
  - Return courier references original courier
  - Reverse addresses from original
  - New tracking ID for return shipment

**Key Features:**
- Automatic address reversal
- Linked to original courier
- Separate tracking for return
- Return status tracking

---

### C7. Insurance Add-on
**Description:** Customers can opt for parcel insurance. Additional charge calculated based on declared parcel value.

**Implementation:**
- **Model Fields:**
  - `Courier.hasInsurance` (Boolean)
  - `Courier.declaredValue` (Double)
  - `Courier.insuranceCharge` (Double)
- **Service:** `PricingService.calculateInsuranceCharge()`
- **Formula:** Insurance charge = Declared value × 0.5%

**Key Features:**
- Optional insurance selection
- Value-based premium calculation
- Insurance claim processing (ready for implementation)

---

### C8. Volumetric Weight
**Description:** Calculate parcel weight based on dimensions (L × W × H) and charge using the greater of actual weight and volumetric weight.

**Implementation:**
- **Model Fields:**
  - `Courier.length`, `Courier.width`, `Courier.height` (Double, in cm)
  - `Courier.volumetricWeight` (Double, calculated)
  - `Courier.chargeableWeight` (Double, max of actual and volumetric)
- **Service:** `PricingService.calculateVolumetricWeight()`
- **Formula:** Volumetric Weight = (L × W × H) / 5000

**Key Features:**
- Automatic volumetric weight calculation
- Chargeable weight = MAX(actual weight, volumetric weight)
- Prevents undersizing large parcels
- Transparent calculation in fare breakdown

---

### C9. Multi-stop / Chained Drop
**Description:** One booking can include multiple delivery destinations with a defined sequence for the delivery agent.

**Implementation:**
- **Model:**
  - `DeliveryStop` entity (new table)
  - `Courier.deliveryStops` (One-to-Many relationship)
- **Repository:** `DeliveryStopRepository`
- **Features:**
  - Sequential delivery order
  - Individual OTP for each stop
  - Per-stop delivery tracking

**Key Features:**
- Multiple recipients in one booking
- Sequential delivery order
- Route optimization support
- Individual delivery OTPs per stop
- Multi-stop pricing (additive base price per stop)

---

### C10. Subscription Plans
**Description:** Offer monthly plans with a fixed number of free or discounted deliveries.

**Implementation:**
- **Models:**
  - `SubscriptionPlan` entity
  - `UserSubscription` entity (track user subscriptions)
- **Repositories:** `SubscriptionPlanRepository`, `UserSubscriptionRepository`
- **Service:** `SubscriptionService`
- **Controller:** `SubscriptionController`
- **DTO:** `SubscriptionPlanDTO`
- **API Endpoints:**
  - `GET /api/subscriptions/plans` - Get all plans
  - `POST /api/subscriptions/subscribe/{planId}` - Subscribe to plan
  - `GET /api/subscriptions/my-subscription` - Get user subscription
  - `GET /api/subscriptions/has-free-deliveries` - Check free deliveries
  - `POST /api/subscriptions/cancel` - Cancel subscription

**Key Features:**
- Tiered subscription plans (Basic, Premium, Enterprise)
- Free delivery quota per month
- Additional delivery discounts
- Monthly reset of delivery count
- Automatic subscription tracking

---

### C11. Packaging Shop Add-on
**Description:** Customers can purchase packaging materials (boxes, bubble wrap) during booking with inventory management.

**Implementation:**
- **Models:**
  - `PackagingMaterial` entity
  - `PackagingOrder` entity
- **Repositories:** `PackagingMaterialRepository`, `PackagingOrderRepository`
- **Service:** `PackagingService`
- **Controller:** `PackagingController`
- **DTOs:** `PackagingMaterialDTO`, `PackagingOrderRequest`
- **API Endpoints:**
  - `GET /api/packaging/materials` - Get available materials
  - `POST /api/packaging/order` - Order materials
  - `GET /api/packaging/courier/{courierId}` - Get materials for courier
  - `GET /api/packaging/my-orders` - Get customer orders
  - `GET /api/packaging/cost/{courierId}` - Calculate total cost

**Key Features:**
- Inventory management
- Multiple material types (boxes, bubble wrap, tape, etc.)
- Quantity-based ordering
- Automatic stock deduction
- Pricing per unit

---

### C12. Saved Payment Methods
**Description:** Reuse saved payment methods through secure payment provider tokenization (Razorpay).

**Implementation:**
- **Model Fields:**
  - `User.razorpayCustomerId` (String)
  - `User.defaultPaymentMethodId` (String, Razorpay token)
- **Integration:** Razorpay tokenization
- **Security:** PCI-DSS compliant

**Key Features:**
- Secure token storage
- Razorpay customer linking
- One-click checkout
- Multiple payment methods per user
- Default payment method selection

---

### C13. Saved Shipment Templates
**Description:** Customers can save frequently used shipment details and quickly rebook similar deliveries.

**Implementation:**
- **Model:** `ShipmentTemplate` entity
- **Repository:** `ShipmentTemplateRepository`
- **Service:** `ShipmentTemplateService`
- **Controller:** `ShipmentTemplateController`
- **DTO:** `ShipmentTemplateDTO`
- **API Endpoints:**
  - `POST /api/templates/create` - Create template
  - `GET /api/templates/my-templates` - Get all templates
  - `GET /api/templates/{templateId}` - Get specific template
  - `PUT /api/templates/{templateId}` - Update template
  - `DELETE /api/templates/{templateId}` - Delete template

**Key Features:**
- Save complete shipment details
- Quick rebooking from templates
- Multiple templates per user
- Template modification before booking
- Template categories (Office, Warehouse, etc.)

---

### C14. Delivery Preferences
**Description:** Customers specify delivery instructions: "Leave at door", "Hand to person", "Ring twice", "Call before delivery".

**Implementation:**
- **Model Field:** `Courier.deliveryPreferences` (String, comma-separated or JSON)
- **Service:** Integration with `PricingService`
- **Surcharges Applied:**
  - CALL_BEFORE: +₹10
  - RING_TWICE: +₹5
  - LEAVE_AT_DOOR: No charge
  - HAND_TO_PERSON: +₹15

**Key Features:**
- Multiple preference selection
- Automatic surcharge calculation
- Agent instructions on delivery
- Customer communication via SMS
- Delivery confirmation based on preferences

---

## Pricing Service Integration

The enhanced `PricingService` consolidates pricing calculations for all features:

```
Final Price = Base Price 
            + Delivery Preference Surcharge
            + Scheduling Adjustment
            + Insurance Charge
            - Subscription Discount
            - Coupon Discount
            + Tax (18% GST)
```

### Pricing Calculation Flow:
1. Calculate base price from weight (or chargeable weight)
2. Apply delivery preferences surcharge
3. Apply scheduled pickup discount/surcharge
4. Add insurance charge (if opted)
5. Apply subscription benefits (free or discounted)
6. Apply coupon discount
7. Calculate tax on final amount

---

## Database Schema Summary

### New Tables
- `ratings` - Stores customer reviews
- `saved_addresses` - User's address book
- `coupons` - Promotional codes
- `invoices` - Generated invoices
- `delivery_stops` - Multi-stop delivery points
- `subscription_plans` - Available subscription tiers
- `user_subscriptions` - User subscription tracking
- `packaging_materials` - Available packaging items
- `packaging_orders` - Customer packaging purchases
- `shipment_templates` - Saved shipment details

### Modified Tables
- `couriers` - Added C2, C6, C7, C8, C9, C14 fields
- `users` - Added C4, C10, C12, C13 relationships

---

## API Usage Examples

### Submit a Rating (C1)
```json
POST /api/ratings/submit
{
  "courierId": 123,
  "agentRating": 5,
  "deliveryRating": 4,
  "review": "Great service, quick delivery"
}
```

### Save Address (C4)
```json
POST /api/addresses/save
{
  "label": "Office",
  "recipientName": "John Doe",
  "recipientPhone": "9876543210",
  "address": "123 Business Street",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "addressType": "PICKUP",
  "isDefault": true
}
```

### Validate Coupon (C3)
```json
POST /api/coupons/validate
{
  "couponCode": "FIRST50",
  "cartValue": 500.0
}
```

### Create Shipment Template (C13)
```json
POST /api/templates/create
{
  "templateName": "Office to Warehouse",
  "pickupAddress": "Office Building A",
  "pickupCity": "Mumbai",
  "recipientName": "Warehouse Manager",
  "deliveryAddress": "Warehouse B",
  "deliveryCity": "Thane",
  "parcelType": "DOCUMENTS",
  "weight": 2.5,
  "length": 30,
  "width": 20,
  "height": 10,
  "isFragile": false,
  "requiresInsurance": true,
  "deliveryPreferences": "CALL_BEFORE,RING_TWICE"
}
```

---

## Security Considerations

1. **Ratings:** Only customers can rate delivered parcels
2. **Addresses:** Customers can only access their own addresses
3. **Subscriptions:** Subscription data tied to user account
4. **Payment Methods:** Razorpay tokens stored securely, never store full card details
5. **Invoices:** Customers can only view their own invoices
6. **Templates:** Templates are user-specific, unauthorized access prevented

---

## Future Enhancements

1. **C5:** Integrate PDF generation library (iText or Apache PDFBox)
2. **C10:** Implement automated monthly billing and renewal
3. **C11:** Add inventory alerts and reorder system
4. **C12:** Support multiple payment gateways (PayPal, Stripe)
5. **C6:** Automated return logistics
6. **C9:** Route optimization for multi-stop deliveries
7. **C14:** Integration with SMS/WhatsApp for delivery preferences
8. **Dashboard:** Admin dashboard displaying all feature metrics

---

## Notes

- All features are non-breaking to existing functionality
- Features are designed to work independently and together
- Database migrations handle schema updates automatically via JPA DDL
- All APIs secured with Spring Security and role-based access control
- Error handling includes validation and meaningful error messages
