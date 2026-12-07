package com.digitallibrary.common;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiExceptionHandler {

	@ExceptionHandler(ResponseStatusException.class)
	ResponseEntity<Map<String, Object>> handleStatus(ResponseStatusException ex) {
		return body(ex.getStatusCode(), ex.getReason() != null ? ex.getReason() : "Request failed");
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
		String message = ex.getBindingResult()
			.getFieldErrors()
			.stream()
			.map(e -> e.getField() + ": " + e.getDefaultMessage())
			.collect(Collectors.joining("; "));
		return body(HttpStatus.BAD_REQUEST, message.isEmpty() ? "Invalid request" : message);
	}

	@ExceptionHandler(DisabledException.class)
	ResponseEntity<Map<String, Object>> handleDisabled(DisabledException ex) {
		return body(HttpStatus.UNAUTHORIZED, "This account has been disabled");
	}

	@ExceptionHandler(BadCredentialsException.class)
	ResponseEntity<Map<String, Object>> handleBadCredentials(BadCredentialsException ex) {
		return body(HttpStatus.UNAUTHORIZED, "Invalid email or password");
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	ResponseEntity<Map<String, Object>> handleUploadSize(MaxUploadSizeExceededException ex) {
		return body(HttpStatus.CONTENT_TOO_LARGE, "File is larger than the allowed upload size");
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	ResponseEntity<Map<String, Object>> handleConflict(DataIntegrityViolationException ex) {
		return body(HttpStatus.CONFLICT, "The request conflicts with existing data");
	}

	private static ResponseEntity<Map<String, Object>> body(HttpStatusCode status, String message) {
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("status", status.value());
		body.put("message", message);
		body.put("timestamp", Instant.now().toString());
		return ResponseEntity.status(status).body(body);
	}
}
