import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateTime } from './format';

export const downloadInvoicePdf = (order, settings = {}) => {
  const doc = new jsPDF();
  const restaurantName = settings.name || 'SPICY FOOD';
  const restaurantAddress =
    settings.address || '42 Spice Avenue, Banjara Hills, Hyderabad, Telangana 500034';
  const restaurantPhone = settings.phone || '+91 98765 43210';
  const restaurantEmail = settings.email || 'orders@spicyfood.in';

  // Header brand banner
  doc.setFillColor(220, 38, 38);
  doc.rect(0, 0, 210, 36, 'F');
  doc.setFillColor(249, 115, 22);
  doc.rect(0, 34, 210, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(restaurantName, 14, 18);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Taste the Real Spice, Enjoy the Real Flavour', 14, 25);
  doc.text(`${restaurantPhone}  |  ${restaurantEmail}`, 14, 30);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('TAX INVOICE', 196, 18, { align: 'right' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${order.invoiceNumber || `INV-${order.id}`}`, 196, 25, { align: 'right' });
  doc.text(`Order ID: ${order.id}`, 196, 30, { align: 'right' });

  // Restaurant & customer details
  doc.setTextColor(31, 41, 55);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('FROM:', 14, 48);
  doc.text('BILL & DELIVER TO:', 115, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(restaurantName, 14, 54);
  doc.text(doc.splitTextToSize(restaurantAddress, 85), 14, 59);
  doc.text(`GSTIN: 36AABCS1234F1Z5`, 14, 70);

  doc.text(order.customerName || 'Valued Customer', 115, 54);
  doc.text(`Phone: ${order.customerPhone || '—'}`, 115, 59);
  const addr = order.deliveryAddress
    ? `${order.deliveryAddress.street}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}`
    : order.address || '—';
  doc.text(doc.splitTextToSize(addr, 80), 115, 64);

  // Order metadata strip
  doc.setFillColor(254, 242, 242);
  doc.roundedRect(14, 78, 182, 16, 2, 2, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(127, 29, 29);
  doc.setFont('helvetica', 'bold');
  doc.text('ORDER DATE', 20, 84);
  doc.text('PAYMENT METHOD', 72, 84);
  doc.text('PAYMENT STATUS', 124, 84);
  doc.text('ORDER STATUS', 166, 84);

  doc.setTextColor(31, 41, 55);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDateTime(order.createdAt), 20, 90);
  doc.text(order.paymentMethod || 'Razorpay / UPI', 72, 90);
  doc.text(order.paymentStatus || 'Paid', 124, 90);
  doc.text(order.status || 'Delivered', 166, 90);

  // Line items table
  const rows = (order.items || []).map((item, idx) => [
    idx + 1,
    item.name,
    item.quantity,
    `Rs. ${Number(item.price).toFixed(2)}`,
    `Rs. ${(Number(item.price) * Number(item.quantity)).toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 102,
    head: [['#', 'Food Item', 'Qty', 'Unit Price', 'Amount']],
    body: rows,
    theme: 'striped',
    headStyles: {
      fillColor: [220, 38, 38],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9.5,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [31, 41, 55],
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 32, halign: 'right' },
      4: { cellWidth: 36, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  // Totals box
  const finalY = (doc.lastAutoTable?.finalY || 140) + 10;
  const xLabel = 128;
  const xVal = 196;

  doc.setFontSize(9.5);
  doc.setTextColor(75, 85, 99);
  doc.text('Subtotal:', xLabel, finalY);
  doc.text(`Rs. ${Number(order.subtotal || 0).toFixed(2)}`, xVal, finalY, { align: 'right' });

  doc.text('GST (5%):', xLabel, finalY + 7);
  doc.text(`Rs. ${Number(order.tax || 0).toFixed(2)}`, xVal, finalY + 7, { align: 'right' });

  doc.text('Delivery Charges:', xLabel, finalY + 14);
  doc.text(
    Number(order.deliveryCharge || 0) === 0
      ? 'FREE'
      : `Rs. ${Number(order.deliveryCharge).toFixed(2)}`,
    xVal,
    finalY + 14,
    { align: 'right' }
  );

  doc.setTextColor(22, 163, 74);
  doc.text('Discount:', xLabel, finalY + 21);
  doc.text(`- Rs. ${Number(order.discount || 0).toFixed(2)}`, xVal, finalY + 21, { align: 'right' });

  doc.setFillColor(254, 242, 242);
  doc.roundedRect(122, finalY + 26, 74, 12, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(185, 28, 28);
  doc.text('Grand Total:', xLabel, finalY + 34);
  doc.text(`Rs. ${Number(order.grandTotal || 0).toFixed(2)}`, xVal - 2, finalY + 34, { align: 'right' });

  // Footer
  doc.setDrawColor(229, 231, 235);
  doc.line(14, 268, 196, 268);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(107, 114, 128);
  doc.text(
    'Thank you for ordering from SPICY FOOD! This is a computer-generated invoice and does not require a signature.',
    105,
    275,
    { align: 'center' }
  );
  doc.text(`Support: ${restaurantEmail}  |  Phone: ${restaurantPhone}`, 105, 281, {
    align: 'center',
  });

  doc.save(`${order.invoiceNumber || `SPICY-FOOD-${order.id}`}.pdf`);
};
