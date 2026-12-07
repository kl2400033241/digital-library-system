package com.digitallibrary.resource;

import java.time.Instant;

public record ResourceDto(Long id, String title, String author, String description, ResourceType type,
		String subject, ResourceStatus status, String fileName, String contentType, long fileSize, long downloadCount,
		Long uploadedById, String uploadedByName, Instant createdAt, Double averageRating, long feedbackCount,
		boolean bookmarked) {

	static ResourceDto from(LibraryResource r, Double averageRating, long feedbackCount, boolean bookmarked) {
		var uploader = r.getUploadedBy();
		return new ResourceDto(r.getId(), r.getTitle(), r.getAuthor(), r.getDescription(), r.getType(),
				r.getSubject(), r.getStatus(), r.getFileName(), r.getContentType(), r.getFileSize(),
				r.getDownloadCount(), uploader != null ? uploader.getId() : null,
				uploader != null ? uploader.getFullName() : null, r.getCreatedAt(), averageRating, feedbackCount,
				bookmarked);
	}
}
