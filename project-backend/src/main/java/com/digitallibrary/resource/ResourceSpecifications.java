package com.digitallibrary.resource;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

final class ResourceSpecifications {

	private ResourceSpecifications() {
	}

	static Specification<LibraryResource> matching(String query, ResourceType type, String subject,
			ResourceStatus status) {
		return (root, cq, cb) -> {
			var predicates = cb.conjunction();
			if (StringUtils.hasText(query)) {
				String like = "%" + query.trim().toLowerCase() + "%";
				predicates = cb.and(predicates, cb.or(
						cb.like(cb.lower(root.get("title")), like),
						cb.like(cb.lower(root.get("author")), like),
						cb.like(cb.lower(root.get("description")), like),
						cb.like(cb.lower(root.get("subject")), like)));
			}
			if (type != null) {
				predicates = cb.and(predicates, cb.equal(root.get("type"), type));
			}
			if (StringUtils.hasText(subject)) {
				predicates = cb.and(predicates, cb.equal(cb.lower(root.get("subject")), subject.trim().toLowerCase()));
			}
			if (status != null) {
				predicates = cb.and(predicates, cb.equal(root.get("status"), status));
			}
			return predicates;
		};
	}
}
