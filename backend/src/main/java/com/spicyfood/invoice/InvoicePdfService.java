package com.spicyfood.invoice;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.spicyfood.entity.Order;
import com.spicyfood.entity.OrderItem;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
public class InvoicePdfService {

    public byte[] generateInvoice(Order order, String invoiceNumber) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(doc, out);
            doc.open();

            Color spicyRed = new Color(220, 38, 38);
            Color lightRed = new Color(254, 242, 242);

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, Color.WHITE);
            Font subWhite = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.WHITE);
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.DARK_GRAY);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, Color.DARK_GRAY);

            // Brand header table
            PdfPTable header = new PdfPTable(2);
            header.setWidthPercentage(100);
            header.setWidths(new float[]{60f, 40f});

            PdfPCell left = new PdfPCell();
            left.setBackgroundColor(spicyRed);
            left.setBorder(Rectangle.NO_BORDER);
            left.setPadding(14);
            left.addElement(new Paragraph("SPICY FOOD", brandFont));
            left.addElement(new Paragraph("Taste the Real Spice, Enjoy the Real Flavour", subWhite));
            header.addCell(left);

            PdfPCell right = new PdfPCell();
            right.setBackgroundColor(spicyRed);
            right.setBorder(Rectangle.NO_BORDER);
            right.setPadding(14);
            right.setHorizontalAlignment(Element.ALIGN_RIGHT);
            Paragraph invTitle = new Paragraph("TAX INVOICE", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Color.WHITE));
            invTitle.setAlignment(Element.ALIGN_RIGHT);
            Paragraph invNo = new Paragraph("Invoice #: " + invoiceNumber, subWhite);
            invNo.setAlignment(Element.ALIGN_RIGHT);
            Paragraph ordNo = new Paragraph("Order ID: " + order.getOrderNumber(), subWhite);
            ordNo.setAlignment(Element.ALIGN_RIGHT);
            right.addElement(invTitle);
            right.addElement(invNo);
            right.addElement(ordNo);
            header.addCell(right);
            doc.add(header);

            doc.add(new Paragraph(" "));

            // Customer & Meta
            PdfPTable info = new PdfPTable(2);
            info.setWidthPercentage(100);
            PdfPCell custCell = new PdfPCell();
            custCell.setBorder(Rectangle.NO_BORDER);
            custCell.addElement(new Paragraph("BILL & DELIVER TO:", boldFont));
            custCell.addElement(new Paragraph(order.getUser().getFullName(), bodyFont));
            custCell.addElement(new Paragraph("Phone: " + order.getUser().getMobileNumber(), bodyFont));
            custCell.addElement(new Paragraph(order.getDeliveryAddress(), bodyFont));
            info.addCell(custCell);

            PdfPCell metaCell = new PdfPCell();
            metaCell.setBorder(Rectangle.NO_BORDER);
            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm");
            metaCell.addElement(new Paragraph("ORDER DETAILS:", boldFont));
            metaCell.addElement(new Paragraph("Date: " + order.getCreatedAt().format(fmt), bodyFont));
            metaCell.addElement(new Paragraph("Payment Method: " + order.getPaymentMethod(), bodyFont));
            metaCell.addElement(new Paragraph("Payment Status: " + order.getPaymentStatus(), bodyFont));
            info.addCell(metaCell);
            doc.add(info);

            doc.add(new Paragraph(" "));

            // Items table
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{48f, 12f, 20f, 20f});
            for (String h : new String[]{"Food Item", "Qty", "Price (INR)", "Total (INR)"}) {
                PdfPCell c = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE)));
                c.setBackgroundColor(spicyRed);
                c.setPadding(8);
                table.addCell(c);
            }
            for (OrderItem item : order.getItems()) {
                table.addCell(cell(item.getItemName(), bodyFont, Element.ALIGN_LEFT));
                table.addCell(cell(String.valueOf(item.getQuantity()), bodyFont, Element.ALIGN_CENTER));
                table.addCell(cell("Rs. " + item.getUnitPrice(), bodyFont, Element.ALIGN_RIGHT));
                table.addCell(cell("Rs. " + item.getLineTotal(), bodyFont, Element.ALIGN_RIGHT));
            }
            doc.add(table);

            doc.add(new Paragraph(" "));

            // Summary table
            PdfPTable summary = new PdfPTable(2);
            summary.setWidthPercentage(45);
            summary.setHorizontalAlignment(Element.ALIGN_RIGHT);
            addRow(summary, "Subtotal:", "Rs. " + order.getSubtotal(), bodyFont, Color.WHITE);
            addRow(summary, "Tax (GST 5%):", "Rs. " + order.getTax(), bodyFont, Color.WHITE);
            addRow(summary, "Delivery Charges:", "Rs. " + order.getDeliveryCharges(), bodyFont, Color.WHITE);
            addRow(summary, "Discount:", "- Rs. " + order.getDiscount(), bodyFont, Color.WHITE);
            addRow(summary, "Grand Total:", "Rs. " + order.getGrandTotal(),
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, spicyRed), lightRed);
            doc.add(summary);

            doc.add(new Paragraph(" "));
            Paragraph footer = new Paragraph(
                    "Thank you for ordering from SPICY FOOD! This is a computer-generated GST invoice.",
                    FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8.5f, Color.GRAY));
            footer.setAlignment(Element.ALIGN_CENTER);
            doc.add(footer);

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF invoice", e);
        }
    }

    private PdfPCell cell(String text, Font font, int align) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setPadding(7);
        c.setHorizontalAlignment(align);
        return c;
    }

    private void addRow(PdfPTable t, String label, String val, Font font, Color bg) {
        PdfPCell l = new PdfPCell(new Phrase(label, font));
        l.setBackgroundColor(bg);
        l.setBorder(Rectangle.NO_BORDER);
        l.setPadding(5);
        PdfPCell v = new PdfPCell(new Phrase(val, font));
        v.setBackgroundColor(bg);
        v.setBorder(Rectangle.NO_BORDER);
        v.setHorizontalAlignment(Element.ALIGN_RIGHT);
        v.setPadding(5);
        t.addCell(l);
        t.addCell(v);
    }
}
