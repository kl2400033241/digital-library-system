package com.digitallibrary.security;

import java.util.List;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import com.digitallibrary.user.UserRepository;

/**
 * Resolves the account behind a token on every request so that disabled or
 * deleted accounts lose access immediately and role changes apply at once.
 */
@Component
public class AccountJwtAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {

	private final UserRepository users;

	public AccountJwtAuthenticationConverter(UserRepository users) {
		this.users = users;
	}

	@Override
	public AbstractAuthenticationToken convert(Jwt jwt) {
		Long userId;
		try {
			userId = Long.valueOf(jwt.getSubject());
		}
		catch (NumberFormatException ex) {
			throw new BadCredentialsException("Invalid token subject");
		}
		var user = users.findById(userId)
			.filter(u -> u.isEnabled())
			.orElseThrow(() -> new BadCredentialsException("Account is disabled or no longer exists"));
		return new JwtAuthenticationToken(jwt, List.of(new SimpleGrantedAuthority(user.getRole().name())),
				user.getEmail());
	}
}
