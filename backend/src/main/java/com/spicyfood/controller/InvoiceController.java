package com.spicyfood.controller;

import com.spicyfood.entity.Invoice;
import com.spicyfood.entity.Order;
import com.spicyfood.exception.ResourceNotFoundException;
import com.spicyfood.invoice.InvoicePdfService;
import com.spicyfood.repository.InvoiceRepository;
import com.spicyfood.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final OrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final InvoicePdfService invoicePdfService;

    @GetMapping("/{orderId}/download")
    public ResponseEntity<byte[]> downloadInvoice(@PathVariable Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        Invoice invoice = invoiceRepository.findByOrderId(orderId)
                .orElseGet(() -> invoiceRepository.save(Invoice.builder()
                        .invoiceNumber("INV-" + order.getOrderNumber())
                        .order(order)
                        .grandTotal(order.getGrandTotal())
                        .build()));

        byte[] pdfBytes = invoicePdfService.generateInvoice(order, invoice.getInvoiceNumber());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + invoice.getInvoiceNumber() + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}
