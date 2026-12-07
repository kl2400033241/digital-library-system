package com.digitallibrary.security;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.util.StringUtils;

import com.digitallibrary.config.AppProperties;
import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Configuration
public class JwtKeyConfig {

	private static final Logger log = LoggerFactory.getLogger(JwtKeyConfig.class);
	private static final int MIN_KEY_BYTES = 32;

	@Bean
	SecretKey jwtSigningKey(AppProperties properties) {
		String secret = properties.jwt().secret();
		if (!StringUtils.hasText(secret)) {
			log.warn("JWT_SECRET is not set; generating a temporary signing key. "
					+ "Issued tokens will stop working after a restart.");
			byte[] random = new byte[MIN_KEY_BYTES];
			new SecureRandom().nextBytes(random);
			return new SecretKeySpec(random, "HmacSHA256");
		}
		byte[] keyBytes = decode(secret.trim());
		if (keyBytes.length < MIN_KEY_BYTES) {
			throw new IllegalStateException("JWT_SECRET must be at least " + MIN_KEY_BYTES + " bytes long");
		}
		return new SecretKeySpec(keyBytes, "HmacSHA256");
	}

	@Bean
	JwtDecoder jwtDecoder(SecretKey jwtSigningKey) {
		return NimbusJwtDecoder.withSecretKey(jwtSigningKey).macAlgorithm(MacAlgorithm.HS256).build();
	}

	@Bean
	JwtEncoder jwtEncoder(SecretKey jwtSigningKey) {
		return new NimbusJwtEncoder(new ImmutableSecret<>(jwtSigningKey));
	}

	private static byte[] decode(String secret) {
		try {
			byte[] decoded = Base64.getDecoder().decode(secret);
			if (decoded.length >= MIN_KEY_BYTES) {
				return decoded;
			}
		}
		catch (IllegalArgumentException ignored) {
			// not Base64; fall back to raw bytes
		}
		return secret.getBytes(StandardCharsets.UTF_8);
	}
}
