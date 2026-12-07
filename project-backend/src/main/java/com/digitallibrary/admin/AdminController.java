package com.digitallibrary.admin;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.digitallibrary.bookmark.BookmarkRepository;
import com.digitallibrary.feedback.FeedbackRepository;
import com.digitallibrary.resource.ResourceRepository;
import com.digitallibrary.resource.ResourceStatus;
import com.digitallibrary.security.CurrentUser;
import com.digitallibrary.user.Role;
import com.digitallibrary.user.User;
import com.digitallibrary.user.UserDto;
import com.digitallibrary.user.UserRepository;

/** Admin-only endpoints; access is restricted to ROLE_ADMIN in the security configuration. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

	public record UserUpdateRequest(Role role, Boolean enabled) {
	}

	public record Stats(long totalUsers, long totalResources, long pendingResources, long approvedResources,
			long rejectedResources, long totalDownloads, long totalFeedback) {
	}

	private final UserRepository users;
	private final ResourceRepository resources;
	private final BookmarkRepository bookmarks;
	private final FeedbackRepository feedback;

	public AdminController(UserRepository users, ResourceRepository resources, BookmarkRepository bookmarks,
			FeedbackRepository feedback) {
		this.users = users;
		this.resources = resources;
		this.bookmarks = bookmarks;
		this.feedback = feedback;
	}

	@GetMapping("/stats")
	@Transactional(readOnly = true)
	public Stats stats() {
		return new Stats(users.count(), resources.count(), resources.countByStatus(ResourceStatus.PENDING),
				resources.countByStatus(ResourceStatus.APPROVED), resources.countByStatus(ResourceStatus.REJECTED),
				resources.sumDownloads(), feedback.count());
	}

	@GetMapping("/users")
	@Transactional(readOnly = true)
	public List<UserDto> users() {
		return users.findAllByOrderByCreatedAtDesc().stream().map(UserDto::from).toList();
	}

	@PatchMapping("/users/{id}")
	@Transactional
	public UserDto updateUser(Authentication auth, @PathVariable Long id, @RequestBody UserUpdateRequest request) {
		User user = findUser(id);
		boolean self = user.getId().equals(CurrentUser.from(auth).id());
		boolean demoting = request.role() != null && request.role() != Role.ROLE_ADMIN;
		boolean disabling = Boolean.FALSE.equals(request.enabled());
		if (self && (demoting || disabling)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot demote or disable your own account");
		}
		if (request.role() != null) {
			user.setRole(request.role());
		}
		if (request.enabled() != null) {
			user.setEnabled(request.enabled());
		}
		return UserDto.from(user);
	}

	@DeleteMapping("/users/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Transactional
	public void deleteUser(Authentication auth, @PathVariable Long id) {
		User user = findUser(id);
		if (user.getId().equals(CurrentUser.from(auth).id())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot delete your own account");
		}
		bookmarks.deleteByUserId(id);
		feedback.deleteByUserId(id);
		resources.detachUploader(id);
		users.delete(user);
	}

	private User findUser(Long id) {
		return users.findById(id)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
	}
}
