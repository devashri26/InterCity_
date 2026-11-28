package com.courier;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CourierManagementApplication {
    public static void main(String[] args) {
        SpringApplication.run(CourierManagementApplication.class, args);
    }
}
