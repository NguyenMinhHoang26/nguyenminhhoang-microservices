package com.example.order_service.service;

import com.example.order_service.entity.Cart;
import com.example.order_service.entity.CartItem;
import com.example.order_service.repository.CartItemRepository;
import com.example.order_service.repository.CartRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CartService {
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;

    public CartService(CartRepository cartRepository, CartItemRepository cartItemRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
    }

    public List<Cart> getAll() {
        return cartRepository.findAll();
    }

    public Cart getById(Long id) {
        return cartRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy giỏ hàng ID: " + id));
    }

    public Cart create(Cart cart) {
        if (cart.getItems() != null) {
            for (CartItem item : cart.getItems()) {
                item.setCart(cart);
            }
        }
        return cartRepository.save(cart);
    }

    public Cart addItem(Long cartId, CartItem item) {
        Cart cart = getById(cartId);
        item.setCart(cart);
        cartItemRepository.save(item);
        return getById(cartId);
    }

    public void delete(Long id) {
        Cart existing = getById(id);
        cartRepository.delete(existing);
    }
}