# Discount Feature Documentation

## Overview
Admins can now apply percentage-based discounts to orders. The discount is automatically calculated and reflected in both the order details and generated invoices.

## Features

### 1. Apply Discount Button
- Located on the order detail page next to Approve/Reject buttons
- Shows current discount if already applied: "Discount (X%)"
- Opens a dialog to enter discount percentage

### 2. Discount Dialog
- Input field for discount percentage (0-100)
- Validates input range
- Automatically recalculates order total
- Updates the database with new discount and total

### 3. Order Display
When a discount is applied, the order details show:
- **Subtotal**: Original amount before discount
- **Discount (X%)**: Amount deducted
- **Total**: Final amount after discount

### 4. Invoice Generation
Generated invoices automatically include:
- Itemized list with original prices
- Subtotal (if discount applied)
- Discount percentage and amount
- Final total amount

## How to Use

### As Admin:
1. Go to **Orders** → Click on an order
2. Click **"Apply Discount"** button
3. Enter discount percentage (e.g., 10 for 10% off)
4. Click **"Apply Discount"**
5. Order total is automatically recalculated
6. Generate invoice to see discount reflected

### Example:
- Original Total: Rs. 10,000.00
- Apply 10% discount
- New Total: Rs. 9,000.00
- Discount Amount: Rs. 1,000.00

## Database Fields
- `quotations.discount` - Stores discount percentage (0-100)
- `quotations.total_amount` - Stores final amount after discount

## Notes
- Discount can be applied at any time (pending, approved, or rejected orders)
- Discount is recalculated based on current order items
- Invoice always shows the most recent discount value
- Discount is displayed in both LKR (Rs.) format
