import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const generateInvoicePDF = (courier, invoice) => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 15;

    // Header
    doc.setFillColor(15, 23, 42); // Navy background
    doc.rect(0, 0, pageWidth, 25, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('InterCity Courier', 15, 15);
    
    doc.setTextColor(249, 115, 22); // Orange
    doc.setFontSize(10);
    doc.text('INVOICE', pageWidth - 30, 15);

    // Reset color
    doc.setTextColor(0, 0, 0);
    yPosition = 35;

    // Invoice details
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('INVOICE DETAILS', 15, yPosition);
    yPosition += 7;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.text(`Invoice Number: ${invoice?.invoiceNumber || 'N/A'}`, 15, yPosition);
    yPosition += 6;
    doc.text(`Tracking ID: ${invoice?.trackingId || 'N/A'}`, 15, yPosition);
    yPosition += 6;
    doc.text(`Date: ${invoice?.createdAt ? new Date(invoice.createdAt).toLocaleDateString('en-IN') : 'N/A'}`, 15, yPosition);
    yPosition += 10;

    // Shipment Details
    doc.setFont(undefined, 'bold');
    doc.setFontSize(10);
    doc.text('SHIPMENT DETAILS', 15, yPosition);
    yPosition += 7;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    
    const shippingDetails = [
      ['Pickup Address:', courier?.pickupAddress || 'N/A'],
      ['Delivery Address:', courier?.destination || 'N/A'],
      ['Recipient:', courier?.receiverName || 'N/A'],
      ['Phone:', courier?.receiverPhone || 'N/A'],
      ['Weight:', `${courier?.weight || 0} kg`],
      ['Type:', courier?.parcelType || 'N/A'],
    ];

    shippingDetails.forEach(([label, value]) => {
      doc.text(label, 15, yPosition);
      doc.text(String(value), 50, yPosition);
      yPosition += 6;
    });

    yPosition += 5;

    // Fare Breakdown using autoTable
    doc.setFont(undefined, 'bold');
    doc.setFontSize(10);
    doc.text('FARE BREAKDOWN', 15, yPosition);
    yPosition += 5;

    const tableData = [
      ['Base Dispatch Fee', `Rs. ${(invoice?.basePrice || 0).toFixed(2)}`],
      ['Insurance', `Rs. ${(invoice?.insuranceCharge || 0).toFixed(2)}`],
      ['Coupon Discount', `Rs. ${(invoice?.discountAmount || 0).toFixed(2)}`],
      ['Tax (5%)', `Rs. ${(invoice?.taxAmount || 0).toFixed(2)}`],
    ];

    doc.autoTable({
      startY: yPosition,
      head: [['Item', 'Amount']],
      body: tableData,
      margin: { left: 15, right: 15 },
      headStyles: { 
        fillColor: [249, 115, 22], 
        textColor: [255, 255, 255], 
        fontStyle: 'bold',
        fontSize: 10
      },
      bodyStyles: { 
        textColor: [0, 0, 0],
        fontSize: 9
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: { 1: { halign: 'right' } },
    });

    yPosition = doc.lastAutoTable.finalY + 10;

    // Total Amount (Highlighted)
    doc.setFillColor(220, 252, 231); // Light green
    doc.rect(15, yPosition, pageWidth - 30, 15, 'F');
    
    doc.setFont(undefined, 'bold');
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('TOTAL AMOUNT DUE:', 15, yPosition + 8);
    doc.setTextColor(22, 163, 74); // Green
    doc.text(`Rs. ${(invoice?.totalAmount || 0).toFixed(2)}`, pageWidth - 25, yPosition + 8, { align: 'right' });

    yPosition += 20;

    // Payment Info
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.text(`Payment Status: ${courier?.paymentStatus || 'PENDING'}`, 15, yPosition);
    yPosition += 6;
    doc.text(`Created: ${invoice?.createdAt ? new Date(invoice.createdAt).toLocaleString('en-IN') : 'N/A'}`, 15, yPosition);

    // Footer
    doc.setFont(undefined, 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Thank you for using InterCity Courier. Tracking available on intercity.app', pageWidth / 2, pageHeight - 10, { align: 'center' });

    // Download the PDF
    const fileName = `Invoice_${invoice?.invoiceNumber || 'Unknown'}.pdf`;
    doc.save(fileName);
    
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};
