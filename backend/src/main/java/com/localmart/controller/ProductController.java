package com.localmart.controller;

import com.localmart.model.Product;
import com.localmart.model.Shop;
import com.localmart.repository.ProductRepository;
import com.localmart.repository.ShopRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ShopRepository shopRepository;

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts(
            @RequestParam(required = false) String category) {

        List<Product> products;

        if (category != null && !category.isEmpty()) {
            products = productRepository.findByCategory(category);
        } else {
            products = productRepository.findAll();
        }

        return ResponseEntity.ok(products);
    }

    @GetMapping("/categories")
    public ResponseEntity<List<String>> getProductCategories() {
        List<String> categories = productRepository.findAll().stream()
                .map(Product::getCategory)
                .filter(c -> c != null && !c.isEmpty())
                .distinct()
                .sorted()
                .collect(Collectors.toList());
        return ResponseEntity.ok(categories);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/shops")
    public ResponseEntity<List<Shop>> getShopsForProduct(@PathVariable String id) {
        Optional<Product> optProduct = productRepository.findById(id);
        if (!optProduct.isPresent()) {
            return ResponseEntity.notFound().build();
        }
        Product product = optProduct.get();
        List<String> shopIds = product.getShopIds();
        if (shopIds == null || shopIds.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyList());
        }
        List<Shop> shops = new ArrayList<>();
        shopRepository.findAllById(shopIds).forEach(shops::add);
        return ResponseEntity.ok(shops);
    }
}
