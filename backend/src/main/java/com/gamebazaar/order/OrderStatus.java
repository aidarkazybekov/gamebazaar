package com.gamebazaar.order;

/**
 * Demo order lifecycle. No real money moves — PAID_DEMO simulates a captured
 * payment held in escrow until the buyer confirms delivery.
 */
public enum OrderStatus {
    PENDING,    // created, awaiting (demo) payment
    PAID_DEMO,  // funds "held in escrow" (simulated)
    DELIVERED,  // seller marked goods delivered
    COMPLETED,  // buyer confirmed — escrow released to seller
    CANCELLED
}
