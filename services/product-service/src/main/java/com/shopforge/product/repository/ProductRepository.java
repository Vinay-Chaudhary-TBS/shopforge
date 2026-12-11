package com.shopforge.product.repository;

import com.shopforge.product.entity.Product;
import com.shopforge.product.entity.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {
    Optional<Product> findBySku(String sku);
    Optional<Product> findBySlug(String slug);
    boolean existsBySku(String sku);
    boolean existsBySlug(String slug);

    Page<Product> findByStatus(ProductStatus status, Pageable pageable);
    Page<Product> findByCategoryId(UUID categoryId, Pageable pageable);
    Page<Product> findByCategoryIdAndStatus(UUID categoryId, ProductStatus status, Pageable pageable);

    /**
     * NOTE: {@code q} and {@code brand} must never be null. PostgreSQL's JDBC driver binds a
     * null String as bytea, which breaks lower(?) ("function lower(bytea) does not exist").
     * Callers pass "" for "no filter"; status/categoryId are typed (enum/UUID) so null is fine.
     */
    @Query("""
        SELECT p FROM Product p
        WHERE (:status IS NULL OR p.status = :status)
          AND (:categoryId IS NULL OR p.categoryId = :categoryId)
          AND (:brand = '' OR LOWER(p.brand) = LOWER(:brand))
          AND (
               :q = ''
               OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(p.description, '')) LIKE LOWER(CONCAT('%', :q, '%'))
          )
        """)
    Page<Product> search(
            @Param("q") String q,
            @Param("status") ProductStatus status,
            @Param("categoryId") UUID categoryId,
            @Param("brand") String brand,
            Pageable pageable);
}