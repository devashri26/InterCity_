package com.courier.repository;

import com.courier.model.Courier;
import com.courier.model.Invoice;
import com.courier.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByCourier(Courier courier);
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    List<Invoice> findByCustomer(User customer);
    List<Invoice> findByCustomerOrderByCreatedAtDesc(User customer);
}
