package com.digitallibrary;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class LibraryBackendApplication {

	public static void main(String[] args) {
		// Use UTC everywhere. Some host defaults (e.g. legacy zone aliases) are
		// rejected by PostgreSQL when the JDBC driver opens a connection.
		TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
		SpringApplication.run(LibraryBackendApplication.class, args);
	}
}
