package com.digitallibrary.security;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.digitallibrary.user.Role;
import com.digitallibrary.user.User;
import com.digitallibrary.user.UserDto;
import com.digitallibrary.user.UserRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {
	}

	public record RegisterRequest(@NotBlank @Size(max = 120) String fullName,
			@NotBlank @Email @Size(max = 160) String email,
			@NotBlank @Size(min = 8, max = 100) String password) {
	}

	public record AuthResponse(String token, UserDto user) {
	}

	private final UserRepository users;
	private final PasswordEncoder passwordEncoder;
	private final TokenService tokenService;
	private final AuthenticationManager loginManager;

	public AuthController(UserRepository users, PasswordEncoder passwordEncoder, TokenService tokenService,
			UserDetailsService userDetailsService) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.tokenService = tokenService;
		DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
		provider.setPasswordEncoder(passwordEncoder);
		this.loginManager = new ProviderManager(provider);
	}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest request) {
		Authentication authentication = loginManager.authenticate(
				UsernamePasswordAuthenticationToken.unauthenticated(request.email().trim(), request.password()));
		User user = users.findByEmailIgnoreCase(authentication.getName())
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
		return new AuthResponse(tokenService.issue(user), UserDto.from(user));
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	@Transactional
	public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
		String email = request.email().trim().toLowerCase();
		if (users.existsByEmailIgnoreCase(email)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
		}
		User user = users.save(new User(request.fullName().trim(), email,
				passwordEncoder.encode(request.password()), Role.ROLE_USER));
		return new AuthResponse(tokenService.issue(user), UserDto.from(user));
	}

	@GetMapping("/me")
	public UserDto me(Authentication authentication) {
		CurrentUser current = CurrentUser.from(authentication);
		return users.findById(current.id())
			.map(UserDto::from)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found"));
	}
}
