package com.digitallibrary.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;

import com.digitallibrary.user.Role;

/** The authenticated caller, derived from the validated token. */
public record CurrentUser(Long id, boolean admin) {

	public static CurrentUser from(Authentication authentication) {
		Jwt jwt = (Jwt) authentication.getPrincipal();
		boolean admin = authentication.getAuthorities()
			.stream()
			.anyMatch(a -> Role.ROLE_ADMIN.name().equals(a.getAuthority()));
		return new CurrentUser(Long.valueOf(jwt.getSubject()), admin);
	}
}
