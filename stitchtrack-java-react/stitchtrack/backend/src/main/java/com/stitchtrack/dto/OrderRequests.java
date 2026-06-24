package com.stitchtrack.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

public class OrderRequests {

    @Getter
    @Setter
    public static class CreateOrderRequest {
        // If customerId is provided, reuse existing customer. Otherwise create new with name/phone/address.
        private Long customerId;

        private String customerName;
        private String customerPhone;
        private String customerAddress;

        @NotNull
        private LocalDate deliveryDate;

        @NotNull
        private Double advancePaid;

        @NotEmpty
        @Valid
        private List<OrderItemRequest> items;
    }

    @Getter
    @Setter
    public static class OrderItemRequest {
        @NotNull
        private Long garmentId;

        private Double bust;
        private Double waist;
        private Double hip;
        private Double shoulder;
        private Double sleeveLength;
        private Double length;
        private Double armhole;
        private Double neck;
        private String notes;
    }

    @Getter
    @Setter
    public static class UpdatePaymentRequest {
        @NotNull
        private Double advancePaid;
    }

    @Getter
    @Setter
    public static class UpdateStatusRequest {
        @NotBlank
        private String status; // INCOMPLETE or COMPLETE
    }
}
