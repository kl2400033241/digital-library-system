package com.digitallibrary.common;

import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import javax.sql.DataSource;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Lightweight status endpoint used by the frontend status page and uptime checks. */
@RestController
public class HealthController {

	private final DataSource dataSource;

	public HealthController(DataSource dataSource) {
		this.dataSource = dataSource;
	}

	@GetMapping("/api/health")
	public ResponseEntity<Map<String, Object>> health() {
		boolean dbUp;
		try (Connection connection = dataSource.getConnection()) {
			dbUp = connection.isValid(2);
		}
		catch (Exception ex) {
			dbUp = false;
		}
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("status", dbUp ? "UP" : "DOWN");
		body.put("service", "library-backend");
		body.put("database", dbUp ? "UP" : "DOWN");
		body.put("timestamp", Instant.now().toString());
		return ResponseEntity.status(dbUp ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE).body(body);
	}
}
