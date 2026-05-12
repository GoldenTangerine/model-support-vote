package com.modelsupportvote;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class ModelSupportVoteApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(ModelSupportVoteApiApplication.class, args);
	}

}
