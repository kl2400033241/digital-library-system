package com.digitallibrary.resource;

import java.io.IOException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.digitallibrary.bookmark.BookmarkRepository;
import com.digitallibrary.common.PageResponse;
import com.digitallibrary.feedback.FeedbackRepository;
import com.digitallibrary.security.CurrentUser;
import com.digitallibrary.user.UserRepository;

@Service
public class ResourceService {

	static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt",
			"md", "epub", "odt", "rtf");

	public record ResourceInput(String title, String author, String description, ResourceType type, String subject) {
	}

	public record Download(String fileName, String contentType, byte[] data) {
	}

	private final ResourceRepository resources;
	private final UserRepository users;
	private final BookmarkRepository bookmarks;
	private final FeedbackRepository feedback;

	public ResourceService(ResourceRepository resources, UserRepository users, BookmarkRepository bookmarks,
			FeedbackRepository feedback) {
		this.resources = resources;
		this.users = users;
		this.bookmarks = bookmarks;
		this.feedback = feedback;
	}

	@Transactional(readOnly = true)
	public PageResponse<ResourceDto> search(CurrentUser caller, String query, ResourceType type, String subject,
			ResourceStatus status, String sort, int page, int size) {
		// Regular users only ever see approved resources in the catalogue.
		ResourceStatus effectiveStatus = caller.admin() ? status : ResourceStatus.APPROVED;
		PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), sortFor(sort));
		Page<LibraryResource> result = resources
			.findAll(ResourceSpecifications.matching(query, type, subject, effectiveStatus), pageable);
		return PageResponse.of(result, toDtos(caller, result.getContent()));
	}

	@Transactional(readOnly = true)
	public List<ResourceDto> mySubmissions(CurrentUser caller) {
		return toDtos(caller, resources.findByUploadedByIdOrderByCreatedAtDesc(caller.id()));
	}

	@Transactional(readOnly = true)
	public List<String> subjects() {
		return resources.findDistinctSubjects(ResourceStatus.APPROVED);
	}

	@Transactional(readOnly = true)
	public ResourceDto get(CurrentUser caller, Long id) {
		return toDto(caller, findVisible(caller, id));
	}

	@Transactional
	public ResourceDto create(CurrentUser caller, ResourceInput input, MultipartFile file) {
		validate(input);
		if (file == null || file.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A file is required");
		}
		String fileName = sanitizeFileName(file.getOriginalFilename());
		if (!ALLOWED_EXTENSIONS.contains(extensionOf(fileName))) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Unsupported file type. Allowed: " + String.join(", ", ALLOWED_EXTENSIONS.stream().sorted().toList()));
		}
		byte[] data;
		try {
			data = file.getBytes();
		}
		catch (IOException ex) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read uploaded file");
		}
		var uploader = users.getReferenceById(caller.id());
		String contentType = StringUtils.hasText(file.getContentType()) ? file.getContentType()
				: "application/octet-stream";
		LibraryResource resource = new LibraryResource(input.title().trim(), trimOrNull(input.author()),
				trimOrNull(input.description()), input.type(), trimOrNull(input.subject()), fileName, contentType, data,
				uploader);
		// Admin uploads are published immediately; user submissions await review.
		resource.setStatus(caller.admin() ? ResourceStatus.APPROVED : ResourceStatus.PENDING);
		return toDto(caller, resources.save(resource));
	}

	@Transactional
	public ResourceDto update(CurrentUser caller, Long id, ResourceInput input) {
		validate(input);
		LibraryResource resource = findOrThrow(id);
		resource.setTitle(input.title().trim());
		resource.setAuthor(trimOrNull(input.author()));
		resource.setDescription(trimOrNull(input.description()));
		resource.setType(input.type());
		resource.setSubject(trimOrNull(input.subject()));
		return toDto(caller, resource);
	}

	@Transactional
	public ResourceDto updateStatus(CurrentUser caller, Long id, ResourceStatus status) {
		if (status == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status is required");
		}
		LibraryResource resource = findOrThrow(id);
		resource.setStatus(status);
		return toDto(caller, resource);
	}

	@Transactional
	public void delete(Long id) {
		LibraryResource resource = findOrThrow(id);
		bookmarks.deleteByResourceId(id);
		feedback.deleteByResourceId(id);
		resources.delete(resource);
	}

	@Transactional
	public Download download(CurrentUser caller, Long id) {
		LibraryResource resource = findVisible(caller, id);
		resource.incrementDownloads();
		return new Download(resource.getFileName(), resource.getContentType(), resource.getFile().getData());
	}

	/** Approved resources are visible to everyone; others only to admins and their uploader. */
	private LibraryResource findVisible(CurrentUser caller, Long id) {
		LibraryResource resource = findOrThrow(id);
		boolean owner = resource.getUploadedBy() != null && resource.getUploadedBy().getId().equals(caller.id());
		if (resource.getStatus() != ResourceStatus.APPROVED && !caller.admin() && !owner) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found");
		}
		return resource;
	}

	private LibraryResource findOrThrow(Long id) {
		return resources.findById(id)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
	}

	private ResourceDto toDto(CurrentUser caller, LibraryResource resource) {
		return toDtos(caller, List.of(resource)).getFirst();
	}

	private List<ResourceDto> toDtos(CurrentUser caller, List<LibraryResource> items) {
		if (items.isEmpty()) {
			return List.of();
		}
		List<Long> ids = items.stream().map(LibraryResource::getId).toList();
		Set<Long> bookmarked = new HashSet<>(bookmarks.findBookmarkedIds(caller.id(), ids));
		Map<Long, Object[]> ratings = new HashMap<>();
		for (Object[] row : feedback.ratingSummary(ids)) {
			ratings.put(((Number) row[0]).longValue(), row);
		}
		return items.stream().map(r -> {
			Object[] row = ratings.get(r.getId());
			Double avg = row != null ? ((Number) row[1]).doubleValue() : null;
			long count = row != null ? ((Number) row[2]).longValue() : 0;
			return ResourceDto.from(r, avg, count, bookmarked.contains(r.getId()));
		}).toList();
	}

	private static Sort sortFor(String sort) {
		if (sort == null) {
			return Sort.by(Sort.Direction.DESC, "createdAt");
		}
		return switch (sort) {
			case "title" -> Sort.by(Sort.Direction.ASC, "title");
			case "downloads" -> Sort.by(Sort.Direction.DESC, "downloadCount");
			case "oldest" -> Sort.by(Sort.Direction.ASC, "createdAt");
			default -> Sort.by(Sort.Direction.DESC, "createdAt");
		};
	}

	private static void validate(ResourceInput input) {
		if (input == null || !StringUtils.hasText(input.title())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "title is required");
		}
		if (input.type() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "type is required");
		}
		checkLength("title", input.title(), 200);
		checkLength("author", input.author(), 160);
		checkLength("description", input.description(), 2000);
		checkLength("subject", input.subject(), 100);
	}

	private static void checkLength(String field, String value, int max) {
		if (value != null && value.trim().length() > max) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					field + " must be at most " + max + " characters");
		}
	}

	private static String trimOrNull(String value) {
		return StringUtils.hasText(value) ? value.trim() : null;
	}

	static String sanitizeFileName(String original) {
		String name = StringUtils.hasText(original) ? StringUtils.getFilename(original.replace('\\', '/')) : null;
		name = name == null ? "" : name.replaceAll("[\\r\\n\"]", "_").trim();
		if (name.length() > 255) {
			name = name.substring(name.length() - 255);
		}
		return name.isEmpty() ? "file" : name;
	}

	private static String extensionOf(String fileName) {
		int dot = fileName.lastIndexOf('.');
		return dot < 0 ? "" : fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
	}
}
