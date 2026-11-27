package com.example.order_service.client;

import com.example.order_service.dto.DrinkExternalDto;
import com.example.order_service.dto.SizeExternalDto;
import com.example.order_service.dto.ToppingExternalDto;
import com.example.order_service.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class MenuClient {
    private final RestClient restClient;

    public MenuClient(@Value("${services.menu.url}") String menuServiceUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(menuServiceUrl)
                .build();
    }

    public DrinkExternalDto getDrinkById(Long id) {
        return restClient.get()
                .uri("/api/drinks/{id}", id)
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
                    throw new ResourceNotFoundException("Không tìm thấy đồ uống ID " + id + " bên menu-service");
                })
                .body(DrinkExternalDto.class);
    }

    public SizeExternalDto getSizeById(Long id) {
        return restClient.get()
                .uri("/api/sizes/{id}", id)
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
                    throw new ResourceNotFoundException("Không tìm thấy Size ID " + id + " bên menu-service");
                })
                .body(SizeExternalDto.class);
    }

    public ToppingExternalDto getToppingById(Long id) {
        return restClient.get()
                .uri("/api/toppings/{id}", id)
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
                    throw new ResourceNotFoundException("Không tìm thấy Topping ID " + id + " bên menu-service");
                })
                .body(ToppingExternalDto.class);
    }
}