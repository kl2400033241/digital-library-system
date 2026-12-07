package com.digitallibrary.user;

import java.time.Instant;

public record UserDto(Long id, String fullName, String email, Role role, boolean enabled, Instant createdAt) {

	public static UserDto from(User user) {
		return new UserDto(user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.isEnabled(),
				user.getCreatedAt());
	}
}
