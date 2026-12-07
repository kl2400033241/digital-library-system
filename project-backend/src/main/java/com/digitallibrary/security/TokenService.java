package com.digitallibrary.security;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import com.digitallibrary.config.AppProperties;
import com.digitallibrary.user.User;

@Service
public class TokenService {

	private final JwtEncoder encoder;
	private final long expirationMinutes;

	public TokenService(JwtEncoder encoder, AppProperties properties) {
		this.encoder = encoder;
		this.expirationMinutes = properties.jwt().expirationMinutes();
	}

	public String issue(User user) {
		Instant now = Instant.now();
		JwtClaimsSet claims = JwtClaimsSet.builder()
			.issuer("digital-library")
			.issuedAt(now)
			.expiresAt(now.plus(expirationMinutes, ChronoUnit.MINUTES))
			.subject(String.valueOf(user.getId()))
			.claim("email", user.getEmail())
			.claim("role", user.getRole().name())
			.build();
		JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
		return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
	}
}
