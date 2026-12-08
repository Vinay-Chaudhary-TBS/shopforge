package com.shopforge.product.repository;

import com.shopforge.product.entity.Review;
import com.shopforge.product.entity.ReviewStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {
    Page<Review> findByProductIdAndStatus(UUID productId, ReviewStatus status, Pageable pageable);
    Page<Review> findByProductId(UUID productId, Pageable pageable);
}
