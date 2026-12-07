package com.digitallibrary.feedback;

import java.time.Instant;

public record FeedbackDto(Long id, Long resourceId, String resourceTitle, Long userId, String userName, int rating,
		String comment, boolean hidden, Instant createdAt) {

	static FeedbackDto from(Feedback f) {
		return new FeedbackDto(f.getId(), f.getResource().getId(), f.getResource().getTitle(), f.getUser().getId(),
				f.getUser().getFullName(), f.getRating(), f.getComment(), f.isHidden(), f.getCreatedAt());
	}
}
