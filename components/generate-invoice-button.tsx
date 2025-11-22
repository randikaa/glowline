"use client"

import { Button } from "@/components/ui/button"
import { FileText, Loader2 } from "lucide-react"
import { useState } from "react"

interface InvoiceData {
  id: string
  client_name: string
  client_company: string
  client_mobile: string
  client_address: string
  total_amount: number
  discount: number
  created_at: string
  items: Array<{
    product: { name: string }
    variant: { weight: string } | null
    price: number
    quantity: number
  }>
  distributor: {
    full_name: string
    email: string
  }
}

export function GenerateInvoiceButton({ quotation }: { quotation: InvoiceData }) {
  const [loading, setLoading] = useState(false)

  const generateInvoice = () => {
    setLoading(true)

    try {
      const subtotal = quotation.discount > 0 ? quotation.total_amount / (1 - quotation.discount / 100) : quotation.total_amount
      const discountAmount = subtotal - quotation.total_amount

      // Create invoice HTML
      const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice - ${quotation.id.slice(0, 8)}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
    .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #000; padding-bottom: 20px; }
    .header h1 { margin: 0; font-size: 32px; }
    .header p { margin: 5px 0; color: #666; }
    .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .info-box { width: 48%; }
    .info-box h3 { margin: 0 0 10px 0; font-size: 14px; color: #666; text-transform: uppercase; }
    .info-box p { margin: 5px 0; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th { background: #f5f5f5; padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-weight: 600; }
    td { padding: 12px; border-bottom: 1px solid #eee; }
    .text-right { text-align: right; }
    .total-row { font-weight: bold; font-size: 16px; background: #f9f9f9; }
    .footer { margin-top: 50px; text-align: center; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>INVOICE</h1>
    <p>Invoice #: ${quotation.id.slice(0, 8).toUpperCase()}</p>
    <p>Date: ${new Date(quotation.created_at).toLocaleDateString()}</p>
  </div>

  <div class="info-section">
    <div class="info-box">
      <h3>Bill To:</h3>
      <p><strong>${quotation.client_name}</strong></p>
      <p>${quotation.client_company}</p>
      <p>${quotation.client_address}</p>
      <p>Phone: ${quotation.client_mobile}</p>
    </div>
    <div class="info-box">
      <h3>From:</h3>
      <p><strong>${quotation.distributor.full_name}</strong></p>
      <p>${quotation.distributor.email}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th>Variant</th>
        <th class="text-right">Price (LKR)</th>
        <th class="text-right">Quantity</th>
        <th class="text-right">Total (LKR)</th>
      </tr>
    </thead>
    <tbody>
      ${quotation.items.map((item) => `
        <tr>
          <td>${item.product.name}</td>
          <td>${item.variant?.weight || "-"}</td>
          <td class="text-right">Rs. ${item.price.toFixed(2)}</td>
          <td class="text-right">${item.quantity}</td>
          <td class="text-right">Rs. ${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `).join("")}
      ${quotation.discount > 0 ? `
        <tr>
          <td colspan="4" class="text-right">Subtotal:</td>
          <td class="text-right">Rs. ${subtotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td colspan="4" class="text-right">Discount (${quotation.discount}%):</td>
          <td class="text-right">-Rs. ${discountAmount.toFixed(2)}</td>
        </tr>
      ` : ""}
      <tr class="total-row">
        <td colspan="4" class="text-right">TOTAL:</td>
        <td class="text-right">Rs. ${quotation.total_amount.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <p>Thank you for your business!</p>
    <p>This is a computer-generated invoice.</p>
  </div>
</body>
</html>
      `

      // Create a blob and download
      const blob = new Blob([invoiceHTML], { type: "text/html" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `invoice-${quotation.id.slice(0, 8)}-${new Date().toISOString().split("T")[0]}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={generateInvoice} disabled={loading} variant="outline">
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <FileText className="mr-2 h-4 w-4" />
          Generate Invoice
        </>
      )}
    </Button>
  )
}
