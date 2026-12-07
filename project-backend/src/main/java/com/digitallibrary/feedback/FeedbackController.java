package com.digitallibrary.feedback;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.digitallibrary.common.PageResponse;
import com.digitallibrary.resource.ResourceRepository;
import com.digitallibrary.resource.ResourceStatus;
import com.digitallibrary.security.CurrentUser;
import com.digitallibrary.user.UserRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

@RestController
public class FeedbackController {

	public record FeedbackRequest(@Min(1) @Max(5) int rating, @Size(max = 1000) String comment) {
	}

	public record ModerationRequest(boolean hidden) {
	}

	private final FeedbackRepository feedback;
	private final ResourceRepository resources;
	private final UserRepository users;

	public FeedbackController(FeedbackRepository feedback, ResourceRepository resources, UserRepository users) {
		this.feedback = feedback;
		this.resources = resources;
		this.users = users;
	}

	@GetMapping("/api/resources/{resourceId}/feedback")
	@Transactional(readOnly = true)
	public List<FeedbackDto> forResource(Authentication auth, @PathVariable Long resourceId) {
		var items = CurrentUser.from(auth).admin() ? feedback.findByResourceIdOrderByCreatedAtDesc(resourceId)
				: feedback.findByResourceIdAndHiddenFalseOrderByCreatedAtDesc(resourceId);
		return items.stream().map(FeedbackDto::from).toList();
	}

	@PostMapping("/api/resources/{resourceId}/feedback")
	@ResponseStatus(HttpStatus.CREATED)
	@Transactional
	public FeedbackDto submit(Authentication auth, @PathVariable Long resourceId,
			@Valid @RequestBody FeedbackRequest request) {
		var resource = resources.findById(resourceId)
			.filter(r -> r.getStatus() == ResourceStatus.APPROVED)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
		var user = users.findById(CurrentUser.from(auth).id())
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found"));
		String comment = StringUtils.hasText(request.comment()) ? request.comment().trim() : null;
		return FeedbackDto.from(feedback.save(new Feedback(user, resource, request.rating(), comment)));
	}

	@GetMapping("/api/admin/feedback")
	@Transactional(readOnly = true)
	public PageResponse<FeedbackDto> all(@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {
		var result = feedback
			.findAllByOrderByCreatedAtDesc(PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100)));
		return PageResponse.of(result, result.getContent().stream().map(FeedbackDto::from).toList());
	}

	@PatchMapping("/api/admin/feedback/{id}")
	@Transactional
	public FeedbackDto moderate(@PathVariable Long id, @RequestBody ModerationRequest request) {
		Feedback item = feedback.findById(id)
			.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found"));
		item.setHidden(request.hidden());
		return FeedbackDto.from(item);
	}

	@DeleteMapping("/api/admin/feedback/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Transactional
	public void delete(@PathVariable Long id) {
		if (!feedback.existsById(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found");
		}
		feedback.deleteById(id);
	}
}
