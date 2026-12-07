package com.digitallibrary.bookmark;

import java.time.Instant;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.digitallibrary.resource.ResourceRepository;
import com.digitallibrary.resource.ResourceStatus;
import com.digitallibrary.security.CurrentUser;
import com.digitallibrary.user.UserRepository;

@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

	public record BookmarkDto(Long id, Long resourceId, String title, String author, String type, String subject,
			String status, Instant createdAt) {

		static BookmarkDto from(Bookmark b) {
			var r = b.getResource();
			return new BookmarkDto(b.getId(), r.getId(), r.getTitle(), r.getAuthor(), r.getType().name(),
					r.getSubject(), r.getStatus().name(), b.getCreatedAt());
		}
	}

	private final BookmarkRepository bookmarks;
	private final ResourceRepository resources;
	private final UserRepository users;

	public BookmarkController(BookmarkRepository bookmarks, ResourceRepository resources, UserRepository users) {
		this.bookmarks = bookmarks;
		this.resources = resources;
		this.users = users;
	}

	@GetMapping
	@Transactional(readOnly = true)
	public List<BookmarkDto> list(Authentication auth) {
		return bookmarks.findByUserIdOrderByCreatedAtDesc(CurrentUser.from(auth).id())
			.stream()
			.map(BookmarkDto::from)
			.toList();
	}

	@PostMapping("/{resourceId}")
	@ResponseStatus(HttpStatus.CREATED)
	@Transactional
	public void add(Authentication auth, @PathVariable Long resourceId) {
		Long userId = CurrentUser.from(auth).id();
		var resource = resources.findById(resourceId)
			.filter(r -> r.getStatus() == ResourceStatus.APPROVED)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
		if (!bookmarks.existsByUserIdAndResourceId(userId, resourceId)) {
			bookmarks.save(new Bookmark(users.getReferenceById(userId), resource));
		}
	}

	@DeleteMapping("/{resourceId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Transactional
	public void remove(Authentication auth, @PathVariable Long resourceId) {
		bookmarks.findByUserIdAndResourceId(CurrentUser.from(auth).id(), resourceId).ifPresent(bookmarks::delete);
	}
}
