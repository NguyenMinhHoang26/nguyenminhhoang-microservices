package com.example.order_service.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    @LoadBalanced
    public RestClient.Builder restClientBuilder() {
        return RestClient.builder();
    }

    @Bean
    public RestClient menuRestClient(
            @LoadBalanced RestClient.Builder builder,
            @Value("${menu.service.url:http://menu-service}") String baseUrl) {
        return builder.clone().baseUrl(baseUrl).build();
    }
}