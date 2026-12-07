package com.digitallibrary.resource;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.digitallibrary.common.PageResponse;
import com.digitallibrary.security.CurrentUser;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

	public record StatusRequest(ResourceStatus status) {
	}

	private final ResourceService service;

	public ResourceController(ResourceService service) {
		this.service = service;
	}

	@GetMapping
	public PageResponse<ResourceDto> search(Authentication auth, @RequestParam(required = false) String q,
			@RequestParam(required = false) ResourceType type, @RequestParam(required = false) String subject,
			@RequestParam(required = false) ResourceStatus status, @RequestParam(required = false) String sort,
			@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "12") int size) {
		return service.search(CurrentUser.from(auth), q, type, subject, status, sort, page, size);
	}

	@GetMapping("/mine")
	public List<ResourceDto> mine(Authentication auth) {
		return service.mySubmissions(CurrentUser.from(auth));
	}

	@GetMapping("/subjects")
	public List<String> subjects() {
		return service.subjects();
	}

	@GetMapping("/types")
	public ResourceType[] types() {
		return ResourceType.values();
	}

	@GetMapping("/{id}")
	public ResourceDto get(Authentication auth, @PathVariable Long id) {
		return service.get(CurrentUser.from(auth), id);
	}

	@PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public ResourceDto create(Authentication auth, @RequestParam String title,
			@RequestParam(required = false) String author, @RequestParam(required = false) String description,
			@RequestParam ResourceType type, @RequestParam(required = false) String subject,
			@RequestParam MultipartFile file) {
		return service.create(CurrentUser.from(auth),
				new ResourceService.ResourceInput(title, author, description, type, subject), file);
	}

	@PutMapping("/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	public ResourceDto update(Authentication auth, @PathVariable Long id,
			@RequestBody ResourceService.ResourceInput input) {
		return service.update(CurrentUser.from(auth), id, input);
	}

	@PatchMapping("/{id}/status")
	@PreAuthorize("hasRole('ADMIN')")
	public ResourceDto updateStatus(Authentication auth, @PathVariable Long id, @RequestBody StatusRequest request) {
		return service.updateStatus(CurrentUser.from(auth), id, request.status());
	}

	@DeleteMapping("/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		service.delete(id);
	}

	@GetMapping("/{id}/download")
	public ResponseEntity<byte[]> download(Authentication auth, @PathVariable Long id) {
		ResourceService.Download download = service.download(CurrentUser.from(auth), id);
		MediaType mediaType;
		try {
			mediaType = MediaType.parseMediaType(download.contentType());
		}
		catch (RuntimeException ex) {
			mediaType = MediaType.APPLICATION_OCTET_STREAM;
		}
		String disposition = ContentDisposition.attachment()
			.filename(download.fileName(), StandardCharsets.UTF_8)
			.build()
			.toString();
		return ResponseEntity.ok()
			.contentType(mediaType)
			.header(HttpHeaders.CONTENT_DISPOSITION, disposition)
			.body(download.data());
	}
}
