package com.shopforge.product.service;

import com.shopforge.product.dto.*;
import com.shopforge.product.entity.*;
import com.shopforge.product.event.ProductEventPublisher;
import com.shopforge.product.exception.BadRequestException;
import com.shopforge.product.exception.ConflictException;
import com.shopforge.product.exception.ResourceNotFoundException;
import com.shopforge.product.repository.CategoryRepository;
import com.shopforge.product.repository.ProductRepository;
import com.shopforge.product.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final ProductEventPublisher eventPublisher;

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> search(String q, ProductStatus status, UUID categoryId,
                                                String brand, Pageable pageable) {
        String safeQ = q == null ? "" : q.trim();
        String safeBrand = brand == null ? "" : brand.trim();
        Page<Product> page = productRepository.search(safeQ, status, categoryId, safeBrand, pageable);
        return PageResponse.from(page.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public ProductResponse getById(UUID id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public ProductResponse getBySlug(String slug) {
        Product p = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + slug));
        return toResponse(p);
    }

    @Transactional(readOnly = true)
    public ProductResponse getBySku(String sku) {
        Product p = productRepository.findBySku(sku)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found for SKU: " + sku));
        return toResponse(p);
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new ConflictException("SKU already exists: " + request.getSku());
        }
        String slug = resolveSlug(request.getSlug(), request.getName());
        if (productRepository.existsBySlug(slug)) {
            throw new ConflictException("Slug already exists: " + slug);
        }
        if (request.getCategoryId() != null && !categoryRepository.existsById(request.getCategoryId())) {
            throw new BadRequestException("Category not found: " + request.getCategoryId());
        }

        Product product = Product.builder()
                .sku(request.getSku().trim())
                .name(request.getName().trim())
                .slug(slug)
                .description(request.getDescription())
                .shortDescription(request.getShortDescription())
                .categoryId(request.getCategoryId())
                .brand(request.getBrand())
                .basePrice(request.getBasePrice())
                .compareAtPrice(request.getCompareAtPrice())
                .currency(StringUtils.hasText(request.getCurrency()) ? request.getCurrency() : "USD")
                .status(request.getStatus() != null ? request.getStatus() : ProductStatus.DRAFT)
                .stockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0)
                .trackInventory(request.getTrackInventory() == null || request.getTrackInventory())
                .weightGrams(request.getWeightGrams())
                .imageUrl(request.getImageUrl())
                .attributes(request.getAttributes() != null ? request.getAttributes() : new HashMap<>())
                .tags(request.getTags() != null ? request.getTags() : new ArrayList<>())
                .build();

        if (request.getVariants() != null) {
            for (ProductRequest.VariantRequest vr : request.getVariants()) {
                if (productRepository.existsBySku(vr.getSku()) ||
                        product.getVariants().stream().anyMatch(v -> v.getSku().equals(vr.getSku()))) {
                    throw new ConflictException("Variant SKU already exists: " + vr.getSku());
                }
                ProductVariant variant = ProductVariant.builder()
                        .sku(vr.getSku().trim())
                        .name(vr.getName())
                        .optionValues(vr.getOptionValues() != null ? vr.getOptionValues() : new HashMap<>())
                        .price(vr.getPrice())
                        .compareAtPrice(vr.getCompareAtPrice())
                        .stockQuantity(vr.getStockQuantity() != null ? vr.getStockQuantity() : 0)
                        .imageUrl(vr.getImageUrl())
                        .active(vr.getActive() == null || vr.getActive())
                        .build();
                product.addVariant(variant);
            }
        }

        if (request.getImages() != null) {
            for (ProductRequest.ImageRequest ir : request.getImages()) {
                ProductImage image = ProductImage.builder()
                        .url(ir.getUrl())
                        .altText(ir.getAltText())
                        .sortOrder(ir.getSortOrder() != null ? ir.getSortOrder() : 0)
                        .primary(Boolean.TRUE.equals(ir.getPrimary()))
                        .build();
                product.addImage(image);
            }
        }

        Product saved = productRepository.save(product);
        eventPublisher.publishCreated(saved);
        return toResponse(saved);
    }

    @Transactional
    public ProductResponse update(UUID id, ProductUpdateRequest request) {
        Product product = findOrThrow(id);

        if (StringUtils.hasText(request.getName())) {
            product.setName(request.getName().trim());
        }
        if (StringUtils.hasText(request.getSlug())) {
            String slug = slugify(request.getSlug());
            if (!slug.equals(product.getSlug()) && productRepository.existsBySlug(slug)) {
                throw new ConflictException("Slug already exists: " + slug);
            }
            product.setSlug(slug);
        }
        if (request.getDescription() != null) {
            product.setDescription(request.getDescription());
        }
        if (request.getShortDescription() != null) {
            product.setShortDescription(request.getShortDescription());
        }
        if (request.getCategoryId() != null) {
            if (!categoryRepository.existsById(request.getCategoryId())) {
                throw new BadRequestException("Category not found: " + request.getCategoryId());
            }
            product.setCategoryId(request.getCategoryId());
        }
        if (request.getBrand() != null) {
            product.setBrand(request.getBrand());
        }
        if (request.getBasePrice() != null) {
            product.setBasePrice(request.getBasePrice());
        }
        if (request.getCompareAtPrice() != null) {
            product.setCompareAtPrice(request.getCompareAtPrice());
        }
        if (StringUtils.hasText(request.getCurrency())) {
            product.setCurrency(request.getCurrency());
        }
        if (request.getStatus() != null) {
            product.setStatus(request.getStatus());
        }
        if (request.getStockQuantity() != null) {
            Integer previous = product.getStockQuantity();
            product.setStockQuantity(request.getStockQuantity());
            if (!Objects.equals(previous, request.getStockQuantity())) {
                // published after save
            }
        }
        if (request.getTrackInventory() != null) {
            product.setTrackInventory(request.getTrackInventory());
        }
        if (request.getWeightGrams() != null) {
            product.setWeightGrams(request.getWeightGrams());
        }
        if (request.getImageUrl() != null) {
            product.setImageUrl(request.getImageUrl());
        }
        if (request.getAttributes() != null) {
            product.setAttributes(request.getAttributes());
        }
        if (request.getTags() != null) {
            product.setTags(request.getTags());
        }

        Product saved = productRepository.save(product);
        eventPublisher.publishUpdated(saved);
        return toResponse(saved);
    }

    @Transactional
    public ProductResponse adjustStock(UUID id, StockAdjustRequest request) {
        Product product = findOrThrow(id);
        int previous = product.getStockQuantity();
        int next = previous + request.getDelta();
        if (next < 0) {
            throw new BadRequestException("Insufficient stock. Current=" + previous + ", delta=" + request.getDelta());
        }
        product.setStockQuantity(next);
        Product saved = productRepository.save(product);
        eventPublisher.publishStockChanged(saved, previous, request.getReason());
        return toResponse(saved);
    }

    @Transactional
    public void delete(UUID id) {
        Product product = findOrThrow(id);
        productRepository.delete(product);
        eventPublisher.publishDeleted(product);
    }

    @Transactional
    public ReviewResponse addReview(UUID productId, ReviewRequest request) {
        findOrThrow(productId);
        Review review = Review.builder()
                .productId(productId)
                .userId(request.getUserId())
                .rating(request.getRating())
                .title(request.getTitle())
                .body(request.getBody())
                .status(ReviewStatus.PENDING)
                .build();
        Review saved = reviewRepository.save(review);
        return toReviewResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<ReviewResponse> listReviews(UUID productId, ReviewStatus status, Pageable pageable) {
        findOrThrow(productId);
        Page<Review> page = status != null
                ? reviewRepository.findByProductIdAndStatus(productId, status, pageable)
                : reviewRepository.findByProductId(productId, pageable);
        return PageResponse.from(page.map(this::toReviewResponse));
    }

    private Product findOrThrow(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
    }

    private String resolveSlug(String slug, String name) {
        if (StringUtils.hasText(slug)) {
            return slugify(slug);
        }
        return slugify(name);
    }

    private String slugify(String input) {
        return input.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-");
    }

    private ProductResponse toResponse(Product p) {
        List<ProductResponse.VariantResponse> variants = p.getVariants() == null ? List.of() :
                p.getVariants().stream()
                        .map(v -> ProductResponse.VariantResponse.builder()
                                .id(v.getId())
                                .sku(v.getSku())
                                .name(v.getName())
                                .optionValues(v.getOptionValues())
                                .price(v.getPrice())
                                .compareAtPrice(v.getCompareAtPrice())
                                .stockQuantity(v.getStockQuantity())
                                .imageUrl(v.getImageUrl())
                                .active(v.isActive())
                                .build())
                        .collect(Collectors.toList());

        List<ProductResponse.ImageResponse> images = p.getImages() == null ? List.of() :
                p.getImages().stream()
                        .map(i -> ProductResponse.ImageResponse.builder()
                                .id(i.getId())
                                .url(i.getUrl())
                                .altText(i.getAltText())
                                .sortOrder(i.getSortOrder())
                                .primary(i.isPrimary())
                                .build())
                        .collect(Collectors.toList());

        return ProductResponse.builder()
                .id(p.getId())
                .sku(p.getSku())
                .name(p.getName())
                .slug(p.getSlug())
                .description(p.getDescription())
                .shortDescription(p.getShortDescription())
                .categoryId(p.getCategoryId())
                .brand(p.getBrand())
                .basePrice(p.getBasePrice())
                .compareAtPrice(p.getCompareAtPrice())
                .currency(p.getCurrency())
                .status(p.getStatus())
                .stockQuantity(p.getStockQuantity())
                .trackInventory(p.isTrackInventory())
                .weightGrams(p.getWeightGrams())
                .imageUrl(p.getImageUrl())
                .attributes(p.getAttributes())
                .tags(p.getTags())
                .variants(variants)
                .images(images)
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .version(p.getVersion())
                .build();
    }

    private ReviewResponse toReviewResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .productId(r.getProductId())
                .userId(r.getUserId())
                .rating(r.getRating())
                .title(r.getTitle())
                .body(r.getBody())
                .verifiedPurchase(r.isVerifiedPurchase())
                .status(r.getStatus())
                .createdAt(r.getCreatedAt())
                .build();
    }
}